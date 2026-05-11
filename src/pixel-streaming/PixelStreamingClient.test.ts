import { describe, expect, it, vi } from "vitest";
import type { PixelStreamingClient } from "./PixelStreamingClient";

describe("PixelStreamingClient contract", () => {
  it("allows UI code to connect, send commands, and subscribe to Unreal events", async () => {
    const container = document.createElement("div");
    const client: PixelStreamingClient = {
      connect: vi.fn().mockResolvedValue(undefined),
      disconnect: vi.fn(),
      sendCommand: vi.fn(),
      onStatusChange: vi.fn(() => vi.fn()),
      onUnrealEvent: vi.fn(() => vi.fn()),
    };

    await client.connect(container);
    client.sendCommand({ type: "FOCUS_PIPE", pipeId: "PIPE-1042" });

    expect(client.connect).toHaveBeenCalledWith(container);
    expect(client.sendCommand).toHaveBeenCalledWith({
      type: "FOCUS_PIPE",
      pipeId: "PIPE-1042",
    });
  });
});
