# Pixel Streaming React Practice Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** React 관제 UI mock에서 시작해 Unreal Pixel Streaming 샘플 연결까지 검증하고, mock/real client를 교체 가능한 구조로 만든다.

**Architecture:** React 앱은 관제 UI, 시나리오 상태, Pixel Streaming client 계약을 소유한다. Unreal 의존성은 `PixelStreamingClient` 인터페이스 뒤에 숨기고, 개발 초기에는 `MockPixelStreamingClient`, 실제 검증 단계에서는 `RealPixelStreamingClient`를 사용한다.

**Tech Stack:** Vite, React, TypeScript, Vitest, Testing Library, Unreal Engine Pixel Streaming Infrastructure, WebRTC, DataChannel

---

## 진행 원칙

- 회사 Unreal 프로젝트를 기다리지 않고 React 관제 흐름을 먼저 만든다.
- React UI는 Unreal 구현 세부사항에 직접 의존하지 않는다.
- 관제 이벤트의 mock 흐름과 Pixel Streaming 연결 흐름을 분리한다.
- 실제 Unreal 샘플 연결은 늦어도 4단계에서 검증한다.
- HTTP, WebSocket, MongoDB, S3는 이 계획의 핵심 범위가 아니며 mock 데이터로 대체한다.

## 파일 구조

빈 레포에서 아래 구조를 만든다.

```text
PixelStreamingDemo/
  package.json
  vite.config.ts
  index.html
  src/
    main.tsx
    App.tsx
    App.test.tsx
    styles.css
    domain/
      pixelStreaming.ts
      scenario.ts
      events.ts
    pixel-streaming/
      PixelStreamingClient.ts
      MockPixelStreamingClient.ts
      RealPixelStreamingClient.ts
      PixelStreamingProvider.tsx
      PixelStreamingViewport.tsx
      pixelStreamingMode.ts
    scenario/
      mockScenario.ts
      scenarioReducer.ts
      useScenarioRunner.ts
    components/
      layout/
        SimulationLayout.tsx
      control/
        ScenarioControls.tsx
      events/
        AlarmList.tsx
        EventTimeline.tsx
      drone/
        DroneEventPanel.tsx
      sensor/
        SensorStatusPanel.tsx
    test/
      setup.ts
```

각 책임은 다음과 같이 고정한다.

- `domain/`: React와 Unreal 사이에서 합의할 타입 계약
- `pixel-streaming/`: mock/real Pixel Streaming 연결 어댑터
- `scenario/`: 누수, 드론 출동, 도착, 밸브 차단 mock 시나리오 상태
- `components/`: 관제 화면 UI

---

## Task 1: Vite React 프로젝트 생성

**Files:**
- Create: `package.json`
- Create: `vite.config.ts`
- Create: `index.html`
- Create: `src/main.tsx`
- Create: `src/App.tsx`
- Create: `src/styles.css`
- Create: `src/test/setup.ts`

- [ ] **Step 1: Vite React TypeScript 앱 생성**

Run:

```bash
npm create vite@latest . -- --template react-ts
```

Expected: `package.json`, `index.html`, `src/main.tsx`, `src/App.tsx`가 생성된다.

- [ ] **Step 2: 의존성 설치**

Run:

```bash
npm install
npm install -D vitest jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event
```

Expected: `node_modules`와 lockfile이 생성된다.

- [ ] **Step 3: test script 추가**

Modify `package.json` scripts:

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "lint": "eslint .",
    "preview": "vite preview",
    "test": "vitest run",
    "test:watch": "vitest"
  }
}
```

- [ ] **Step 4: Vitest 설정 추가**

Modify `vite.config.ts`:

```ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    setupFiles: "./src/test/setup.ts",
  },
});
```

Create `src/test/setup.ts`:

```ts
import "@testing-library/jest-dom";
```

- [ ] **Step 5: 기본 검증**

Run:

```bash
npm run build
npm test
```

Expected: build가 성공하고 테스트는 없거나 기본 테스트만 통과한다.

- [ ] **Step 6: Commit**

```bash
git add package.json package-lock.json vite.config.ts index.html src
git commit -m "chore: scaffold react pixel streaming practice app"
```

---

## Task 2: PixelStreamingClient 계약 정의

**Files:**
- Create: `src/domain/pixelStreaming.ts`
- Create: `src/pixel-streaming/PixelStreamingClient.ts`
- Create: `src/pixel-streaming/PixelStreamingClient.test.ts`

- [ ] **Step 1: Pixel Streaming 도메인 타입 작성**

Create `src/domain/pixelStreaming.ts`:

```ts
export type PixelStreamingStatus =
  | "idle"
  | "connecting"
  | "connected"
  | "streaming"
  | "reconnecting"
  | "disconnected"
  | "error";

