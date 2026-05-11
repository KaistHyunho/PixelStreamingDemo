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

export class MockPixelStreamingClient implements PixelStreamingClient {
  private statusListeners = new Set<PixelStreamingStatusListener>();
  private unrealEventListeners = new Set<UnrealEventListener>();
  private container: HTMLElement | null = null;

  async connect(container: HTMLElement): Promise<void> {
    this.container = container;
    this.renderPlaceholder();
    this.emitStatus("connecting");
    this.emitStatus("connected");
    this.emitStatus("streaming");
  }

  disconnect(): void {
    this.container = null;
    this.emitStatus("disconnected");
  }

  sendCommand(command: UnrealCommand): void {
    window.setTimeout(() => {
      const event = this.toMockEvent(command);
      this.emitUnrealEvent(event);
    }, 300);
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

  private emitStatus(status: PixelStreamingStatus): void {
    this.statusListeners.forEach((listener) => listener(status));
  }

  private emitUnrealEvent(event: UnrealEvent): void {
    this.unrealEventListeners.forEach((listener) => listener(event));
  }

  private toMockEvent(command: UnrealCommand): UnrealEvent {
    if (command.type === "FOCUS_PIPE") {
      return {
        type: "PIPE_FOCUSED",
        pipeId: command.pipeId,
        label: "Main pressure pipe",
      };
    }

    if (command.type === "FOLLOW_DRONE") {
      return { type: "DRONE_FOLLOWING", droneId: command.droneId };
    }

    if (command.type === "SET_VIEW_MODE") {
      return { type: "VIEW_MODE_CHANGED", mode: command.mode };
    }

    return { type: "VALVE_CLOSED", valveId: command.valveId };
  }

  private renderPlaceholder(): void {
    if (!this.container) return;

    this.container.replaceChildren();

    const shell = document.createElement("div");
    shell.className = "mock-stream";

    const title = document.createElement("strong");
    title.textContent = "Mock Pixel Streaming";

    const subtitle = document.createElement("span");
    subtitle.textContent = "Water network simulation placeholder";

    shell.append(title, subtitle);
    this.container.append(shell);
  }
}
