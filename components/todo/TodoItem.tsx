"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Pencil, Trash2, Calendar, Tag, Flag } from "lucide-react";
import { format, isToday, isTomorrow, isPast, parseISO } from "date-fns";
import type { Priority, Todo } from "./TodoApp";

interface TodoItemProps {
  todo: Todo;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string, updates: Partial<Todo>) => void;
}

const PRIORITY_CONFIG: Record<
  Priority,
  { label: string; badgeClass: string; borderClass: string; flagClass: string }
> = {
  high: {
    label: "High",
    badgeClass: "bg-red-100 text-red-700 border-red-200 dark:bg-red-900/40 dark:text-red-400 dark:border-red-800",
    borderClass: "priority-high",
    flagClass: "text-red-500 dark:text-red-400",
  },
  medium: {
    label: "Medium",
    badgeClass: "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/40 dark:text-amber-400 dark:border-amber-800",
    borderClass: "priority-medium",
    flagClass: "text-amber-500 dark:text-amber-400",
  },
  low: {
    label: "Low",
    badgeClass: "bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-900/40 dark:text-emerald-400 dark:border-emerald-800",
    borderClass: "priority-low",
    flagClass: "text-emerald-500 dark:text-emerald-400",
  },
};

const CATEGORIES = ["Work", "Personal", "Learning", "Health", "Finance", "Other"];

function formatDueDate(dateStr: string | null) {
  if (!dateStr) return null;
  const date = parseISO(dateStr);
  if (isToday(date)) return { label: "Today", overdue: false, soon: true };
  if (isTomorrow(date)) return { label: "Tomorrow", overdue: false, soon: true };
  if (isPast(date)) return { label: format(date, "MMM d"), overdue: true, soon: false };
  return { label: format(date, "MMM d"), overdue: false, soon: false };
}

