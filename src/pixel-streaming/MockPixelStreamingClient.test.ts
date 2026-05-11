import { describe, expect, it, vi } from "vitest";
import { MockPixelStreamingClient } from "./MockPixelStreamingClient";

describe("MockPixelStreamingClient", () => {
  it("emits connected and streaming states when connected", async () => {
    const client = new MockPixelStreamingClient();
    const statuses: string[] = [];

    client.onStatusChange((status) => statuses.push(status));
    await client.connect(document.createElement("div"));

    expect(statuses).toEqual(["connecting", "connected", "streaming"]);
  });

  it("emits a PIPE_FOCUSED event after FOCUS_PIPE command", async () => {
    vi.useFakeTimers();
    const client = new MockPixelStreamingClient();
    const events: unknown[] = [];

    client.onUnrealEvent((event) => events.push(event));
    await client.connect(document.createElement("div"));
    client.sendCommand({ type: "FOCUS_PIPE", pipeId: "PIPE-1042" });

    vi.advanceTimersByTime(300);

    expect(events).toEqual([
      {
        type: "PIPE_FOCUSED",
        pipeId: "PIPE-1042",
        label: "Main pressure pipe",
      },
    ]);

    vi.useRealTimers();
  });
});
