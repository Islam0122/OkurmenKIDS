import React from 'react'
import {AbsoluteFill, Audio, Sequence, staticFile} from 'remotion'
import {SceneWelcome, SceneLogin, SceneProfile, SceneSecurity, SceneDashboard, SceneDirections, SceneLesson, SceneXp, SceneAchievements, SceneBrand} from './scenes'

/* Storyboard in seconds (30 fps): 0–5 · 5–10 · 10–17 · 17–24 · 24–32 · 32–40 · 40–49 · 49–56 · 56–63 · 63–70 */
const SCENES: {from: number; dur: number; render: (dur: number) => React.ReactNode}[] = [
  {from: 0, dur: 150, render: (d) => <SceneWelcome dur={d} />},
  {from: 150, dur: 150, render: (d) => <SceneLogin dur={d} />},
  {from: 300, dur: 210, render: (d) => <SceneProfile dur={d} />},
  {from: 510, dur: 210, render: (d) => <SceneSecurity dur={d} />},
  {from: 720, dur: 240, render: (d) => <SceneDashboard dur={d} />},
  {from: 960, dur: 240, render: (d) => <SceneDirections dur={d} />},
  {from: 1200, dur: 270, render: (d) => <SceneLesson dur={d} />},
  {from: 1470, dur: 210, render: (d) => <SceneXp dur={d} />},
  {from: 1680, dur: 210, render: (d) => <SceneAchievements dur={d} />},
  {from: 1890, dur: 210, render: (d) => <SceneBrand dur={d} />},
]

export const TOTAL_FRAMES = 2100

export const OnboardingVideo: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: '#0c0826'}}>
    <Audio src={staticFile('music.mp3')} volume={0.9} />
    {SCENES.map((s) => (
      <Sequence key={s.from} from={s.from} durationInFrames={s.dur}>
        {s.render(s.dur)}
      </Sequence>
    ))}
  </AbsoluteFill>
)