export type UnrealCommand =
  | { type: "FOCUS_PIPE"; pipeId: string }
  | { type: "FOLLOW_DRONE"; droneId: string }
  | { type: "SET_VIEW_MODE"; mode: "normal" | "pressure" | "leak" }
  | { type: "CLOSE_VALVE"; valveId: string };

export type UnrealEvent =
  | { type: "PIPE_FOCUSED"; pipeId: string; label: string }
  | { type: "DRONE_FOLLOWING"; droneId: string }
  | { type: "VIEW_MODE_CHANGED"; mode: "normal" | "pressure" | "leak" }
  | { type: "VALVE_CLOSED"; valveId: string };
```

- [ ] **Step 2: Client 인터페이스 작성**

Create `src/pixel-streaming/PixelStreamingClient.ts`:

```ts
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
```

- [ ] **Step 3: 타입 계약 컴파일 테스트 작성**

Create `src/pixel-streaming/PixelStreamingClient.test.ts`:

```ts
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
```

- [ ] **Step 4: 검증**

Run:

```bash
npm test -- PixelStreamingClient
npm run build
```

Expected: 테스트와 TypeScript build가 통과한다.

- [ ] **Step 5: Commit**

```bash
git add src/domain/pixelStreaming.ts src/pixel-streaming/PixelStreamingClient.ts src/pixel-streaming/PixelStreamingClient.test.ts
git commit -m "feat: define pixel streaming client contract"
```

---

## Task 3: MockPixelStreamingClient 구현

**Files:**
- Create: `src/pixel-streaming/MockPixelStreamingClient.ts`
- Create: `src/pixel-streaming/MockPixelStreamingClient.test.ts`

- [ ] **Step 1: 실패 테스트 작성**

Create `src/pixel-streaming/MockPixelStreamingClient.test.ts`:

```ts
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
      { type: "PIPE_FOCUSED", pipeId: "PIPE-1042", label: "Main pressure pipe" },
    ]);

    vi.useRealTimers();
  });
});
```

Run:

```bash
npm test -- MockPixelStreamingClient
```

Expected: `MockPixelStreamingClient`가 없어서 실패한다.

- [ ] **Step 2: Mock client 구현**

Create `src/pixel-streaming/MockPixelStreamingClient.ts`:

```ts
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
      if (event) {
        this.emitUnrealEvent(event);
      }
    }, 300);
  }

  onStatusChange(listener: PixelStreamingStatusListener): () => void {
    this.statusListeners.add(listener);
    return () => this.statusListeners.delete(listener);
  }

  onUnrealEvent(listener: UnrealEventListener): () => void {
    this.unrealEventListeners.add(listener);
    return () => this.unrealEventListeners.delete(listener);
  }

  private emitStatus(status: PixelStreamingStatus): void {
    this.statusListeners.forEach((listener) => listener(status));
  }

  private emitUnrealEvent(event: UnrealEvent): void {
    this.unrealEventListeners.forEach((listener) => listener(event));
  }

  private toMockEvent(command: UnrealCommand): UnrealEvent | null {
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

    this.container.innerHTML =
      '<div class="mock-stream"><strong>Mock Pixel Streaming</strong><span>Water network simulation placeholder</span></div>';
  }
}
```

- [ ] **Step 3: 검증**

Run:

```bash
npm test -- MockPixelStreamingClient
npm run build
```

Expected: 테스트와 build가 통과한다.

- [ ] **Step 4: Commit**

```bash
git add src/pixel-streaming/MockPixelStreamingClient.ts src/pixel-streaming/MockPixelStreamingClient.test.ts
git commit -m "feat: add mock pixel streaming client"
```

---

## Task 4: React 관제 UI mock 구현

**Files:**
- Create: `src/domain/scenario.ts`
- Create: `src/domain/events.ts`
- Create: `src/scenario/mockScenario.ts`
- Create: `src/scenario/scenarioReducer.ts`
- Create: `src/scenario/useScenarioRunner.ts`
- Create: `src/pixel-streaming/PixelStreamingProvider.tsx`
- Create: `src/pixel-streaming/PixelStreamingViewport.tsx`
- Create: `src/components/layout/SimulationLayout.tsx`
- Create: `src/components/control/ScenarioControls.tsx`
- Create: `src/components/events/AlarmList.tsx`
- Create: `src/components/events/EventTimeline.tsx`
- Create: `src/components/drone/DroneEventPanel.tsx`
- Create: `src/components/sensor/SensorStatusPanel.tsx`
- Modify: `src/App.tsx`
- Modify: `src/styles.css`
- Test: `src/App.test.tsx`

- [ ] **Step 1: UI 성공 기준 테스트 작성**

Create `src/App.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import App from "./App";

