import { render, screen } from "@testing-library/react";
import { describe, test, expect } from "vitest";
import { ToolCallBadge } from "../ToolCallBadge";

function makeInvocation(
  toolName: string,
  args: Record<string, unknown>,
  state: "partial-call" | "call" | "result" = "call",
  result?: unknown
) {
  return { toolCallId: "test-id", toolName, args, state, result };
}

describe("ToolCallBadge — str_replace_editor", () => {
  test("create shows 'Creating <filename>'", () => {
    render(<ToolCallBadge toolInvocation={makeInvocation("str_replace_editor", { command: "create", path: "/App.jsx" })} />);
    expect(screen.getByText("Creating App.jsx")).toBeTruthy();
  });

  test("str_replace shows 'Editing <filename>'", () => {
    render(<ToolCallBadge toolInvocation={makeInvocation("str_replace_editor", { command: "str_replace", path: "/src/Button.jsx" })} />);
    expect(screen.getByText("Editing Button.jsx")).toBeTruthy();
  });

  test("insert shows 'Updating <filename>'", () => {
    render(<ToolCallBadge toolInvocation={makeInvocation("str_replace_editor", { command: "insert", path: "/utils.js" })} />);
    expect(screen.getByText("Updating utils.js")).toBeTruthy();
  });

  test("view shows 'Reading <filename>'", () => {
    render(<ToolCallBadge toolInvocation={makeInvocation("str_replace_editor", { command: "view", path: "/Card.jsx" })} />);
    expect(screen.getByText("Reading Card.jsx")).toBeTruthy();
  });

  test("undo_edit shows 'Undoing edit on <filename>'", () => {
    render(<ToolCallBadge toolInvocation={makeInvocation("str_replace_editor", { command: "undo_edit", path: "/Card.jsx" })} />);
    expect(screen.getByText("Undoing edit on Card.jsx")).toBeTruthy();
  });
});

describe("ToolCallBadge — file_manager", () => {
  test("rename shows 'Renaming <old> → <new>'", () => {
    render(<ToolCallBadge toolInvocation={makeInvocation("file_manager", { command: "rename", path: "/Button.jsx", new_path: "/PrimaryButton.jsx" })} />);
    expect(screen.getByText("Renaming Button.jsx → PrimaryButton.jsx")).toBeTruthy();
  });

  test("delete shows 'Deleting <filename>'", () => {
    render(<ToolCallBadge toolInvocation={makeInvocation("file_manager", { command: "delete", path: "/temp.js" })} />);
    expect(screen.getByText("Deleting temp.js")).toBeTruthy();
  });
});

describe("ToolCallBadge — fallback", () => {
  test("unknown tool name falls back to raw toolName", () => {
    render(<ToolCallBadge toolInvocation={makeInvocation("some_other_tool", {})} />);
    expect(screen.getByText("some_other_tool")).toBeTruthy();
  });
});

describe("ToolCallBadge — state indicators", () => {
  test("state 'call' renders spinner, not green dot", () => {
    const { container } = render(
      <ToolCallBadge toolInvocation={makeInvocation("str_replace_editor", { command: "create", path: "/App.jsx" }, "call")} />
    );
    expect(container.querySelector(".animate-spin")).toBeTruthy();
    expect(container.querySelector(".bg-emerald-500")).toBeNull();
  });

  test("state 'partial-call' renders spinner, not green dot", () => {
    const { container } = render(
      <ToolCallBadge toolInvocation={makeInvocation("str_replace_editor", { command: "create", path: "/App.jsx" }, "partial-call")} />
    );
    expect(container.querySelector(".animate-spin")).toBeTruthy();
    expect(container.querySelector(".bg-emerald-500")).toBeNull();
  });

  test("state 'result' with result renders green dot, not spinner", () => {
    const { container } = render(
      <ToolCallBadge toolInvocation={makeInvocation("str_replace_editor", { command: "create", path: "/App.jsx" }, "result", "ok")} />
    );
    expect(container.querySelector(".bg-emerald-500")).toBeTruthy();
    expect(container.querySelector(".animate-spin")).toBeNull();
  });

  test("state 'result' with null result still renders spinner", () => {
    const { container } = render(
      <ToolCallBadge toolInvocation={makeInvocation("str_replace_editor", { command: "create", path: "/App.jsx" }, "result", null)} />
    );
    expect(container.querySelector(".animate-spin")).toBeTruthy();
    expect(container.querySelector(".bg-emerald-500")).toBeNull();
  });
});
