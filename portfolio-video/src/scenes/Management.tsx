import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { kpi } from "../data";
import { color, inOut, ramp } from "../theme";
import { Rise, Shot, Window, appear, heading } from "../ui";

const W = 1150,
  H = 770,
  ARCH = 108;

type NodeProps = {
  x: number;
  y: number;
  w: number;
  title: string;
  note: string;
  at: number;
  tone: string;
};
const Node: React.FC<NodeProps> = ({ x, y, w, title, note, at, tone }) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: 150,
        boxSizing: "border-box",
        padding: "30px 34px",
        borderRadius: 22,
        background: "#1f174c",
        border: `1px solid ${color.line}`,
        borderTop: `5px solid ${tone}`,
        boxShadow: "0 30px 60px -24px rgba(4,0,30,0.8)",
        ...appear(frame, at, 30, 26),
      }}
    >
      <div
        style={{
          fontSize: 38,
          fontWeight: 800,
          letterSpacing: "-0.025em",
          color: color.white,
          whiteSpace: "nowrap",
        }}
      >
        {title}
      </div>
      <div
        style={{
          fontSize: 26,
          fontWeight: 500,
          color: color.soft,
          marginTop: 6,
          whiteSpace: "nowrap",
        }}
      >
        {note}
      </div>
    </div>
  );
};

const Wire: React.FC<{ d: string; at: number; tone: string }> = ({
  d,
  at,
  tone,
}) => {
  const frame = useCurrentFrame();
  const dot = ((frame - at) % 44) / 44;
  return (
    <>
      <path
        d={d}
        pathLength={1}
        fill="none"
        stroke={tone}
        strokeWidth={4}
        strokeLinecap="round"
        strokeDasharray="1 1"
        strokeDashoffset={1 - ramp(frame, at, at + 24, 0, 1, inOut)}
        opacity={frame >= at ? 0.75 : 0}
      />
      {frame > at + 20 ? (
        <path
          d={d}
          pathLength={1}
          fill="none"
          stroke="#fff"
          strokeWidth={9}
          strokeLinecap="round"
          strokeDasharray="0.001 2"
          strokeDashoffset={-dot}
        />
      ) : null}
    </>
  );
};

const Architecture: React.FC = () => {
  const frame = useCurrentFrame();
  const t = ARCH + 8;
  return (
    <AbsoluteFill>
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <Wire d="M516 665 H 760" at={t + 12} tone={color.amber} />
        <Wire
          d="M1210 645 C 1300 645 1290 405 1384 405"
          at={t + 24}
          tone={color.green}
        />
        <Wire d="M1210 685 H 1384" at={t + 24} tone={color.green} />
        <Wire d="M1604 740 V 810" at={t + 36} tone={color.violet} />
      </svg>
      <Node
        x={96}
        y={590}
        w={420}
        title="React"
        note="Web client · TypeScript"
        at={t}
        tone={color.amber}
      />
      <div
        style={{
          position: "absolute",
          left: 516,
          width: 244,
          top: 607,
          textAlign: "center",
          fontSize: 26,
          fontWeight: 700,
          color: color.white,
          ...appear(frame, t + 18, 10),
        }}
      >
        REST API
      </div>
      <Node
        x={760}
        y={590}
        w={450}
        title="Django + DRF"
        note="Business logic and API"
        at={t + 8}
        tone={color.green}
      />
      <Node
        x={1384}
        y={330}
        w={440}
        title="PostgreSQL"
        note="Database"
        at={t + 18}
        tone={color.violet}
      />
      <Node
        x={1384}
        y={590}
        w={440}
        title="Redis"
        note="Message broker"
        at={t + 22}
        tone={color.violet}
      />
      <Node
        x={1384}
        y={810}
        w={440}
        title="Celery"
        note="Background tasks"
        at={t + 30}
        tone={color.violet}
      />
    </AbsoluteFill>
  );
};