export function TodoItem({ todo, onToggle, onDelete, onEdit }: TodoItemProps) {
  const [editOpen, setEditOpen] = useState(false);
  const [editText, setEditText] = useState(todo.text);
  const [editPriority, setEditPriority] = useState<Priority>(todo.priority);
  const [editDueDate, setEditDueDate] = useState(todo.dueDate ?? "");
  const [editCategory, setEditCategory] = useState(todo.category);

  const cfg = PRIORITY_CONFIG[todo.priority];
  const dueDateInfo = formatDueDate(todo.dueDate);

  const handleSaveEdit = () => {
    if (!editText.trim()) {
      toast.error("Cannot save empty task");
      return;
    }
    onEdit(todo.id, {
      text: editText.trim(),
      priority: editPriority,
      dueDate: editDueDate || null,
      category: editCategory,
    });
    toast.success("Task updated", {
      description: `"${editText.substring(0, 40)}${editText.length > 40 ? "..." : ""}" saved`,
    });
    setEditOpen(false);
  };

  const handleOpenEdit = () => {
    setEditText(todo.text);
    setEditPriority(todo.priority);
    setEditDueDate(todo.dueDate ?? "");
    setEditCategory(todo.category);
    setEditOpen(true);
  };

  return (
    <>
      <div
        className={`card-glass rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-200 p-4 ${cfg.borderClass} ${
          todo.completed ? "opacity-60" : ""
        }`}
      >
        <div className="flex items-start gap-3">
          {/* Checkbox */}
          <div className="mt-0.5">
            <Checkbox
              id={`todo-check-${todo.id}`}
              checked={todo.completed}
              onCheckedChange={() => {
                onToggle(todo.id);
                if (!todo.completed) {
                  toast.success("Great job!", {
                    description: "Task marked as complete",
                  });
                } else {
                  toast.info("Task reopened", {
                    description: "Marked as active again",
                  });
                }
              }}
              className="w-5 h-5 border-2 border-border data-[state=checked]:bg-primary data-[state=checked]:border-primary rounded-md"
            />
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <p
              className={`text-sm font-medium leading-snug break-words ${
                todo.completed
                  ? "line-through text-muted-foreground"
                  : "text-foreground"
              }`}
            >
              {todo.text}
            </p>

            {/* Meta row */}
            <div className="flex flex-wrap items-center gap-2 mt-2">
              {/* Priority */}
              <span
                className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-md border ${cfg.badgeClass}`}
              >
                <Flag className={`w-2.5 h-2.5 ${cfg.flagClass}`} />
                {cfg.label}
              </span>

              {/* Category */}
              <span className="inline-flex items-center gap-1 text-xs text-muted-foreground bg-muted/60 px-2 py-0.5 rounded-md">
                <Tag className="w-2.5 h-2.5" />
                {todo.category}
              </span>

              {/* Due date */}
              {dueDateInfo && (
                <span
                  className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-md ${
                    dueDateInfo.overdue && !todo.completed
                      ? "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400"
                      : dueDateInfo.soon && !todo.completed
                      ? "bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400"
                      : "bg-muted/60 text-muted-foreground"
                  }`}
                >
                  <Calendar className="w-2.5 h-2.5" />
                  {dueDateInfo.overdue && !todo.completed ? "Overdue · " : ""}
                  {dueDateInfo.label}
                </span>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1 shrink-0">
            <Tooltip>
              <TooltipTrigger
                id={`edit-todo-${todo.id}`}
                onClick={handleOpenEdit}
                className="inline-flex h-8 w-8 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:text-primary hover:bg-primary/10"
              >
                <Pencil className="w-3.5 h-3.5" />
              </TooltipTrigger>
              <TooltipContent side="top">Edit task</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger
                id={`delete-todo-${todo.id}`}
                onClick={() => {
                  onDelete(todo.id);
                  toast.success("Task deleted", {
                    description: "Task removed from your list",
                  });
                }}
                className="inline-flex h-8 w-8 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:text-destructive hover:bg-destructive/10"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </TooltipTrigger>
              <TooltipContent side="top">Delete task</TooltipContent>
            </Tooltip>
          </div>
        </div>
      </div>

      {/* Edit Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold">Edit Task</DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-2">
            {/* Task text */}
            <div>
              <label className="text-sm font-medium text-muted-foreground mb-1.5 block">
                Task
              </label>
              <Input
                id="edit-task-text"
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSaveEdit()}
                className="rounded-xl"
                autoFocus
              />
            </div>

            {/* Priority */}
            <div>
              <label className="text-sm font-medium text-muted-foreground mb-1.5 block">
                Priority
              </label>
              <div className="flex gap-2">
                {(["high", "medium", "low"] as Priority[]).map((p) => (
                  <button
                    key={p}
                    id={`edit-priority-${p}`}
                    onClick={() => setEditPriority(p)}
                    className={`flex-1 py-2 rounded-xl text-xs font-semibold border transition-all ${
                      PRIORITY_CONFIG[p].badgeClass
                    } ${editPriority === p ? "ring-2 ring-offset-1 ring-current/30 scale-105" : "opacity-50"}`}
                  >
                    {PRIORITY_CONFIG[p].label}
                  </button>
                ))}
              </div>
            </div>

            {/* Due date */}
            <div>
              <label className="text-sm font-medium text-muted-foreground mb-1.5 block">
                Due Date
              </label>
              <input
                id="edit-due-date"
                type="date"
                value={editDueDate}
                onChange={(e) => setEditDueDate(e.target.value)}
                className="w-full text-sm px-3 py-2 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>

            {/* Category */}
            <div>
              <label className="text-sm font-medium text-muted-foreground mb-1.5 block">
                Category
              </label>
              <Select value={editCategory} onValueChange={(v: string | null) => { if (v) setEditCategory(v); }}>
                <SelectTrigger id="edit-category" className="rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button
              id="edit-cancel-btn"
              variant="outline"
              onClick={() => setEditOpen(false)}
              className="rounded-xl"
            >
              Cancel
            </Button>
            <Button
              id="edit-save-btn"
              onClick={handleSaveEdit}
              disabled={!editText.trim()}
              className="rounded-xl bg-primary hover:bg-primary/90"
            >
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
