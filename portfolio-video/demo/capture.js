// Screenshots of the real UI on the showcase data → public/screens (2x).
// Usage: NODE_PATH=$(npm root -g) node capture.js [filter]
const {chromium} = require('playwright');
const fs = require('fs'), path = require('path');
const API = 'http://localhost:8000', LMS = 'http://localhost:5173', TP = 'http://localhost:5174';
const OUT = path.join(__dirname, '../public/screens');
const PASSWORD = 'showcase-demo-only';
const CHECK = 'Текшерүү', NEXT = 'Кийинки', FINISH = 'Аяктоо'; // the training portal's own button labels
const only = process.argv[2];
fs.mkdirSync(OUT, {recursive: true});

const login = async (username) => (await (await fetch(`${API}/api/v1/auth/login/`, {
  method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify({username, password: PASSWORD}),
})).json());

(async () => {
  const browser = await chromium.launch();
  const context = async (user) => {
    const c = await browser.newContext({viewport: {width: 1600, height: 900}, deviceScaleFactor: 2, locale: 'ru-RU', timezoneId: 'Asia/Bishkek'});
    if (user) {
      const t = await login(user);
      await c.addInitScript(([a, r]) => { localStorage.setItem('okurmenkids.access_token', a); localStorage.setItem('okurmenkids.refresh_token', r); }, [t.access, t.refresh]);
    }
    return c;
  };
  const settle = async (page) => { await page.waitForLoadState('networkidle', {timeout: 10000}).catch(() => {}); await page.waitForTimeout(1400); };
  const save = (page, name, opts = {}) => page.screenshot({path: `${OUT}/${name}.jpg`, type: 'jpeg', quality: 92, ...opts});

  // name: [user, url, viewport height, prepare]
  const shots = {
    'portal': [null, `${LMS}/portal`],
    'lead-dashboard': ['lead', `${LMS}/app/dashboard`],
    'programs': ['lead', `${LMS}/team-lead/programs`],
    'program-months': ['lead', `${LMS}/team-lead/programs`, 900, async (p) => { await p.getByRole('button', {name: 'Изменить'}).nth(3).click(); }],
    'groups': ['lead', `${LMS}/app/groups`],
    'lesson': ['lead', `${LMS}/app/lessons/160`, 1100],
    'homework': ['timur', `${LMS}/app/homework/160`],
    'student-dashboard': ['student', `${LMS}/student`, 1300],
    'achievements': ['student', `${LMS}/student/achievements`, 1500],
    'student-report': ['student', `${LMS}/student/reports`, 1100],
    'leaderboard': [null, `${LMS}/leaderboard`, 1100],
    'training': [null, `${TP}/training`],
    'analytics': ['lead', `${LMS}/app/analytics`],
    'attendance': ['lead', `${LMS}/app/attendance-monitoring`, 1100],
  };
  const jobs = Object.entries(shots).map(([name, [user, url, height, prepare]]) => [name, async () => {
    const c = await context(user);
    const p = await c.newPage();
    await p.setViewportSize({width: 1600, height: height ?? 900});
    await p.goto(url); await settle(p);
    if (prepare) { await prepare(p); await p.waitForTimeout(900); }
    await save(p, name); await c.close();
  }]);

  // One real attempt: open → choose → check → … → result.
  jobs.push(['attempt', async () => {
    const tests = await (await fetch(`${API}/api/v1/training/tests/`)).json();
    const c = await context(null), p = await c.newPage();
    await p.goto(`${TP}/training/${tests.find((t) => t.title.startsWith('React')).id}`); await settle(p);
    if (!(await p.locator('#student-name').isVisible().catch(() => false))) await p.locator('button.btn--test, button[class*="test"]').first().click();
    await p.fill('#student-name', 'Айдана'); await p.locator('.name-form button[type=submit]').click(); await settle(p);
    const right = {'Какой хук': ['useState'], 'Как передать': ['Через props'], 'Зачем': ['Чтобы React'], 'Что из этого': ['useContext', 'useReducer'], 'Когда': ['После первого'], 'Как называется': 'JSX'};
    for (let i = 0; i < 6; i++) {
      const text = await p.locator('.qcard__text').innerText();
      if (i === 0) await save(p, 'test-1-question');
      const answer = right[Object.keys(right).find((k) => text.startsWith(k))];
      if (typeof answer === 'string') await p.locator('.answer-input').fill(answer);
      else for (const a of answer) await p.locator('.option', {hasText: a}).click();
      await p.waitForTimeout(400);
      if (i === 0) await save(p, 'test-2-selected');
      await p.getByRole('button', {name: CHECK}).click(); await p.waitForTimeout(700);
      if (i === 0) await save(p, 'test-3-checked');
      if (i < 5) { await p.getByRole('button', {name: NEXT}).last().click(); await p.waitForTimeout(400); }
    }
    await p.getByRole('button', {name: FINISH}).last().click(); await p.waitForTimeout(500);
    await p.locator('[role=dialog] button').last().click(); await settle(p);
    await save(p, 'test-4-result'); await c.close();
  }]);

  // Django admin: a text answer waiting for a trainer's review.
  jobs.push(['review', async () => {
    const c = await context(null), p = await c.newPage();
    await p.goto(`${API}/admin/login/?next=/admin/testing/textanswerreview/`);
    await p.fill('[name=username]', 'admin'); await p.fill('[name=password]', PASSWORD); await p.keyboard.press('Enter'); await settle(p);
    await p.setViewportSize({width: 1600, height: 1250});
    await p.goto(`${API}/admin/testing/textanswerreview/?review=pending`); await settle(p);
    const row = p.locator('#result_list tbody tr', {hasText: 'React · Месяц 2'}).filter({hasText: 'JSX'}).first();
    await row.locator('a').first().click(); await settle(p);
    await p.locator('[name=points_awarded]').fill('2');
    await p.evaluate(() => { window.scrollTo(0, 0); document.querySelectorAll('*').forEach((e) => { if (e.scrollTop) e.scrollTop = 0; }); });
    await p.waitForTimeout(300); await save(p, 'review-answer'); await c.close();
  }]);

  // Single UI elements (transparent corners) for the layered shots.
  jobs.push(['elements', async () => {
    const el = async (p, locator, name) => { await locator.first().screenshot({path: `${OUT}/el-${name}.png`, omitBackground: true}); };
    const s = await context('student'), p = await s.newPage();
    await p.setViewportSize({width: 1600, height: 1500});
    await p.goto(`${LMS}/student/achievements`); await settle(p);
    for (const i of [0, 1, 3]) await el(p, p.locator('svg[viewBox="0 0 72 72"]').nth(i).locator('xpath=../..'), `badge-${i}`);
    await s.close();
  }]);

  // The numbers behind the animated charts, straight from the LMS API.
  jobs.push(['data', async () => {
    const t = await login('lead'), headers = {authorization: `Bearer ${t.access}`};
    const c = await context('lead'), p = await c.newPage(), seen = {};
    p.on('response', async (r) => { if (r.url().includes('/api/v1/')) seen[r.url().split('/api/v1/')[1]] = await r.json().catch(() => null); });
    for (const u of ['/app/analytics', '/app/attendance-monitoring']) { await p.goto(LMS + u); await settle(p); }
    await c.close();
    const s = await context('student'), q = await s.newPage();
    q.on('response', async (r) => { if (r.url().includes('/api/v1/')) seen[r.url().split('/api/v1/')[1]] = await r.json().catch(() => null); });
    for (const u of ['/student/achievements', '/student/reports']) { await q.goto(LMS + u); await settle(q); }
    await s.close();
    fs.writeFileSync(process.env.RAW_DATA || path.join(__dirname, 'api-dump.json'), JSON.stringify(seen, null, 1));
  }]);

  const queue = jobs.filter(([n]) => !only || new RegExp(only).test(n));
  await Promise.all(Array.from({length: 4}, async () => {
    for (let job; (job = queue.shift());) await job[1]().then(() => console.log('ok', job[0]), (e) => console.log('FAIL', job[0], e.message.split('\n').slice(0, 3).join(' ')));
  }));
  await browser.close();
})();
