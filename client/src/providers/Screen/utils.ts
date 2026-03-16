import type { TScreenMode } from "bertin-designsystem";

export const determineScreenMode = (
  width: number,
  height: number,
): TScreenMode => {
  if (width < 599) return "mobile";
  if (width > 1280) return "laptop";
  return width < height ? "tablet-vertical" : "tablet";
};
