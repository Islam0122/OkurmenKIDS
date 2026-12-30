"""Fills the throwaway showcase database. Run through capture.sh."""
import datetime as dt
import random
from collections import defaultdict

import django

django.setup()

from django.db import transaction
from django.utils import timezone

from apps.academic_progress.models import CurriculumMonth, ProgramCurriculum
from apps.academy.models import (
    Attendance, Course, CourseLessonPlan, Group, GroupSchedule, Homework, HomeworkResult, Lesson, Room, Student,
)
from apps.portal.models import PortalAccount, StudentLink
from apps.testing.models import (
    Answer, DifficultyLevel, GradingStatus, SessionType, StudentAttempt, Test, TestSession, TestStatus,
)
from apps.testing.services import questions as question_service
from apps.testing.services.participants import set_roster
from apps.testing.services.attempts import SubmittedAnswer, grade_and_finish, join
from apps.testing.services.question_rules import OptionData, QuestionData
from apps.testing.services.review import review_answer
from apps.users.models import Subject, User
from apps.users.services import create_teacher

from content import COURSES, FEMALE, GROUPS, LAST, MALE, TESTS, TRAINERS

PASSWORD = "showcase-demo-only"
rng = random.Random(2026)
today = timezone.localdate()
START = today - dt.timedelta(days=77)
START -= dt.timedelta(days=START.weekday())
DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"]


def at(day, hour, minute=0):
    return timezone.make_aware(dt.datetime.combine(day, dt.time(hour, minute)))


def staff(username, role, first, last, **extra):
    user = User(username=username, email=f"{username}@example.invalid", role=role, first_name=first, last_name=last,
                is_verified=True, **extra)
    user.set_password(PASSWORD)
    user.save()
    return user


@transaction.atomic
def main():
    admin = staff("admin", User.Role.ADMIN, "Ислам", "Дуйшобаев", is_staff=True, is_superuser=True)
    staff("lead", User.Role.TEAM_LEAD, "Team", "Lead")
    subjects = {n: Subject.objects.get_or_create(name=n)[0] for n in ["Frontend", "Python", "React", "Backend"]}
    trainers = {}
    for username, (first, last, subject, position) in TRAINERS.items():
        teacher = create_teacher(username=username, email=f"{username}@example.invalid", first_name=first, last_name=last,
                                 password=PASSWORD, position=position, hire_date=dt.date(2024, 2, 1), experience_years=3,
                                 send_email=False).teacher
        teacher.subjects.set([subjects[subject]])
        trainers[username] = teacher

    courses, plans = {}, {}
    for name, (subject, topics) in COURSES.items():
        course = Course.objects.create(name=name, count_lesson=len(topics))
        course.subjects.set([subjects[subject]])
        curriculum = ProgramCurriculum.objects.create(course=course, lessons_per_month=12, duration_months=3,
                                                      main_subject=subjects[subject])
        for n in (1, 2, 3):
            CurriculumMonth.objects.create(curriculum=curriculum, number=n, subject=subjects[subject], planned_lessons=12)
        plans[name] = [CourseLessonPlan.objects.create(
            course=course, lesson_number=i, subject=subjects[subject], topic=topic,
            description=f"Разбираем тему «{topic}» и закрепляем её на практике.",
            homework_title=f"Практика: {topic}",
            homework_description="Повторите материал урока и выполните практическое задание.",
        ) for i, topic in enumerate(topics, 1)]
        courses[name] = course

    rooms = [Room.objects.create(name=f"Кабинет {n}", capacity=14) for n in (201, 202, 203)]
    male = [(f, l) for f in MALE for l in LAST]
    female = [(f, l + "а") for f in FEMALE for l in LAST]
    rng.shuffle(male), rng.shuffle(female)
    skill = {}
    group_students = {}
    for name, course, trainer, days, hour, size, room in GROUPS:
        subject = subjects[COURSES[course][0]]
        group = Group.objects.create(name=name, course=courses[course], start_date=START, max_students=12,
                                     status=Group.Status.ACTIVE)
        for day in days:
            schedule = GroupSchedule.objects.create(group=group, teacher=trainers[trainer], subject=subject, day_of_week=day,
                                                    start_time=dt.time(hour), end_time=dt.time(hour + 1, 30), room=rooms[room])
        gt = schedule.group_teacher
        students = []
        for i in range(size):
            first, last = (male if i % 2 else female).pop()
            s = Student.objects.create(first_name=first, last_name=last, group=group, enrollment_date=START)
            skill[s.pk] = min(0.97, max(0.55, rng.gauss(0.82, 0.09)))
            students.append(s)
        group_students[name] = students

        day, number = START, 0
        while number < 36:
            if DAYS[day.weekday()] in days:
                number += 1
                plan, done = plans[course][number - 1], day < today
                lesson = Lesson.objects.create(
                    group=group, group_teacher=gt, teacher=trainers[trainer], subject=subject, plan=plan, room=rooms[room],
                    lesson_number=number, date=day, start_time=dt.time(hour), end_time=dt.time(hour + 1, 30), topic=plan.topic,
                    status=Lesson.Status.COMPLETED if done else Lesson.Status.SCHEDULED,
                    started_at=at(day, hour) if done else None, completed_at=at(day, hour + 1, 30) if done else None,
                    completed_by=trainers[trainer].user if done else None)
                homework = Homework.objects.create(lesson=lesson, title=plan.homework_title,
                                                   description=plan.homework_description, deadline=day + dt.timedelta(days=3))
                if done:
                    marks, results = [], []
                    for s in students:
                        k = skill[s.pk]
                        marks.append(Attendance(student=s, lesson=lesson, status=rng.choices(
                            ["present", "late", "absent", "excused"], [k + .08, .05, (1 - k) * .5, .02])[0]))
                        status = rng.choices(["checked", "late", "not_submitted"], [k, .06, (1 - k) * .7])[0]
                        score = max(5, min(10, round(rng.gauss(k * 10.4, .9)))) if status == "checked" else None
                        results.append(HomeworkResult(homework=homework, student=s, status=status, score=score,
                                                      submitted_at=None if status == "not_submitted" else at(day, 20),
                                                      checked_at=at(day + dt.timedelta(days=1), 12) if score else None))
                    Attendance.objects.bulk_create(marks, ignore_conflicts=True)
                    HomeworkResult.objects.bulk_create(results, ignore_conflicts=True)
            day += dt.timedelta(days=1)

    tests(admin, courses, subjects, trainers, group_students, skill)

    # The family account shown in the student scene: whoever leads the month
    # by the LMS's own leaderboard rules.
    from apps.leaderboard import services as leaderboard
    xp = leaderboard.student_xp(leaderboard.month_period(today.year, today.month))
    hero = Student.objects.get(pk=max(xp, key=lambda pk: sum(xp[pk].values())))
    account = PortalAccount.objects.create(user=staff("student", User.Role.STUDENT_PARENT, hero.first_name, hero.last_name),
                                           must_change_password=False, can_view_payments=False)
    StudentLink.objects.create(account=account, student=hero)
    print("today", today, "| students", Student.objects.count(), "| lessons", Lesson.objects.count(),
          "| attempts", StudentAttempt.objects.count(), "| hero", hero)


def make_test(title, course, subject, **extra):
    test = Test.objects.create(title=title, subject=subject, time_limit_minutes=30, passing_score=60, max_attempts=3,
                               show_result=True, **extra)
    for kind, text, answers, why in TESTS[course]:
        data = QuestionData(kind, text, correct_answers=answers) if kind == "text" else QuestionData(
            kind, text, options=[OptionData(o, bool(ok)) for o, ok in answers])
        q = question_service.save_question(test, data, points=2)
        q.metadata = {**(q.metadata or {}), "explanation": why}
        q.save(update_fields=["metadata"])
    test.status = TestStatus.ACTIVE
    test.save()
    return test


def tests(admin, courses, subjects, trainers, group_students, skill):
    by_course = defaultdict(list)
    for name, course, trainer, *_ in GROUPS:
        by_course[course].append((name, trainer))
    for course, groups in by_course.items():
        subject = subjects[COURSES[course][0]]
        for month in (1, 2):
            test = make_test(f"{course} · Месяц {month}", course, subject)
            for group_name, trainer in groups:
                group = Group.objects.get(name=group_name)
                session = TestSession.objects.create(test=test, group=group, teacher=trainers[trainer],
                                                     session_type=SessionType.EXAM, created_by=admin)
                set_roster(session, group_students[group_name])
                session.start()
                day = min(START + dt.timedelta(days=28 * month + 2), today - dt.timedelta(days=2))
                for s in group_students[group_name]:
                    attempt = join(session, student=s)
                    answers = {}
                    for q in test.questions.prefetch_related("options"):
                        good = rng.random() < skill[s.pk]
                        if q.question_type == "text":
                            answers[str(q.pk)] = SubmittedAnswer(text=q.correct_answers[0] if good else "Не знаю")
                        else:
                            pick = [o for o in q.options.all() if o.is_correct == good]
                            answers[str(q.pk)] = SubmittedAnswer(options=[str(o.pk) for o in (pick if good else pick[:1])])
                    grade_and_finish(attempt, answers)
                    # Leave the newest React answers in the review queue: that is the scene.
                    if not (course == "React" and month == 2):
                        for answer in Answer.objects.filter(attempt=attempt, grading_status=GradingStatus.PENDING):
                            review_answer(answer, 2 if answer.answer_text != "Не знаю" else 0, "", trainers[trainer].user)
                    begin = at(day, 15, rng.randrange(0, 10))
                    StudentAttempt.objects.filter(pk=attempt.pk).update(
                        started_at=begin, finished_at=begin + dt.timedelta(minutes=rng.randrange(9, 26)))
                session.refresh_from_db()
                session.finish()
                TestSession.objects.filter(pk=session.pk).update(started_at=at(day, 15), ended_at=at(day, 15, 30))
        test = make_test(f"{course} — тренажёр", course, subject, show_correct_answers=True)
        session = TestSession.objects.create(test=test, session_type=SessionType.TRAINING, is_public=True,
                                             course=courses[course], created_by=admin)
        session.start()


main()
