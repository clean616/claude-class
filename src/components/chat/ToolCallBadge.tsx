"use client";

import { Loader2 } from "lucide-react";
import type { ToolInvocation } from "ai";

function getLabel(toolInvocation: ToolInvocation): string {
  const { toolName, args } = toolInvocation;
  const filename = args?.path ? (args.path as string).split("/").pop() : null;
  const isDone = toolInvocation.state === "result";

  if (toolName === "str_replace_editor") {
    const verbMap: Record<string, [string, string]> = {
      create: ["Creating", "Created"],
      str_replace: ["Editing", "Edited"],
      insert: ["Editing", "Edited"],
      view: ["Reading", "Read"],
      undo_edit: ["Undoing edit on", "Undid edit on"],
    };
    const [pending, done] = verbMap[args?.command] ?? ["Working on", "Done with"];
    const verb = isDone ? done : pending;
    return filename ? `${verb} ${filename}` : verb;
  }

  if (toolName === "file_manager") {
    if (args?.command === "rename") {
      const newFilename = args?.new_path ? (args.new_path as string).split("/").pop() : null;
      const suffix = newFilename ? ` to ${newFilename}` : "";
      return isDone
        ? `Renamed ${filename ?? "file"}${suffix}`
        : `Renaming ${filename ?? "file"}${suffix}`;
    }
    if (args?.command === "delete") {
      return isDone ? `Deleted ${filename ?? "file"}` : `Deleting ${filename ?? "file"}`;
    }
  }

  return toolName;
}

interface ToolCallBadgeProps {
  toolInvocation: ToolInvocation;
}

export function ToolCallBadge({ toolInvocation }: ToolCallBadgeProps) {
  const done = toolInvocation.state === "result";
  const label = getLabel(toolInvocation);

  return (
    <div className="inline-flex items-center gap-2 mt-2 px-3 py-1.5 bg-neutral-50 rounded-lg text-xs font-mono border border-neutral-200">
      {done ? (
        <div className="w-2 h-2 rounded-full bg-emerald-500" />
      ) : (
        <Loader2 className="w-3 h-3 animate-spin text-blue-600" />
      )}
      <span className="text-neutral-700">{label}</span>
    </div>
  );
}
