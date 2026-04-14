"use client";

import { Loader2 } from "lucide-react";

type ToolInvocation = {
  toolCallId: string;
  toolName: string;
  args: Record<string, unknown>;
  state: "partial-call" | "call" | "result";
  result?: unknown;
};

function getLabel(tool: ToolInvocation): string {
  const { toolName, args } = tool;
  const command = args?.command as string | undefined;
  const path = args?.path as string | undefined;
  const newPath = args?.new_path as string | undefined;

  const filename = (p?: string) => p?.split("/").pop() ?? p ?? "";

  if (toolName === "str_replace_editor") {
    switch (command) {
      case "create":    return `Creating ${filename(path)}`;
      case "str_replace": return `Editing ${filename(path)}`;
      case "insert":    return `Updating ${filename(path)}`;
      case "view":      return `Reading ${filename(path)}`;
      case "undo_edit": return `Undoing edit on ${filename(path)}`;
    }
  }

  if (toolName === "file_manager") {
    switch (command) {
      case "rename": return `Renaming ${filename(path)} \u2192 ${filename(newPath)}`;
      case "delete": return `Deleting ${filename(path)}`;
    }
  }

  return toolName;
}

interface ToolCallBadgeProps {
  toolInvocation: ToolInvocation;
}

export function ToolCallBadge({ toolInvocation }: ToolCallBadgeProps) {
  const done = toolInvocation.state === "result" && toolInvocation.result != null;
  const label = getLabel(toolInvocation);

  return (
    <div className="inline-flex items-center gap-2 mt-2 px-3 py-1.5 bg-neutral-50 rounded-lg text-xs border border-neutral-200">
      {done ? (
        <div className="w-2 h-2 rounded-full bg-emerald-500" />
      ) : (
        <Loader2 className="w-3 h-3 animate-spin text-blue-600" />
      )}
      <span className="text-neutral-700">{label}</span>
    </div>
  );
}
