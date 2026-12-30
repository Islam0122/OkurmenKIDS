import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { color, ramp } from "../theme";
import { Rise, Shot, Window, appear } from "../ui";

const WALL = [
  ["lead-dashboard", "leaderboard", "programs"],
  ["portal", "achievements", "analytics"],
  ["training", "student-report", "groups"],
  ["test-3-checked", "attendance", "student-dashboard"],
];

/** 24–26 s. The whole platform behind the name. */
export const Closing: React.FC = () => {
  const frame = useCurrentFrame();
  const settle = ramp(frame, 0, 130);
  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          perspective: 2000,
          maskImage:
            "radial-gradient(ellipse 1050px 560px at 50% 50%, rgba(0,0,0,0.1) 35%, black 100%)",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: -330,
            top: -330,
            display: "flex",
            gap: 34,
            transform: `translateZ(${-650 + settle * 260}px) rotateX(16deg) rotateZ(-7deg)`,
          }}
        >
          {WALL.map((column, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 34,
                translate: `0 ${(i % 2 ? -1 : 1) * (1 - settle) * 170 + (i % 2 ? -110 : 0)}px`,
              }}
            >
              {column.map((src) => (
                <Window key={src} w={620} h={540}>
                  <Shot
                    src={src}
                    width={620}
                    keys={[
                      {
                        at: 0,
                        r: [
                          src.startsWith("test") ||
                          src === "training" ||
                          src === "portal" ||
                          src === "leaderboard"
                            ? 230
                            : 0,
                          0,
                          1034,
                        ],
                      },
                    ]}
                  />
                </Window>
              ))}
            </div>
          ))}
        </div>
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 1100px 520px at 50% 50%, rgba(15,10,46,0.94) 36%, rgba(15,10,46,0.12) 100%)",
        }}
      />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <Img
          src={staticFile("logo.png")}
          style={{
            width: 150,
            height: 150,
            objectFit: "contain",
            ...appear(frame, 2, 20, 24),
          }}
        />
        <Rise
          text="OKURMENKIDS LMS"
          at={6}
          stagger={5}
          style={{
            marginTop: 26,
            fontSize: 132,
            fontWeight: 800,
            letterSpacing: "-0.04em",
            lineHeight: 1.05,
            color: color.white,
            flexWrap: "nowrap",
            whiteSpace: "nowrap",
          }}
        />
        <div
          style={{
            marginTop: 22,
            fontSize: 48,
            fontWeight: 500,
            letterSpacing: "-0.015em",
            color: color.amber,
            ...appear(frame, 18, 20, 24),
          }}
        >
          Making Digital Education More Effective
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