/** 20–24 s. Analytics, then the system behind them. */
export const Management: React.FC = () => {
  const frame = useCurrentFrame();
  const p = ramp(frame, 4, 46);
  const away = ramp(frame, ARCH - 8, ARCH + 18, 0, 1, inOut);
  const swap = ramp(frame, 66, 92, 0, 1, inOut);
  const g = ramp(frame, 20, 76);
  const R = 92,
    C = 2 * Math.PI * R;
  return (
    <AbsoluteFill>
      <Rise
        text="Data-Driven Educational Management"
        at={6}
        stagger={5}
        style={{
          ...heading,
          position: "absolute",
          left: 96,
          top: 84,
          whiteSpace: "nowrap",
        }}
      />
      {
        <AbsoluteFill>
          <Window
            x={96}
            y={210}
            w={W}
            h={H}
            style={{
              opacity: p,
              translate: `${(p - 1) * 130}px ${away * 80}px`,
              scale: String(1 - away * (1 - 420 / W)),
              transformOrigin: "0 0",
            }}
          >
            <Shot
              src="analytics"
              width={W}
              keys={[
                { at: 14, r: [280, 40, 1284] },
                { at: 80, r: [290, 230, 1000] },
              ]}
            />
            <div
              style={{
                position: "absolute",
                inset: 0,
                overflow: "hidden",
                translate: `${(1 - swap) * 100}% 0`,
                boxShadow: "-20px 0 50px rgba(10,0,40,0.3)",
              }}
            >
              <Shot
                src="attendance"
                width={W}
                keys={[
                  { at: 74, r: [280, 150, 1260] },
                  { at: 138, r: [290, 215, 1235] },
                ]}
              />
            </div>
          </Window>
          <div
            style={{
              position: "absolute",
              left: 1286,
              top: 210,
              width: 538,
              height: H,
              boxSizing: "border-box",
              padding: "40px 42px",
              borderRadius: 24,
              background: color.panel,
              border: `1px solid ${color.line}`,
              ...appear(frame, 12, 50),
              ...(away > 0
                ? {
                    opacity: 1 - ramp(frame, ARCH - 8, ARCH + 8),
                    translate: `${away * 120}px 0`,
                  }
                : {}),
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 34 }}>
              <div style={{ position: "relative", width: 214, height: 214 }}>
                <svg width={214} height={214} style={{ rotate: "-90deg" }}>
                  <circle
                    cx={107}
                    cy={107}
                    r={R}
                    fill="none"
                    stroke={color.line}
                    strokeWidth={18}
                  />
                  <circle
                    cx={107}
                    cy={107}
                    r={R}
                    fill="none"
                    stroke={color.green}
                    strokeWidth={18}
                    strokeLinecap="round"
                    strokeDasharray={`${(kpi.overall / 100) * C * g} ${C}`}
                  />
                </svg>
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 46,
                    fontWeight: 800,
                    letterSpacing: "-0.04em",
                    color: color.white,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {(kpi.overall * g).toFixed(1)}%
                </div>
              </div>
              <div
                style={{
                  fontSize: 40,
                  lineHeight: 1.15,
                  fontWeight: 800,
                  letterSpacing: "-0.025em",
                  color: color.white,
                }}
              >
                Academy
                <br />
                KPI
              </div>
            </div>
            <div
              style={{
                marginTop: 34,
                display: "flex",
                flexDirection: "column",
                gap: 24,
              }}
            >
              {kpi.criteria.map((c, i) => {
                const q = ramp(frame, 20 + i * 4, 62 + i * 4);
                return (
                  <div key={c.label}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: 27,
                        fontWeight: 600,
                        color: color.soft,
                        marginBottom: 10,
                      }}
                    >
                      {c.label}
                      <span
                        style={{
                          color: color.white,
                          fontWeight: 700,
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        {(c.value * q).toFixed(1)}%
                      </span>
                    </div>
                    <div
                      style={{
                        height: 12,
                        borderRadius: 6,
                        background: color.line,
                      }}
                    >
                      <div
                        style={{
                          height: 12,
                          borderRadius: 6,
                          width: `${c.value * q}%`,
                          background: color.green,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </AbsoluteFill>
      }
      <Architecture />
    </AbsoluteFill>
  );
};
