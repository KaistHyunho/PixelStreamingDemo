export type PixelStreamingMode = "mock" | "real";

export function resolvePixelStreamingMode(
  value: string | undefined,
): PixelStreamingMode {
  return value === "real" ? "real" : "mock";
}
