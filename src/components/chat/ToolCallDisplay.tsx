import { Loader2 } from "lucide-react";

interface ToolInvocation {
  toolCallId: string;
  toolName: string;
  args: Record<string, unknown>;
  state: string;
  result?: unknown;
}

interface ToolCallDisplayProps {
  toolInvocation: ToolInvocation;
}

export function getFilename(path: string): string {
  const parts = path.split("/");
  return parts[parts.length - 1] || path;
}

export function getToolLabel(
  toolName: string,
  args: Record<string, unknown>,
  isCompleted: boolean
): string {
  const path = typeof args?.path === "string" ? args.path : null;
  const command = typeof args?.command === "string" ? args.command : null;
  const file = path ? getFilename(path) : null;

  if (!file || !command) return toolName;

  if (toolName === "str_replace_editor") {
    switch (command) {
      case "create":
        return isCompleted ? `Created ${file}` : `Creating ${file}`;
      case "str_replace":
        return isCompleted ? `Edited ${file}` : `Editing ${file}`;
      case "insert":
        return isCompleted ? `Edited ${file}` : `Editing ${file}`;
      case "view":
        return isCompleted ? `Read ${file}` : `Reading ${file}`;
      case "undo_edit":
        return isCompleted ? `Reverted ${file}` : `Reverting ${file}`;
    }
  }

  if (toolName === "file_manager") {
    switch (command) {
      case "rename":
        return isCompleted ? `Renamed ${file}` : `Renaming ${file}`;
      case "delete":
        return isCompleted ? `Deleted ${file}` : `Deleting ${file}`;
    }
  }

  return toolName;
}

export function ToolCallDisplay({ toolInvocation }: ToolCallDisplayProps) {
  const isCompleted =
    toolInvocation.state === "result" && toolInvocation.result != null;
  const label = getToolLabel(
    toolInvocation.toolName,
    toolInvocation.args,
    isCompleted
  );
  const fullPath =
    typeof toolInvocation.args?.path === "string"
      ? toolInvocation.args.path
      : undefined;

  return (
    <div
      className="inline-flex items-center gap-2 mt-2 px-3 py-1.5 bg-neutral-50 rounded-lg text-xs font-mono border border-neutral-200"
      title={fullPath}
    >
      {isCompleted ? (
        <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
      ) : (
        <Loader2 className="w-3 h-3 animate-spin text-blue-600" />
      )}
      <span className="text-neutral-700">{label}</span>
    </div>
  );
}
