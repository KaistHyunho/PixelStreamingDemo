import { describe, expect, it } from "vitest";
import { resolvePixelStreamingMode } from "./pixelStreamingMode";

describe("resolvePixelStreamingMode", () => {
  it("defaults to mock mode", () => {
    expect(resolvePixelStreamingMode(undefined)).toBe("mock");
  });

  it("allows real mode", () => {
    expect(resolvePixelStreamingMode("real")).toBe("real");
  });

  it("falls back to mock for unknown values", () => {
    expect(resolvePixelStreamingMode("sandbox")).toBe("mock");
  });
});
