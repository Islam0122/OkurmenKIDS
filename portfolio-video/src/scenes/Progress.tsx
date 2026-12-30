import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { student } from "../data";
import { color, inOut, ramp } from "../theme";
import { Shot, Window, appear, heading, subheading } from "../ui";

const W = 1090,
  H = 830,
  LEADERS = 178;
const tones = [color.violet, color.amber, "#e6e1ff"];

/** 15–20 s. The student cabinet and the public leaderboard. */
export const Progress: React.FC = () => {
  const frame = useCurrentFrame();
  const p = ramp(frame, 4, 54);
  const swap = ramp(frame, LEADERS, LEADERS + 34, 0, 1, inOut);
  const count = ramp(frame, 48, 120);
  const max = Math.max(...student.months.map((m) => m.xp));
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 96, top: 104, width: 570 }}>
        <div style={{ ...heading, fontSize: 76 }}>
          {["Learn.", "Practice.", "Achieve."].map((w, i) => {
            const q = ramp(frame, 8 + i * 12, 42 + i * 12);
            return (
              <div
                key={w}
                style={{
                  overflow: "hidden",
                  paddingBottom: 10,
                  marginBottom: -4,
                }}
              >
                <div
                  style={{
                    translate: `0 ${(1 - q) * 115}%`,
                    color: i === 2 ? color.amber : color.white,
                  }}
                >
                  {w}
                </div>
              </div>
            );
          })}
        </div>
        <div style={{ ...subheading, marginTop: 14, ...appear(frame, 40) }}>
          Gamified Learning Experience
        </div>
        <div
          style={{
            marginTop: 40,
            padding: "30px 34px 28px",
            borderRadius: 24,
            background: color.panel,
            border: `1px solid ${color.line}`,
            ...appear(frame, 44, 50),
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              justifyContent: "space-between",
            }}
          >
            <div
              style={{
                fontSize: 84,
                fontWeight: 800,
                letterSpacing: "-0.045em",
                lineHeight: 1,
                color: color.white,
              }}
            >
              {Math.round(count * student.totalXp)}
              <span
                style={{
                  fontSize: 34,
                  letterSpacing: 0,
                  color: color.amber,
                  marginLeft: 12,
                }}
              >
                XP
              </span>
            </div>
            <div
              style={{
                fontSize: 30,
                fontWeight: 700,
                color: "#2b1c00",
                background: color.amber,
                padding: "8px 18px",
                borderRadius: 12,
                scale: String(ramp(frame, 112, 140, 0.6, 1)),
                opacity: ramp(frame, 112, 124),
              }}
            >
              Level {student.level}
            </div>
          </div>
          <div style={{ display: "flex", gap: 4, height: 16, marginTop: 26 }}>
            {student.sources.map((s, i) => (
              <div
                key={s.label}
                style={{
                  width: `${(s.xp / student.totalXp) * 100 * ramp(frame, 56 + i * 12, 110 + i * 12)}%`,
                  background: tones[i],
                  borderRadius: 5,
                }}
              />
            ))}
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginTop: 16,
            }}
          >
            {student.sources.map((s, i) => (
              <div
                key={s.label}
                style={{
                  fontSize: 24,
                  fontWeight: 600,
                  color: color.soft,
                  display: "flex",
                  alignItems: "center",
                  gap: 9,
                }}
              >
                <span
                  style={{
                    width: 12,
                    height: 12,
                    borderRadius: 4,
                    background: tones[i],
                  }}
                />
                {s.label}
              </div>
            ))}
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              gap: 22,
              height: 196,
              marginTop: 28,
            }}
          >
            {student.months.map((m, i) => {
              const g = ramp(frame, 78 + i * 12, 128 + i * 12);
              return (
                <div
                  key={m.label}
                  style={{
                    flex: 1,
                    textAlign: "center",
                    fontSize: 24,
                    fontWeight: 600,
                    color: color.soft,
                  }}
                >
                  <div
                    style={{
                      color: color.white,
                      fontWeight: 700,
                      opacity: g,
                      marginBottom: 6,
                    }}
                  >
                    {Math.round(m.xp * g)}
                  </div>
                  <div
                    style={{
                      height: (m.xp / max) * 118 * g,
                      background: i === 2 ? color.amber : color.violet,
                      borderRadius: "8px 8px 3px 3px",
                    }}
                  />
                  <div style={{ marginTop: 8 }}>{m.label}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      <Window
        x={734}
        y={125}
        w={W}
        h={H}
        style={{ opacity: p, translate: `${(1 - p) * 160}px 0` }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            translate: `0 ${-swap * 30}%`,
            filter: `brightness(${1 - Math.max(swap * 0.35, ramp(frame, 92, 124, 0, 0.42))})`,
          }}
        >
          <Shot
            src="achievements"
            width={W}
            keys={[
              { at: 20, r: [320, 50, 1180] },
              { at: 60, r: [320, 104, 1180] },
              { at: 128, r: [330, 480, 1180] },
            ]}
          />
        </div>
        <div
          style={{
            position: "absolute",
            inset: 0,
            overflow: "hidden",
            translate: `0 ${(1 - swap) * 100}%`,
            background: "#f7f8fc",
            boxShadow: "0 -20px 50px rgba(10,0,40,0.3)",
          }}
        >
          <Shot
            src="leaderboard"
            width={W}
            keys={[
              { at: LEADERS + 14, r: [150, 30, 1300] },
              { at: LEADERS + 104, r: [160, 336, 930] },
            ]}
          />
        </div>
      </Window>
      {[0, 1, 3].map((n, i) => {
        const q = ramp(frame, 92 + i * 9, 132 + i * 9);
        const out = ramp(
          frame,
          LEADERS - 8 + i * 4,
          LEADERS + 18 + i * 4,
          0,
          1,
          inOut,
        );
        if (q === 0 || out === 1) return null;
        return (
          <Img
            key={n}
            src={staticFile(`screens/el-badge-${n}.png`)}
            style={{
              position: "absolute",
              left: 1000 + i * 262,
              top: 560,
              width: 240,
              height: 366,
              borderRadius: 30,
              background: "#fff",
              boxShadow: "0 40px 80px -22px rgba(25,5,90,0.6)",
              opacity: Math.min(1, q * 1.5) * (1 - out),
              translate: `0 ${(1 - q) * 150 + out * 90}px`,
              rotate: `${(i - 1) * 3 * (1.6 - q * 0.6)}deg`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};
