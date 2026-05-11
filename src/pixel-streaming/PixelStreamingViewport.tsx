import { useEffect, useRef, useState } from "react";
import type { PixelStreamingStatus, UnrealEvent } from "../domain/pixelStreaming";
import { usePixelStreamingClient } from "./PixelStreamingProvider";

export function PixelStreamingViewport({
  onUnrealEvent,
}: {
  onUnrealEvent: (event: UnrealEvent) => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const client = usePixelStreamingClient();
  const [status, setStatus] = useState<PixelStreamingStatus>("idle");

  useEffect(() => {
    const unsubscribeStatus = client.onStatusChange(setStatus);
    const unsubscribeEvent = client.onUnrealEvent(onUnrealEvent);

    if (containerRef.current) {
      void client.connect(containerRef.current);
    }

    return () => {
      unsubscribeStatus();
      unsubscribeEvent();
      client.disconnect();
    };
  }, [client, onUnrealEvent]);

  return (
    <section className="viewport" aria-label="Pixel Streaming viewport">
      <div ref={containerRef} className="stream-host" />
      <div className={`stream-status stream-status-${status}`}>
        Pixel Streaming: {status}
      </div>
    </section>
  );
}
