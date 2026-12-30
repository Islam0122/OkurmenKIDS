import React from "react";
import { loadFont } from "@remotion/fonts";
import {
  AbsoluteFill,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Assessment } from "./scenes/Assessment";
import { Closing } from "./scenes/Closing";
import { Intro } from "./scenes/Intro";
import { Learning } from "./scenes/Learning";
import { Management } from "./scenes/Management";
import { Progress } from "./scenes/Progress";
import { color, ramp } from "./theme";
import { Backdrop, Scene } from "./ui";

loadFont({
  family: "Manrope",
  url: staticFile("fonts/manrope.woff2"),
  weight: "200 800",
});

/** The people and numbers on screen are a demo dataset; say so, quietly. */
const DemoNote: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute",
        right: 96,
        bottom: 34,
        fontSize: 22,
        fontWeight: 500,
        color: color.soft,
        opacity: 0.8 * ramp(frame, 270, 300) * (1 - ramp(frame, 1410, 1436)),
      }}
    >
      Real product interface, demo data
    </div>
  );
};

export const Showcase: React.FC = () => {
  const { fps } = useVideoConfig();
  const s = (seconds: number) => Math.round(seconds * fps);
  // Each scene starts on its cue and runs `tail` frames under the next one.
  const tail = 16;
  return (
    <AbsoluteFill style={{ fontFamily: "Manrope", backgroundColor: color.bg }}>
      <Backdrop />
      <Sequence name="1 · Introduction" durationInFrames={s(4) + tail}>
        <Scene duration={s(4) + tail} enter={0}>
          <Intro />
        </Scene>
      </Sequence>
      <Sequence name="2 · Learning" from={s(4)} durationInFrames={s(5) + tail}>
        <Scene duration={s(5) + tail}>
          <Learning />
        </Scene>
      </Sequence>
      <Sequence
        name="3 · Assessment"
        from={s(9)}
        durationInFrames={s(6) + tail}
      >
        <Scene duration={s(6) + tail}>
          <Assessment />
        </Scene>
      </Sequence>
      <Sequence name="4 · Progress" from={s(15)} durationInFrames={s(5) + tail}>
        <Scene duration={s(5) + tail}>
          <Progress />
        </Scene>
      </Sequence>
      <Sequence
        name="5 · Management"
        from={s(20)}
        durationInFrames={s(4) + tail}
      >
        <Scene duration={s(4) + tail}>
          <Management />
        </Scene>
      </Sequence>
      <Sequence name="6 · Closing" from={s(24)} durationInFrames={s(2)}>
        <Scene duration={s(2)} exit={0}>
          <Closing />
        </Scene>
      </Sequence>
      <DemoNote />
    </AbsoluteFill>
  );
};