describe("App", () => {
  it("runs the leak scenario through the control UI", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: "누수 이벤트 시작" }));

    expect(await screen.findByText("PIPE-1042 압력 급락")).toBeInTheDocument();
    expect(screen.getByText("드론 출동 대기")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "드론 출동" }));

    expect(await screen.findByText("DRONE-01 출동")).toBeInTheDocument();
  });
});
```

Run:

```bash
npm test -- App
```

Expected: 필요한 UI가 없어서 실패한다.

- [ ] **Step 2: 시나리오 타입 작성**

Create `src/domain/scenario.ts`:

```ts
export type ScenarioStatus = "idle" | "leak-detected" | "drone-dispatched" | "drone-arrived" | "valve-closed";

export type ScenarioState = {
  status: ScenarioStatus;
  selectedPipeId: string | null;
  droneId: string | null;
  valveId: string | null;
  timeline: string[];
  alarms: string[];
};
```

Create `src/domain/events.ts`:

```ts
export type ScenarioAction =
  | { type: "START_LEAK" }
  | { type: "DISPATCH_DRONE" }
  | { type: "DRONE_ARRIVED" }
  | { type: "CLOSE_VALVE" }
  | { type: "RESET" };
```

- [ ] **Step 3: Reducer 구현**

Create `src/scenario/scenarioReducer.ts`:

```ts
import type { ScenarioAction } from "../domain/events";
import type { ScenarioState } from "../domain/scenario";

export const initialScenarioState: ScenarioState = {
  status: "idle",
  selectedPipeId: null,
  droneId: null,
  valveId: null,
  timeline: ["정상 관제"],
  alarms: [],
};

export function scenarioReducer(
  state: ScenarioState,
  action: ScenarioAction,
): ScenarioState {
  if (action.type === "START_LEAK") {
    return {
      status: "leak-detected",
      selectedPipeId: "PIPE-1042",
      droneId: null,
      valveId: "VALVE-17",
      timeline: [...state.timeline, "누수 감지", "관로 포커스"],
      alarms: ["PIPE-1042 압력 급락"],
    };
  }

  if (action.type === "DISPATCH_DRONE") {
    return {
      ...state,
      status: "drone-dispatched",
      droneId: "DRONE-01",
      timeline: [...state.timeline, "DRONE-01 출동"],
    };
  }

  if (action.type === "DRONE_ARRIVED") {
    return {
      ...state,
      status: "drone-arrived",
      timeline: [...state.timeline, "DRONE-01 현장 도착"],
    };
  }

  if (action.type === "CLOSE_VALVE") {
    return {
      ...state,
      status: "valve-closed",
      timeline: [...state.timeline, "VALVE-17 차단"],
    };
  }

  return initialScenarioState;
}
```

- [ ] **Step 4: Pixel Streaming Provider 구현**

Create `src/pixel-streaming/PixelStreamingProvider.tsx`:

```tsx
import { createContext, useContext, useMemo } from "react";
import { MockPixelStreamingClient } from "./MockPixelStreamingClient";
import type { PixelStreamingClient } from "./PixelStreamingClient";

const PixelStreamingContext = createContext<PixelStreamingClient | null>(null);

