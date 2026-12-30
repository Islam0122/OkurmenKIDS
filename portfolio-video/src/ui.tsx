import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { color, inOut, outQuint, ramp } from "./theme";

/** Continuous backdrop under every scene, so cuts never flash. */
export const Backdrop: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 1560;
  // Accent follows the part of the product on screen: violet, LMS green, amber.
  const green = interpolate(
    frame,
    [220, 280, 520, 580, 1180, 1240, 1420, 1470],
    [0, 1, 1, 0, 0, 1, 1, 0],
    { extrapolateRight: "clamp", extrapolateLeft: "clamp" },
  );
  const amber = interpolate(
    frame,
    [520, 580, 1180, 1240, 1420, 1470],
    [0, 1, 1, 0, 0, 1],
    { extrapolateRight: "clamp", extrapolateLeft: "clamp" },
  );
  const glow = (
    c: string,
    x: number,
    y: number,
    r: number,
  ): React.CSSProperties => ({
    background: `radial-gradient(circle ${r}px at ${x}% ${y}%, ${c}, transparent)`,
  });
  return (
    <AbsoluteFill style={{ backgroundColor: color.bg }}>
      <AbsoluteFill
        style={glow("rgba(86,58,190,0.55)", 78 - t * 30, 20 + t * 25, 1150)}
      />
      <AbsoluteFill
        style={{ ...glow("rgba(47,143,91,0.38)", 90, 92, 950), opacity: green }}
      />
      <AbsoluteFill
        style={{
          ...glow("rgba(245,180,43,0.17)", 88, 96, 950),
          opacity: amber,
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.13) 1.2px, transparent 1.3px)",
          backgroundSize: "44px 44px",
          backgroundPosition: `${-t * 60}px ${-t * 40}px`,
          maskImage:
            "radial-gradient(circle 1100px at 20% 90%, black, transparent)",
          opacity: 0.55,
        }}
      />
    </AbsoluteFill>
  );
};

/** Scene wrapper: arrives from slightly behind, leaves past the camera. */
export const Scene: React.FC<{
  duration: number;
  enter?: number;
  exit?: number;
  children: React.ReactNode;
}> = ({ duration, enter = 22, exit = 22, children }) => {
  const frame = useCurrentFrame();
  const inP = enter ? ramp(frame, 0, enter) : 1;
  const outP = exit ? ramp(frame, duration - exit, duration, 0, 1, inOut) : 0;
  return (
    <AbsoluteFill
      style={{
        opacity: inP * (1 - outP),
        scale: String(0.965 + inP * 0.035 + outP * 0.07),
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/** Words rise out of a mask, one after another. */
export const Rise: React.FC<{
  text: string;
  at: number;
  stagger?: number;
  style?: React.CSSProperties;
}> = ({ text, at, stagger = 4, style }) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        columnGap: "0.26em",
        ...style,
      }}
    >
      {text.split(" ").map((word, i) => {
        const p = ramp(frame, at + i * stagger, at + i * stagger + 34);
        return (
          <span
            key={i}
            style={{
              overflow: "hidden",
              paddingBottom: "0.16em",
              marginBottom: "-0.16em",
              display: "block",
            }}
          >
            <span
              style={{ display: "block", translate: `0 ${(1 - p) * 115}%` }}
            >
              {word}
            </span>
          </span>
        );
      })}
    </div>
  );
};

export type Region = [x: number, y: number, w: number];
type Key = { at: number; r: Region };

/**
 * A screenshot seen through a moving camera. Regions are in the page's own CSS
 * pixels (every capture is 1600 px wide at 2x), so moves read as real zooms.
 */
export const Shot: React.FC<{
  src: string;
  keys: Key[];
  width: number;
  style?: React.CSSProperties;
}> = ({ src, keys, width, style }) => {
  const frame = useCurrentFrame();
  let region = keys[0].r;
  for (let i = 1; i < keys.length; i++) {
    const a = keys[i - 1],
      b = keys[i];
    if (frame >= a.at) {
      const p = ramp(frame, a.at, b.at, 0, 1, inOut);
      region = a.r.map((v, j) => v + (b.r[j] - v) * p) as Region;
    }
  }
  const s = width / region[2];
  return (
    <Img
      src={staticFile(`screens/${src}.jpg`)}
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 1600,
        transformOrigin: "0 0",
        transform: `translate3d(${-region[0] * s}px, ${-region[1] * s}px, 0) scale(${s})`,
        ...style,
      }}
    />
  );
};

export const Window: React.FC<{
  x?: number;
  y?: number;
  w: number;
  h: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ x, y, w, h, style, children }) => (
  <div
    style={{
      position: x === undefined ? "relative" : "absolute",
      left: x,
      top: y,
      width: w,
      height: h,
      borderRadius: 20,
      overflow: "hidden",
      backgroundColor: "#f7f9f7",
      boxShadow:
        "0 0 0 1px rgba(255,255,255,0.18), 0 50px 110px -30px rgba(4,0,30,0.85), 0 16px 40px -14px rgba(4,0,30,0.6)",
      ...style,
    }}
  >
    {children}
  </div>
);

/** Pointer that travels between points and clicks at the given frames. */
export const Cursor: React.FC<{
  path: { at: number; x: number; y: number }[];
  clicks: number[];
}> = ({ path, clicks }) => {
  const frame = useCurrentFrame();
  const at = path.map((p) => p.at);
  const opt = {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: inOut,
  } as const;
  const x = interpolate(
    frame,
    at,
    path.map((p) => p.x),
    opt,
  );
  const y = interpolate(
    frame,
    at,
    path.map((p) => p.y),
    opt,
  );
  const press = Math.max(
    ...clicks.map((c) => 1 - Math.min(1, Math.abs(frame - c) / 7)),
  );
  return (
    <>
      {clicks.map((c) => {
        const p = ramp(frame, c, c + 28);
        return p > 0 && p < 1 ? (
          <div
            key={c}
            style={{
              position: "absolute",
              left: x - 40,
              top: y - 40,
              width: 80,
              height: 80,
              borderRadius: 40,
              border: `4px solid ${color.amber}`,
              scale: String(0.2 + p),
              opacity: 1 - p,
            }}
          />
        ) : null;
      })}
      <svg
        width={44}
        height={44}
        viewBox="0 0 24 24"
        style={{
          position: "absolute",
          left: x - 6,
          top: y - 4,
          scale: String(1 - press * 0.16),
          transformOrigin: "6px 4px",
          opacity: ramp(frame, at[0], at[0] + 12),
          filter: "drop-shadow(0 6px 10px rgba(10,0,50,0.4))",
        }}
      >
        <path
          d="M3 2l7.5 19 2.7-7.8L21 10.5z"
          fill="#171040"
          stroke="#fff"
          strokeWidth={1.6}
          strokeLinejoin="round"
        />
      </svg>
    </>
  );
};

export const appear = (
  frame: number,
  at: number,
  dy = 36,
  length = 34,
): React.CSSProperties => {
  const p = ramp(frame, at, at + length, 0, 1, outQuint);
  return { opacity: p, translate: `0 ${(1 - p) * dy}px` };
};

export const heading: React.CSSProperties = {
  fontSize: 68,
  lineHeight: 1.08,
  fontWeight: 800,
  letterSpacing: "-0.035em",
  color: color.white,
};
export const subheading: React.CSSProperties = {
  fontSize: 32,
  lineHeight: 1.3,
  fontWeight: 500,
  letterSpacing: "-0.01em",
  color: color.soft,
};
