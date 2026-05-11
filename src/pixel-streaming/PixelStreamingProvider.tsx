import { createContext, useContext, useMemo } from "react";
import type { ReactNode } from "react";
import { MockPixelStreamingClient } from "./MockPixelStreamingClient";
import type { PixelStreamingClient } from "./PixelStreamingClient";
import { RealPixelStreamingClient } from "./RealPixelStreamingClient";
import { resolvePixelStreamingMode } from "./pixelStreamingMode";

const PixelStreamingContext = createContext<PixelStreamingClient | null>(null);

export function PixelStreamingProvider({ children }: { children: ReactNode }) {
  const client = useMemo(() => {
    const mode = resolvePixelStreamingMode(
      import.meta.env.VITE_PIXEL_STREAMING_MODE,
    );

    if (mode === "real") {
      return new RealPixelStreamingClient({
        signallingUrl: import.meta.env.VITE_PIXEL_STREAMING_SIGNALLING_URL ?? "",
      });
    }

    return new MockPixelStreamingClient();
  }, []);

  return (
    <PixelStreamingContext.Provider value={client}>
      {children}
    </PixelStreamingContext.Provider>
  );
}

export function usePixelStreamingClient(): PixelStreamingClient {
  const client = useContext(PixelStreamingContext);
  if (!client) {
    throw new Error("PixelStreamingProvider is missing");
  }
  return client;
}
