import { describe, expect, it, vi } from "vitest";
import { RealPixelStreamingClient } from "./RealPixelStreamingClient";

describe("RealPixelStreamingClient", () => {
  it("reports error when no signalling url is configured", async () => {
    const client = new RealPixelStreamingClient({ signallingUrl: "" });
    const statuses: string[] = [];

    client.onStatusChange((status) => statuses.push(status));
    await client.connect(document.createElement("div"));

    expect(statuses).toEqual(["connecting", "error"]);
  });

  it("serializes Unreal commands as JSON messages", () => {
    const sendMessage = vi.fn();
    const client = new RealPixelStreamingClient({
      signallingUrl: "ws://localhost:8888",
      sendMessage,
    });

    client.sendCommand({ type: "FOCUS_PIPE", pipeId: "PIPE-1042" });

    expect(sendMessage).toHaveBeenCalledWith(
      JSON.stringify({ type: "FOCUS_PIPE", pipeId: "PIPE-1042" }),
    );
  });
});
