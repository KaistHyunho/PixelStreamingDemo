import type {
  PixelStreamingStatus,
  UnrealCommand,
  UnrealEvent,
} from "../domain/pixelStreaming";
import type {
  PixelStreamingClient,
  PixelStreamingStatusListener,
  UnrealEventListener,
} from "./PixelStreamingClient";

export type RealPixelStreamingClientOptions = {
  signallingUrl: string;
  sendMessage?: (message: string) => void;
};

export class RealPixelStreamingClient implements PixelStreamingClient {
  private statusListeners = new Set<PixelStreamingStatusListener>();
  private unrealEventListeners = new Set<UnrealEventListener>();
  private readonly sendMessageOverride?: (message: string) => void;

  constructor(private readonly options: RealPixelStreamingClientOptions) {
    this.sendMessageOverride = options.sendMessage;
  }

  async connect(container: HTMLElement): Promise<void> {
    this.emitStatus("connecting");

    if (!this.options.signallingUrl) {
      this.renderConfigurationError(container);
      this.emitStatus("error");
      return;
    }

    container.dataset.signallingUrl = this.options.signallingUrl;
    this.renderPendingIntegration(container);
    this.emitStatus("connected");
  }

  disconnect(): void {
    this.emitStatus("disconnected");
  }

  sendCommand(command: UnrealCommand): void {
    this.sendMessageOverride?.(JSON.stringify(command));
  }

  onStatusChange(listener: PixelStreamingStatusListener): () => void {
    this.statusListeners.add(listener);
    return () => {
      this.statusListeners.delete(listener);
    };
  }

  onUnrealEvent(listener: UnrealEventListener): () => void {
    this.unrealEventListeners.add(listener);
    return () => {
      this.unrealEventListeners.delete(listener);
    };
  }

  receiveUnrealEvent(event: UnrealEvent): void {
    this.unrealEventListeners.forEach((listener) => listener(event));
  }

  private emitStatus(status: PixelStreamingStatus): void {
    this.statusListeners.forEach((listener) => listener(status));
  }

  private renderConfigurationError(container: HTMLElement): void {
    container.replaceChildren();
    const message = document.createElement("div");
    message.className = "real-stream-message";
    message.textContent = "Real mode requires VITE_PIXEL_STREAMING_SIGNALLING_URL.";
    container.append(message);
  }

  private renderPendingIntegration(container: HTMLElement): void {
    container.replaceChildren();
    const message = document.createElement("div");
    message.className = "real-stream-message";
    message.textContent = `Ready to connect: ${this.options.signallingUrl}`;
    container.append(message);
  }
}
