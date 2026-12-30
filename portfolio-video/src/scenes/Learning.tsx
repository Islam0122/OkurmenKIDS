import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { color, inOut, ramp } from "../theme";
import { Region, Rise, Shot, Window, appear, heading, subheading } from "../ui";

const W = 1150,
  H = 800;
const STEPS: {
  label: string;
  src: string;
  at: number;
  from: Region;
  to: Region;
}[] = [
  {
    label: "Courses",
    src: "programs",
    at: 0,
    from: [0, 0, 1240],
    to: [290, 44, 780],
  },
  {
    label: "Modules",
    src: "program-months",
    at: 84,
    from: [330, 10, 960],
    to: [420, 382, 740],
  },
  {
    label: "Lessons",
    src: "lesson",
    at: 154,
    from: [280, 40, 1290],
    to: [290, 90, 1250],
  },
  {
    label: "Exercises",
    src: "homework",
    at: 224,
    from: [200, 30, 1250],
    to: [292, 40, 1232],
  },
];
const SUBJECTS = ["HTML / CSS / JavaScript", "Python", "React", "FastAPI"];

/** 4–9 s. Course → month → lesson → homework, one real screen per level. */
export const Learning: React.FC = () => {
  const frame = useCurrentFrame();
  const active = STEPS.reduce((n, s, i) => (frame >= s.at + 8 ? i : n), 0);
  const p = ramp(frame, 4, 54);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 96, top: 140, width: 520 }}>
        <Rise text="Structured Digital Education" at={8} style={heading} />
        <div
          style={{
            ...subheading,
            fontSize: 29,
            whiteSpace: "nowrap",
            marginTop: 22,
            ...appear(frame, 26),
          }}
        >
          From Fundamentals to Real Programming
        </div>
        <div style={{ marginTop: 56, position: "relative" }}>
          <div
            style={{
              position: "absolute",
              left: 14,
              top: 24,
              bottom: 24,
              width: 4,
              borderRadius: 2,
              background: color.line,
              opacity: ramp(frame, 24, 50),
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 14,
              top: 24,
              width: 4,
              borderRadius: 2,
              background: color.green,
              height: STEPS.reduce(
                (h, s, i) =>
                  i ? h + 68 * ramp(frame, s.at, s.at + 26, 0, 1, inOut) : h,
                0,
              ),
            }}
          />
          {STEPS.map((s, i) => (
            <div
              key={s.label}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 26,
                height: 68,
                ...appear(frame, 24 + i * 5),
              }}
            >
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 16,
                  background: i <= active ? color.green : "#2a2258",
                  border: `6px solid ${color.bg}`,
                  boxSizing: "border-box",
                  scale: String(i === active ? 1.25 : 1),
                }}
              />
              <span
                style={{
                  fontSize: 40,
                  fontWeight: i === active ? 800 : 600,
                  letterSpacing: "-0.02em",
                  color: i === active ? color.white : color.soft,
                  opacity: i === active ? 1 : 0.75,
                }}
              >
                {s.label}
              </span>
            </div>
          ))}
        </div>
        <div
          style={{ marginTop: 52, display: "flex", flexWrap: "wrap", gap: 12 }}
        >
          {SUBJECTS.map((s, i) => (
            <span
              key={s}
              style={{
                padding: "11px 20px",
                borderRadius: 14,
                background: color.panel,
                border: `1px solid ${color.line}`,
                fontSize: 26,
                fontWeight: 600,
                color: color.white,
                ...appear(frame, 48 + i * 6, 20),
              }}
            >
              {s}
            </span>
          ))}
        </div>
      </div>
      <AbsoluteFill style={{ perspective: 2600, perspectiveOrigin: "40% 50%" }}>
        <Window
          x={676}
          y={140}
          w={W}
          h={H}
          style={{
            opacity: p,
            transform: `translateX(${(1 - p) * 180}px) rotateY(${-9 * (1 - ramp(frame, 4, 90))}deg)`,
          }}
        >
          {STEPS.map((s, i) => {
            const next = STEPS[i + 1];
            const enter = i ? ramp(frame, s.at, s.at + 32, 0, 1, inOut) : 1;
            const leave = next
              ? ramp(frame, next.at, next.at + 32, 0, 1, inOut)
              : 0;
            if (enter === 0 || leave === 1) return null;
            return (
              <div
                key={s.src}
                style={{
                  position: "absolute",
                  inset: 0,
                  overflow: "hidden",
                  translate: `0 ${(1 - enter) * 100 - leave * 26}%`,
                  filter: leave ? `brightness(${1 - leave * 0.35})` : undefined,
                  boxShadow: "0 -20px 50px rgba(10,0,40,0.3)",
                }}
              >
                <Shot
                  src={s.src}
                  width={W}
                  keys={[
                    { at: s.at + 14, r: s.from },
                    { at: s.at + 78, r: s.to },
                  ]}
                />
              </div>
            );
          })}
        </Window>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
