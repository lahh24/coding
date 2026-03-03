import { test, expect, afterEach, describe } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { ToolCallDisplay, getFilename, getToolLabel } from "../ToolCallDisplay";

afterEach(() => {
  cleanup();
});

function makeToolInvocation(overrides: Record<string, unknown> = {}) {
  return {
    toolCallId: "test-id",
    toolName: "str_replace_editor",
    args: { command: "create", path: "/App.jsx" },
    state: "result",
    result: "Success",
    ...overrides,
  };
}

describe("getFilename", () => {
  test("extracts filename from path", () => {
    expect(getFilename("/components/Button.jsx")).toBe("Button.jsx");
  });

  test("handles root-level file", () => {
    expect(getFilename("/App.jsx")).toBe("App.jsx");
  });

  test("handles bare filename", () => {
    expect(getFilename("App.jsx")).toBe("App.jsx");
  });
});

describe("getToolLabel", () => {
  // str_replace_editor commands
  test("create completed", () => {
    expect(
      getToolLabel("str_replace_editor", { command: "create", path: "/App.jsx" }, true)
    ).toBe("Created App.jsx");
  });

  test("create pending", () => {
    expect(
      getToolLabel("str_replace_editor", { command: "create", path: "/App.jsx" }, false)
    ).toBe("Creating App.jsx");
  });

  test("str_replace completed", () => {
    expect(
      getToolLabel("str_replace_editor", { command: "str_replace", path: "/App.jsx" }, true)
    ).toBe("Edited App.jsx");
  });

  test("str_replace pending", () => {
    expect(
      getToolLabel("str_replace_editor", { command: "str_replace", path: "/App.jsx" }, false)
    ).toBe("Editing App.jsx");
  });

  test("insert completed", () => {
    expect(
      getToolLabel("str_replace_editor", { command: "insert", path: "/helpers.js" }, true)
    ).toBe("Edited helpers.js");
  });

  test("insert pending", () => {
    expect(
      getToolLabel("str_replace_editor", { command: "insert", path: "/helpers.js" }, false)
    ).toBe("Editing helpers.js");
  });

  test("view completed", () => {
    expect(
      getToolLabel("str_replace_editor", { command: "view", path: "/App.jsx" }, true)
    ).toBe("Read App.jsx");
  });

  test("view pending", () => {
    expect(
      getToolLabel("str_replace_editor", { command: "view", path: "/App.jsx" }, false)
    ).toBe("Reading App.jsx");
  });

  test("undo_edit completed", () => {
    expect(
      getToolLabel("str_replace_editor", { command: "undo_edit", path: "/App.jsx" }, true)
    ).toBe("Reverted App.jsx");
  });

  test("undo_edit pending", () => {
    expect(
      getToolLabel("str_replace_editor", { command: "undo_edit", path: "/App.jsx" }, false)
    ).toBe("Reverting App.jsx");
  });

  // file_manager commands
  test("rename completed", () => {
    expect(
      getToolLabel("file_manager", { command: "rename", path: "/old.jsx" }, true)
    ).toBe("Renamed old.jsx");
  });

  test("rename pending", () => {
    expect(
      getToolLabel("file_manager", { command: "rename", path: "/old.jsx" }, false)
    ).toBe("Renaming old.jsx");
  });

  test("delete completed", () => {
    expect(
      getToolLabel("file_manager", { command: "delete", path: "/temp.jsx" }, true)
    ).toBe("Deleted temp.jsx");
  });

  test("delete pending", () => {
    expect(
      getToolLabel("file_manager", { command: "delete", path: "/temp.jsx" }, false)
    ).toBe("Deleting temp.jsx");
  });

  // Edge cases
  test("unknown tool returns raw name", () => {
    expect(
      getToolLabel("unknown_tool", { command: "foo", path: "/bar.js" }, true)
    ).toBe("unknown_tool");
  });

  test("missing path returns raw tool name", () => {
    expect(
      getToolLabel("str_replace_editor", { command: "create" }, true)
    ).toBe("str_replace_editor");
  });

  test("missing command returns raw tool name", () => {
    expect(
      getToolLabel("str_replace_editor", { path: "/App.jsx" }, true)
    ).toBe("str_replace_editor");
  });
});

describe("ToolCallDisplay component", () => {
  test("shows green dot when completed", () => {
    const { container } = render(
      <ToolCallDisplay toolInvocation={makeToolInvocation()} />
    );
    expect(container.querySelector(".bg-emerald-500")).not.toBeNull();
  });

  test("shows spinner when pending", () => {
    const { container } = render(
      <ToolCallDisplay
        toolInvocation={makeToolInvocation({ state: "call", result: undefined })}
      />
    );
    expect(container.querySelector(".animate-spin")).not.toBeNull();
  });

  test("shows full path as title attribute", () => {
    const { container } = render(
      <ToolCallDisplay
        toolInvocation={makeToolInvocation({
          args: { command: "create", path: "/components/Button.jsx" },
        })}
      />
    );
    const wrapper = container.querySelector("[title]");
    expect(wrapper?.getAttribute("title")).toBe("/components/Button.jsx");
  });

  test("handles missing args.path gracefully", () => {
    const { container } = render(
      <ToolCallDisplay
        toolInvocation={makeToolInvocation({ args: {} })}
      />
    );
    expect(container.querySelector(".text-neutral-700")?.textContent).toBe(
      "str_replace_editor"
    );
  });

  test("state result with null result treated as pending", () => {
    const { container } = render(
      <ToolCallDisplay
        toolInvocation={makeToolInvocation({ state: "result", result: null })}
      />
    );
    expect(container.querySelector(".animate-spin")).not.toBeNull();
    expect(container.querySelector(".bg-emerald-500")).toBeNull();
  });

  test("renders friendly label for completed create", () => {
    render(<ToolCallDisplay toolInvocation={makeToolInvocation()} />);
    expect(screen.getByText("Created App.jsx")).toBeDefined();
  });

  test("renders friendly label for pending create", () => {
    render(
      <ToolCallDisplay
        toolInvocation={makeToolInvocation({ state: "call", result: undefined })}
      />
    );
    expect(screen.getByText("Creating App.jsx")).toBeDefined();
  });
});
