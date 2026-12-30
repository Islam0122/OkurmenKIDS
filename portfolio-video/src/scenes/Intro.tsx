import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { color, inOut, ramp } from "../theme";
import { Rise, Shot, Window, appear } from "../ui";

const BOX = 1300;

/** 0–4 s. Name first, then the product opens up beside it. */
export const Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const move = ramp(frame, 58, 104, 0, 1, inOut);
  const drift = ramp(frame, 80, 262, 0, 1, (t) => t);
  const win = (at: number) => {
    const p = ramp(frame, at, at + 62);
    return { opacity: Math.min(1, p * 1.6), p };
  };
  const a = win(88),
    b = win(100),
    c = win(112);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ perspective: 2400, perspectiveOrigin: "30% 50%" }}>
        <div
          style={{
            position: "absolute",
            left: 860,
            top: 0,
            width: 1060,
            height: 1080,
            transformStyle: "preserve-3d",
            transform: `rotateY(${-17 + drift * 5}deg) rotateX(3deg)`,
          }}
        >
          <Window
            x={250}
            y={90}
            w={900}
            h={506}
            style={{
              opacity: b.opacity,
              transform: `translate3d(${(1 - b.p) * 260}px, 0, -160px)`,
            }}
          >
            <Shot
              src="lead-dashboard"
              width={900}
              keys={[{ at: 0, r: [0, 0, 1600] }]}
            />
          </Window>
          <Window
            x={0}
            y={250}
            w={1010}
            h={568}
            style={{
              opacity: a.opacity,
              transform: `translate3d(${(1 - a.p) * 260}px, 0, 0)`,
            }}
          >
            <Shot
              src="portal"
              width={1010}
              keys={[
                { at: 0, r: [0, 0, 1600] },
                { at: 100, r: [0, 0, 1600] },
                { at: 262, r: [90, 20, 1420] },
              ]}
            />
          </Window>
          <Window
            x={400}
            y={590}
            w={720}
            h={420}
            style={{
              opacity: c.opacity,
              transform: `translate3d(${(1 - c.p) * 260}px, 0, 170px)`,
            }}
          >
            <Shot
              src="student-dashboard"
              width={720}
              keys={[{ at: 0, r: [0, 0, 1600] }]}
            />
          </Window>
        </div>
      </AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: (1920 - BOX) / 2,
          top: 330,
          width: BOX,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          transformOrigin: "0 50%",
          transform: `translate(${move * (92 - (1920 - BOX) / 2)}px, 0) scale(${1 - move * 0.43})`,
        }}
      >
        <Img
          src={staticFile("logo.png")}
          style={{
            width: 190,
            height: 190,
            objectFit: "contain",
            ...appear(frame, 0, 20, 30),
            scale: String(ramp(frame, 0, 40, 0.8, 1)),
          }}
        />
        <Rise
          text="OKURMENKIDS LMS"
          at={8}
          stagger={7}
          style={{
            marginTop: 34,
            fontSize: 136,
            fontWeight: 800,
            letterSpacing: "-0.04em",
            lineHeight: 1.05,
            color: color.white,
            whiteSpace: "nowrap",
            flexWrap: "nowrap",
          }}
        />
        <div
          style={{
            marginTop: 22,
            fontSize: 52 + move * 6,
            fontWeight: 500,
            letterSpacing: "-0.015em",
            color: color.amber,
            whiteSpace: "nowrap",
            ...appear(frame, 34, 24),
          }}
        >
          An Interactive Learning Ecosystem
        </div>
      </div>
    </AbsoluteFill>
  );
};
