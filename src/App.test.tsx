import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import App from "./App";

describe("App", () => {
  it("runs the leak scenario through the control UI", async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByLabelText("Pixel Streaming viewport")).toBeInTheDocument();
    expect(screen.getByText("정상 관제")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "누수 이벤트 시작" }));

    expect(await screen.findByText("PIPE-1042 압력 급락")).toBeInTheDocument();
    expect(screen.getByText("드론 출동 대기")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "드론 출동" }));

    expect(await screen.findByText("DRONE-01 출동")).toBeInTheDocument();
  });
});