export function PixelStreamingProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const client = useMemo(() => new MockPixelStreamingClient(), []);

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
```

- [ ] **Step 5: Viewport 구현**

Create `src/pixel-streaming/PixelStreamingViewport.tsx`:

```tsx
import { useEffect, useRef, useState } from "react";
import type { PixelStreamingStatus } from "../domain/pixelStreaming";
import { usePixelStreamingClient } from "./PixelStreamingProvider";

export function PixelStreamingViewport() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const client = usePixelStreamingClient();
  const [status, setStatus] = useState<PixelStreamingStatus>("idle");

  useEffect(() => {
    const unsubscribe = client.onStatusChange(setStatus);

    if (containerRef.current) {
      void client.connect(containerRef.current);
    }

    return () => {
      unsubscribe();
      client.disconnect();
    };
  }, [client]);

  return (
    <section className="viewport" aria-label="Pixel Streaming viewport">
      <div ref={containerRef} className="stream-host" />
      <div className="stream-status">Pixel Streaming: {status}</div>
    </section>
  );
}
```

- [ ] **Step 6: 화면 컴포넌트 구현**

Create focused components that receive props only. Minimum labels:

```text
ScenarioControls: 누수 이벤트 시작, 드론 출동, 밸브 차단, 초기화
AlarmList: 알람 목록
DroneEventPanel: 드론 상태
SensorStatusPanel: 압력/유량 mock 값
EventTimeline: timeline 문자열 목록
SimulationLayout: viewport, side panel, footer 배치
```

The visual rule: central stream area must dominate the screen, side panel must show operational state, footer must show timeline.

- [ ] **Step 7: App 연결**

Modify `src/App.tsx`:

```tsx
import { PixelStreamingProvider } from "./pixel-streaming/PixelStreamingProvider";
import { SimulationLayout } from "./components/layout/SimulationLayout";
import "./styles.css";

export default function App() {
  return (
    <PixelStreamingProvider>
      <SimulationLayout />
    </PixelStreamingProvider>
  );
}
```

- [ ] **Step 8: 검증**

Run:

```bash
npm test -- App
npm run build
npm run dev
```

Expected:

```text
App test passes.
Production build succeeds.
Browser shows mock stream, side panel, and timeline.
```

- [ ] **Step 9: Commit**

```bash
git add src
git commit -m "feat: add mock water control dashboard"
```

---

## Task 5: Unreal 샘플 + Signalling Server 실행 검증

**Files:**
- Create: `docs/unreal-pixel-streaming-local-runbook.md`

- [ ] **Step 1: 로컬 Unreal 검증 문서 작성**

Create `docs/unreal-pixel-streaming-local-runbook.md`:

```md
# Unreal Pixel Streaming Local Runbook

## 목적

회사 Unreal 프로젝트 없이 Third Person Template으로 Pixel Streaming 연결을 검증한다.

## 준비물

- Unreal Engine 5.x
- Pixel Streaming plugin enabled
- GPU hardware encoder support
- Node.js
- PixelStreamingInfrastructure repository matching the Unreal Engine version

## 실행 순서

1. Unreal Engine에서 Third Person Template 프로젝트를 만든다.
2. Plugins에서 Pixel Streaming plugin을 켠다.
3. 프로젝트를 standalone 또는 packaged build로 실행한다.
4. PixelStreamingInfrastructure의 SignallingWebServer를 실행한다.
5. Unreal 앱을 signalling server에 연결한다.
6. 브라우저에서 signalling server URL을 열고 영상이 나오는지 확인한다.

## 성공 기준

- 브라우저에서 Unreal 화면이 보인다.
- 키보드/마우스 입력이 Unreal 샘플에 전달된다.
- 연결 종료 후 재접속이 가능하다.
- React 앱에서 사용할 signalling server URL을 확인했다.

## 기록할 값

