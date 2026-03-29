import { test, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { ToolCallBadge } from "../ToolCallBadge";
import type { ToolInvocation } from "ai";

afterEach(() => {
  cleanup();
});

function makeInvocation(
  toolName: string,
  args: Record<string, unknown>,
  state: "call" | "result" = "call"
): ToolInvocation {
  const base = { toolCallId: "test-id", toolName, args };
  if (state === "result") return { ...base, state: "result", result: "ok" };
  return { ...base, state: "call" };
}

// str_replace_editor — create
test("shows 'Creating <filename>' while pending", () => {
  render(<ToolCallBadge toolInvocation={makeInvocation("str_replace_editor", { command: "create", path: "src/App.jsx" })} />);
  expect(screen.getByText("Creating App.jsx")).toBeDefined();
});

test("shows 'Created <filename>' when done", () => {
  render(<ToolCallBadge toolInvocation={makeInvocation("str_replace_editor", { command: "create", path: "src/App.jsx" }, "result")} />);
  expect(screen.getByText("Created App.jsx")).toBeDefined();
});

// str_replace_editor — str_replace
test("shows 'Editing <filename>' while pending", () => {
  render(<ToolCallBadge toolInvocation={makeInvocation("str_replace_editor", { command: "str_replace", path: "src/Card.tsx" })} />);
  expect(screen.getByText("Editing Card.tsx")).toBeDefined();
});

test("shows 'Edited <filename>' when done", () => {
  render(<ToolCallBadge toolInvocation={makeInvocation("str_replace_editor", { command: "str_replace", path: "src/Card.tsx" }, "result")} />);
  expect(screen.getByText("Edited Card.tsx")).toBeDefined();
});

// str_replace_editor — insert (same label as str_replace)
test("shows 'Editing <filename>' for insert while pending", () => {
  render(<ToolCallBadge toolInvocation={makeInvocation("str_replace_editor", { command: "insert", path: "src/index.ts" })} />);
  expect(screen.getByText("Editing index.ts")).toBeDefined();
});

// str_replace_editor — view
test("shows 'Reading <filename>' while pending", () => {
  render(<ToolCallBadge toolInvocation={makeInvocation("str_replace_editor", { command: "view", path: "src/index.ts" })} />);
  expect(screen.getByText("Reading index.ts")).toBeDefined();
});

test("shows 'Read <filename>' when done", () => {
  render(<ToolCallBadge toolInvocation={makeInvocation("str_replace_editor", { command: "view", path: "src/index.ts" }, "result")} />);
  expect(screen.getByText("Read index.ts")).toBeDefined();
});

// file_manager — rename
test("shows 'Renaming foo to bar' while pending", () => {
  render(<ToolCallBadge toolInvocation={makeInvocation("file_manager", { command: "rename", path: "src/foo.tsx", new_path: "src/bar.tsx" })} />);
  expect(screen.getByText("Renaming foo.tsx to bar.tsx")).toBeDefined();
});

test("shows 'Renamed foo to bar' when done", () => {
  render(<ToolCallBadge toolInvocation={makeInvocation("file_manager", { command: "rename", path: "src/foo.tsx", new_path: "src/bar.tsx" }, "result")} />);
  expect(screen.getByText("Renamed foo.tsx to bar.tsx")).toBeDefined();
});

// file_manager — delete
test("shows 'Deleting <filename>' while pending", () => {
  render(<ToolCallBadge toolInvocation={makeInvocation("file_manager", { command: "delete", path: "src/old.tsx" })} />);
  expect(screen.getByText("Deleting old.tsx")).toBeDefined();
});

test("shows 'Deleted <filename>' when done", () => {
  render(<ToolCallBadge toolInvocation={makeInvocation("file_manager", { command: "delete", path: "src/old.tsx" }, "result")} />);
  expect(screen.getByText("Deleted old.tsx")).toBeDefined();
});

// fallback for unknown tools
test("falls back to raw toolName for unknown tools", () => {
  render(<ToolCallBadge toolInvocation={makeInvocation("unknown_tool", {})} />);
  expect(screen.getByText("unknown_tool")).toBeDefined();
});

// missing path arg doesn't crash
test("handles missing path gracefully", () => {
  render(<ToolCallBadge toolInvocation={makeInvocation("str_replace_editor", { command: "create" })} />);
  expect(screen.getByText("Creating")).toBeDefined();
});

// visual state indicators
test("shows green dot when done", () => {
  const { container } = render(<ToolCallBadge toolInvocation={makeInvocation("str_replace_editor", { command: "create", path: "App.jsx" }, "result")} />);
  const dot = container.querySelector(".bg-emerald-500");
  expect(dot).not.toBeNull();
});

test("shows spinner when pending", () => {
  const { container } = render(<ToolCallBadge toolInvocation={makeInvocation("str_replace_editor", { command: "create", path: "App.jsx" })} />);
  const spinner = container.querySelector(".animate-spin");
  expect(spinner).not.toBeNull();
});
