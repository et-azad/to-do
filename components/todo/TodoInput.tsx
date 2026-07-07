"use client";

import { useState, useMemo } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Calendar, Tag } from "lucide-react";
import type { Priority } from "./TodoApp";

interface TodoInputProps {
  onAdd: (text: string, priority: Priority, dueDate: string | null, category: string) => void;
}

const CATEGORIES = ["Work", "Personal", "Learning", "Health", "Finance", "Other"];

const PRIORITY_STYLES: Record<Priority, string> = {
  high: "bg-red-100 text-red-700 border-red-200 hover:bg-red-200 dark:bg-red-900/40 dark:text-red-400 dark:border-red-800 dark:hover:bg-red-900/60",
  medium: "bg-amber-100 text-amber-700 border-amber-200 hover:bg-amber-200 dark:bg-amber-900/40 dark:text-amber-400 dark:border-amber-800 dark:hover:bg-amber-900/60",
  low: "bg-emerald-100 text-emerald-700 border-emerald-200 hover:bg-emerald-200 dark:bg-emerald-900/40 dark:text-emerald-400 dark:border-emerald-800 dark:hover:bg-emerald-900/60",
};

export function TodoInput({ onAdd }: TodoInputProps) {
  const [text, setText] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");
  const [dueDate, setDueDate] = useState("");
  const [category, setCategory] = useState("Personal");
  const [expanded, setExpanded] = useState(false);

  // Compute minimum datetime (now, rounded to nearest minute) once on mount
  const minDateTime = useMemo(() => {
    const now = new Date();
    now.setSeconds(0, 0);
    return now.toISOString().slice(0, 16);
  }, []);

  const handleSubmit = () => {
    const trimmed = text.trim();
    if (!trimmed) {
      toast.error("Please enter a task", {
        description: "Task cannot be empty",
      });
      return;
    }
    // Convert datetime-local value to ISO 8601 string
    const isoDate = dueDate ? new Date(dueDate).toISOString() : null;
    onAdd(trimmed, priority, isoDate, category);
    toast.success("Task added successfully", {
      description: `${trimmed.substring(0, 50)}${trimmed.length > 50 ? "..." : ""}`,
    });
    setText("");
    setDueDate("");
    setPriority("medium");
    setExpanded(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSubmit();
    if (e.key === "Escape") setExpanded(false);
  };

  return (
    <div className="card-glass rounded-2xl shadow-xl shadow-primary/5 p-5 mb-5">
      {/* Main input row */}
      <div className="flex gap-3">
        <div className="flex-1 relative">
          <Input
            id="todo-input"
            placeholder="Add a new task… press Enter to save"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              if (e.target.value && !expanded) setExpanded(true);
            }}
            onKeyDown={handleKeyDown}
            onFocus={() => setExpanded(true)}
            className="h-12 text-base border-border/60 bg-white/60 dark:bg-white/5 focus-visible:ring-primary/40 pr-4 rounded-xl"
          />
        </div>
        <Button
          id="add-todo-btn"
          onClick={handleSubmit}
          disabled={!text.trim()}
          size="lg"
          className="h-12 px-5 rounded-xl bg-primary hover:bg-primary/90 shadow-lg shadow-primary/25 transition-all active:scale-95 transition-transform"
        >
          <Plus className="w-5 h-5 mr-1" />
          Add
        </Button>
      </div>

      {/* Expanded options */}
      {expanded && (
        <div className="mt-4 pt-4 border-t border-border/40 flex flex-wrap gap-3 items-center">
          {/* Priority selector */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Priority
            </span>
            <div className="flex gap-1.5">
              {(["high", "medium", "low"] as Priority[]).map((p) => (
                <button
                  key={p}
                  id={`priority-${p}`}
                  onClick={() => setPriority(p)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold border transition-all ${
                    PRIORITY_STYLES[p]
                  } ${priority === p ? "ring-2 ring-offset-1 ring-current/40 scale-105" : "opacity-60"}`}
                >
                  {p.charAt(0).toUpperCase() + p.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Due date/time */}
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-muted-foreground" />
            <input
              id="todo-due-datetime"
              type="datetime-local"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              min={minDateTime}
              className="text-xs px-3 py-1.5 rounded-lg border border-border/60 bg-white/60 dark:bg-white/5 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>

          {/* Category */}
          <div className="flex items-center gap-2">
            <Tag className="w-4 h-4 text-muted-foreground" />
            <Select value={category} onValueChange={(v: string | null) => { if (v) setCategory(v); }}>
              <SelectTrigger
                id="todo-category"
                className="h-8 text-xs w-32 rounded-lg border-border/60 bg-white/60 dark:bg-white/5"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((cat) => (
                  <SelectItem key={cat} value={cat} className="text-xs">
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      )}
    </div>
  );
}