- Unreal Engine version:
- PixelStreamingInfrastructure branch:
- Signalling server URL:
- Streamer port:
- Browser test result:
- React integration note:
```

- [ ] **Step 2: Unreal 버전 확인**

Run on the company or local PC:

```bash
node --version
```

Expected: Node.js version is printed.

Manual check:

```text
Unreal Engine launcher or installed engine folder shows the engine version.
```

- [ ] **Step 3: Epic PixelStreamingInfrastructure 준비**

Use the branch matching the Unreal Engine version. Example for Unreal 5.6:

```bash
git clone --branch UE5.6 https://github.com/EpicGamesExt/PixelStreamingInfrastructure.git
```

Expected: repository is cloned and contains `SignallingWebServer`.

- [ ] **Step 4: 브라우저 단독 검증**

Open the signalling server URL in a browser.

Expected:

```text
The default Pixel Streaming frontend displays the Unreal sample stream.
Input from browser controls the Unreal sample.
```

- [ ] **Step 5: Commit**

```bash
git add docs/unreal-pixel-streaming-local-runbook.md
git commit -m "docs: add unreal pixel streaming local runbook"
```

---

## Task 6: RealPixelStreamingClient 구현

**Files:**
- Create: `src/pixel-streaming/RealPixelStreamingClient.ts`
- Create: `src/pixel-streaming/RealPixelStreamingClient.test.ts`

- [ ] **Step 1: Real adapter의 경계 테스트 작성**

Create `src/pixel-streaming/RealPixelStreamingClient.test.ts`:

```ts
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
```

- [ ] **Step 2: Real adapter 최소 구현**

Create `src/pixel-streaming/RealPixelStreamingClient.ts`:

```ts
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
  private sendMessageOverride?: (message: string) => void;

  constructor(private readonly options: RealPixelStreamingClientOptions) {
    this.sendMessageOverride = options.sendMessage;
  }

  async connect(container: HTMLElement): Promise<void> {
    this.emitStatus("connecting");

    if (!this.options.signallingUrl) {
      this.emitStatus("error");
      return;
    }

    container.dataset.signallingUrl = this.options.signallingUrl;
    this.emitStatus("connected");
  }

  disconnect(): void {
    this.emitStatus("disconnected");
  }

  sendCommand(command: UnrealCommand): void {
    const message = JSON.stringify(command);
    this.sendMessageOverride?.(message);
  }

  onStatusChange(listener: PixelStreamingStatusListener): () => void {
    this.statusListeners.add(listener);
    return () => this.statusListeners.delete(listener);
  }

  onUnrealEvent(listener: UnrealEventListener): () => void {
    this.unrealEventListeners.add(listener);
    return () => this.unrealEventListeners.delete(listener);
  }

  receiveUnrealEvent(event: UnrealEvent): void {
    this.unrealEventListeners.forEach((listener) => listener(event));
  }

  private emitStatus(status: PixelStreamingStatus): void {
    this.statusListeners.forEach((listener) => listener(status));
  }
}
```

This implementation intentionally locks the React-side contract first. After the exact Unreal Engine and Pixel Streaming Frontend package version is known, replace the internals of `connect`, `disconnect`, and `sendCommand` while keeping the public interface unchanged.

- [ ] **Step 3: 실제 frontend package 연결**

After Unreal sample streaming works in the browser, install the Pixel Streaming frontend package that matches the verified Unreal Engine version or consume the frontend library from the matching PixelStreamingInfrastructure checkout.

The integration must preserve this public behavior:

```ts
await client.connect(container);
client.sendCommand({ type: "FOCUS_PIPE", pipeId: "PIPE-1042" });
client.disconnect();
```

Expected React behavior:

```text
container receives the real video element/canvas from Pixel Streaming frontend.
status changes through connecting -> connected -> streaming.
sendCommand sends JSON over the Pixel Streaming data channel.
```

- [ ] **Step 4: 검증**

Run:

```bash
npm test -- RealPixelStreamingClient
npm run build
```

Expected: unit tests and build pass.

Manual browser check:

```text
React app connects to the local Unreal sample signalling server.
The stream renders in the central viewport.
The FOCUS_PIPE button path sends a JSON message without breaking the stream.
```

- [ ] **Step 5: Commit**

```bash
git add src/pixel-streaming/RealPixelStreamingClient.ts src/pixel-streaming/RealPixelStreamingClient.test.ts
git commit -m "feat: add real pixel streaming client shell"
```

---

## Task 7: mock/real 전환 구조 완성

**Files:**
- Create: `src/pixel-streaming/pixelStreamingMode.ts`
- Modify: `src/pixel-streaming/PixelStreamingProvider.tsx`
- Modify: `.env.example`
- Test: `src/pixel-streaming/pixelStreamingMode.test.ts`

- [ ] **Step 1: mode 선택 테스트 작성**

Create `src/pixel-streaming/pixelStreamingMode.test.ts`:

```ts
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
```

- [ ] **Step 2: mode resolver 구현**

Create `src/pixel-streaming/pixelStreamingMode.ts`:

```ts
export type PixelStreamingMode = "mock" | "real";

export function resolvePixelStreamingMode(
  value: string | undefined,
): PixelStreamingMode {
  return value === "real" ? "real" : "mock";
}
```

- [ ] **Step 3: Provider에서 client 선택**

Modify `src/pixel-streaming/PixelStreamingProvider.tsx`:

```tsx
import { createContext, useContext, useMemo } from "react";
import { MockPixelStreamingClient } from "./MockPixelStreamingClient";
import type { PixelStreamingClient } from "./PixelStreamingClient";
import { RealPixelStreamingClient } from "./RealPixelStreamingClient";
import { resolvePixelStreamingMode } from "./pixelStreamingMode";

const PixelStreamingContext = createContext<PixelStreamingClient | null>(null);

export function PixelStreamingProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const client = useMemo(() => {
    const mode = resolvePixelStreamingMode(import.meta.env.VITE_PIXEL_STREAMING_MODE);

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
```

- [ ] **Step 4: 환경 변수 예시 작성**

Create `.env.example`:

```bash
VITE_PIXEL_STREAMING_MODE=mock
VITE_PIXEL_STREAMING_SIGNALLING_URL=ws://localhost:8888
```

- [ ] **Step 5: 검증**

Run:

```bash
npm test -- pixelStreamingMode
npm test
npm run build
npm run dev
```

Expected:

```text
Default dev server uses mock mode.
Setting VITE_PIXEL_STREAMING_MODE=real makes Provider instantiate RealPixelStreamingClient.
Build passes.
```

- [ ] **Step 6: Commit**

```bash
git add .env.example src/pixel-streaming/pixelStreamingMode.ts src/pixel-streaming/pixelStreamingMode.test.ts src/pixel-streaming/PixelStreamingProvider.tsx
git commit -m "feat: support mock and real pixel streaming modes"
```

---

## 전체 완료 기준

- `npm test` 통과
- `npm run build` 통과
- mock mode에서 관제 UI 시나리오가 동작
- real mode에서 로컬 Unreal 샘플 signalling server URL을 설정할 수 있음
- React UI 코드는 Unreal 샘플 또는 회사 Unreal 프로젝트에 직접 의존하지 않음
- 회사 Unreal 팀과 협업할 때 아래 계약만 공유하면 됨

```json
{
  "reactToUnreal": [
    { "type": "FOCUS_PIPE", "pipeId": "PIPE-1042" },
    { "type": "FOLLOW_DRONE", "droneId": "DRONE-01" },
    { "type": "SET_VIEW_MODE", "mode": "pressure" },
    { "type": "CLOSE_VALVE", "valveId": "VALVE-17" }
  ],
  "unrealToReact": [
    { "type": "PIPE_FOCUSED", "pipeId": "PIPE-1042", "label": "Main pressure pipe" },
    { "type": "DRONE_FOLLOWING", "droneId": "DRONE-01" },
    { "type": "VIEW_MODE_CHANGED", "mode": "pressure" },
    { "type": "VALVE_CLOSED", "valveId": "VALVE-17" }
  ]
}
```

## Self-Review

- Spec coverage: 1단계 React 관제 UI mock은 Task 4, 2단계 client interface는 Task 2, 3단계 mock client는 Task 3, 4단계 Unreal 샘플 검증은 Task 5, 5단계 real client는 Task 6, 6단계 mock/real 전환은 Task 7에서 다룬다.
- Placeholder scan: 구현 시점에 빈칸으로 남겨야 하는 항목은 Unreal 로컬 실행 기록값뿐이며, 이는 runbook의 실측 기록용 항목이다.
- Type consistency: `PixelStreamingClient`, `UnrealCommand`, `UnrealEvent`, `PixelStreamingStatus` 이름을 모든 task에서 동일하게 사용한다.
