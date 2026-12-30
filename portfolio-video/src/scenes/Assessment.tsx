import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { color, inOut, ramp } from "../theme";
import { Cursor, Region, Rise, Shot, Window, appear, heading } from "../ui";

const W = 1010,
  H = 590,
  X = 96,
  Y = 246;
const Q: Region = [320, 262, 960];
const SELECT = 74,
  CHECK = 122,
  RESULT = 196,
  REVIEW = 176;
// Page pixels → stage pixels inside the question window.
const point = (px: number, py: number) => ({
  x: X + ((px - Q[0]) * W) / Q[2],
  y: Y + ((py - Q[1]) * W) / Q[2],
});
const FLOW = [
  { label: "Student Answer", at: SELECT },
  { label: "Assessment Engine", at: CHECK },
  { label: "Result", at: RESULT + 14 },
  { label: "Feedback", at: RESULT + 50 },
];

const Caption: React.FC<{
  strong: string;
  rest: string;
  x: number;
  at: number;
  tone: string;
}> = ({ strong, rest, x, at, tone }) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: 188,
        fontSize: 28,
        fontWeight: 500,
        color: color.soft,
        display: "flex",
        alignItems: "center",
        gap: 14,
        whiteSpace: "nowrap",
        ...appear(frame, at, 16),
      }}
    >
      <span
        style={{ width: 14, height: 14, borderRadius: 7, background: tone }}
      />
      <span>
        <b style={{ color: color.white, fontWeight: 700 }}>{strong}</b> {rest}
      </span>
    </div>
  );
};

/** 9–15 s. A real attempt, then the two real ways an answer is graded. */
export const Assessment: React.FC = () => {
  const frame = useCurrentFrame();
  const p = ramp(frame, 4, 50);
  const r = ramp(frame, RESULT, RESULT + 34, 0, 1, inOut);
  const v = ramp(frame, REVIEW, REVIEW + 50);
  // The question holds the centre until the second way of grading joins it.
  const slide = ramp(frame, REVIEW - 14, REVIEW + 32, 1, 0, inOut) * 359;
  const still = [{ at: 0, r: Q }];
  return (
    <AbsoluteFill>
      <Rise
        text="Smart Assessment & Automated Evaluation"
        at={8}
        stagger={5}
        style={{
          ...heading,
          position: "absolute",
          left: 96,
          top: 84,
          whiteSpace: "nowrap",
        }}
      />
      <div
        style={{ position: "absolute", inset: 0, translate: `${slide}px 0` }}
      >
        <Caption
          x={X}
          at={34}
          tone={color.amber}
          strong="Choice questions"
          rest="checked by the server"
        />
        <Window
          x={X}
          y={Y}
          w={W}
          h={H}
          style={{ opacity: p, translate: `0 ${(1 - p) * 90}px` }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              overflow: "hidden",
              translate: `${-r * 100}% 0`,
            }}
          >
            <Shot src="test-1-question" width={W} keys={still} />
            <Shot
              src="test-2-selected"
              width={W}
              keys={still}
              style={{ opacity: ramp(frame, SELECT, SELECT + 8) }}
            />
            <Shot
              src="test-3-checked"
              width={W}
              keys={still}
              style={{ opacity: ramp(frame, CHECK + 6, CHECK + 18) }}
            />
          </div>
          <div
            style={{
              position: "absolute",
              inset: 0,
              overflow: "hidden",
              translate: `${(1 - r) * 100}% 0`,
            }}
          >
            <Shot
              src="test-4-result"
              width={W}
              keys={[
                { at: RESULT, r: [200, 34, 1190] },
                { at: RESULT + 150, r: [231, 62, 1130] },
              ]}
            />
          </div>
        </Window>
        {r < 1 ? (
          <div style={{ opacity: 1 - ramp(frame, RESULT - 14, RESULT) }}>
            <Cursor
              clicks={[SELECT, CHECK]}
              path={[
                { at: 34, ...point(1000, 720) },
                { at: SELECT - 6, ...point(560, 442) },
                { at: SELECT + 12, ...point(560, 442) },
                { at: CHECK - 6, ...point(1045, 772) },
                { at: CHECK + 60, ...point(1080, 800) },
              ]}
            />
          </div>
        ) : null}
      </div>
      <Caption
        x={1146}
        at={REVIEW + 10}
        tone={color.violet}
        strong="Written answers"
        rest="reviewed by a trainer"
      />
      <Window
        x={1146}
        y={Y}
        w={678}
        h={H}
        style={{ opacity: v, translate: `${(1 - v) * 120}px 0` }}
      >
        <Shot
          src="review-answer"
          width={678}
          keys={[
            { at: REVIEW, r: [330, 470, 890] },
            { at: REVIEW + 40, r: [330, 470, 890] },
            { at: REVIEW + 130, r: [340, 660, 670] },
          ]}
        />
      </Window>
      <div
        style={{
          position: "absolute",
          left: 96,
          right: 96,
          top: 888,
          display: "flex",
          alignItems: "center",
        }}
      >
        {FLOW.map((n, i) => {
          const lit = ramp(frame, n.at, n.at + 18);
          const next = FLOW[i + 1];
          const run = next
            ? ramp(frame, n.at + 8, next.at + 2, 0, 1, inOut)
            : 0;
          return (
            <React.Fragment key={n.label}>
              <div
                style={{
                  padding: "24px 32px",
                  borderRadius: 18,
                  fontSize: 32,
                  fontWeight: 700,
                  letterSpacing: "-0.015em",
                  whiteSpace: "nowrap",
                  color: lit > 0.5 ? "#1a1140" : color.white,
                  background: `color-mix(in srgb, ${color.amber} ${lit * 100}%, #231b52)`,
                  boxShadow: `0 0 0 1px ${color.line}, 0 16px 44px -14px rgba(245,180,43,${lit * 0.55})`,
                  ...appear(frame, 26 + i * 6),
                }}
              >
                {n.label}
              </div>
              {next ? (
                <div
                  style={{
                    flex: 1,
                    height: 4,
                    margin: "0 14px",
                    borderRadius: 2,
                    background: color.line,
                    position: "relative",
                    opacity: ramp(frame, 32 + i * 6, 60 + i * 6),
                  }}
                >
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      width: `${run * 100}%`,
                      background: color.amber,
                      borderRadius: 2,
                    }}
                  />
                  {run > 0 && run < 1 ? (
                    <div
                      style={{
                        position: "absolute",
                        left: `calc(${run * 100}% - 9px)`,
                        top: -7,
                        width: 18,
                        height: 18,
                        borderRadius: 9,
                        background: color.white,
                        boxShadow: `0 0 26px 6px ${color.amber}`,
                      }}
                    />
                  ) : null}
                </div>
              ) : null}
            </React.Fragment>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
