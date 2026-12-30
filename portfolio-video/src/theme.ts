import { Easing, interpolate } from "remotion";

export const FPS = 60;
export const color = {
  bg: "#0f0a2e",
  white: "#ffffff",
  soft: "#bdb7e0",
  line: "rgba(255,255,255,0.14)",
  panel: "rgba(255,255,255,0.06)",
  amber: "#f5b42b",
  green: "#4cc38a",
  violet: "#9d85f2",
};

export const outQuint = Easing.bezier(0.16, 1, 0.3, 1);
export const inOut = Easing.bezier(0.65, 0, 0.35, 1);

/** Clamped, eased interpolation. */
export const ramp = (
  frame: number,
  from: number,
  to: number,
  a = 0,
  b = 1,
  easing = outQuint,
) =>
  interpolate(frame, [from, to], [a, b], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });
