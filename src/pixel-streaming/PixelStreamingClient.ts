import type {
  PixelStreamingStatus,
  UnrealCommand,
  UnrealEvent,
} from "../domain/pixelStreaming";

export type PixelStreamingStatusListener = (
  status: PixelStreamingStatus,
) => void;

export type UnrealEventListener = (event: UnrealEvent) => void;

export type PixelStreamingClient = {
  connect(container: HTMLElement): Promise<void>;
  disconnect(): void;
  sendCommand(command: UnrealCommand): void;
  onStatusChange(listener: PixelStreamingStatusListener): () => void;
  onUnrealEvent(listener: UnrealEventListener): () => void;
};
