"use client";

import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, X, SlidersHorizontal } from "lucide-react";
import type { FilterType, Priority } from "./TodoApp";

interface TodoFiltersProps {
  filter: FilterType;
  setFilter: (f: FilterType) => void;
  priorityFilter: Priority | "all";
  setPriorityFilter: (p: Priority | "all") => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  completedCount: number;
  onClearCompleted: () => void;
}

const FILTERS: { value: FilterType; label: string }[] = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "completed", label: "Done" },
];

const PRIORITY_FILTERS: { value: Priority | "all"; label: string; color: string }[] = [
  { value: "all", label: "All priorities", color: "" },
  { value: "high", label: "High", color: "bg-red-100 text-red-700 border-red-200 dark:bg-red-900/40 dark:text-red-400 dark:border-red-800" },
  { value: "medium", label: "Medium", color: "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/40 dark:text-amber-400 dark:border-amber-800" },
  { value: "low", label: "Low", color: "bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-900/40 dark:text-emerald-400 dark:border-emerald-800" },
];

export function TodoFilters({
  filter,
  setFilter,
  priorityFilter,
  setPriorityFilter,
  searchQuery,
  setSearchQuery,
  completedCount,
  onClearCompleted,
}: TodoFiltersProps) {
  return (
    <div className="card-glass rounded-2xl shadow-lg shadow-primary/5 p-4 mb-4 space-y-3">
      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          id="todo-search"
          placeholder="Search tasks or categories…"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-9 h-9 text-sm bg-white/60 dark:bg-white/5 border-border/50 rounded-xl focus-visible:ring-primary/40"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Status filters + priority filters */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        {/* Status tabs */}
        <div className="flex items-center gap-1 bg-muted/60 rounded-xl p-1">
          {FILTERS.map(({ value, label }) => (
            <button
              key={value}
              id={`filter-${value}`}
              onClick={() => setFilter(value)}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
                filter === value
                  ? "bg-white dark:bg-accent text-primary shadow-sm shadow-primary/10"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {/* Priority filter */}
          <div className="flex items-center gap-1">
            <SlidersHorizontal className="w-3.5 h-3.5 text-muted-foreground" />
            <div className="flex gap-1">
              {PRIORITY_FILTERS.map(({ value, label, color }) => (
                <button
                  key={value}
                  id={`priority-filter-${value}`}
                  onClick={() => setPriorityFilter(value)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-all ${
                    value === "all"
                      ? priorityFilter === "all"
                        ? "bg-primary/10 text-primary border-primary/20"
                        : "bg-transparent text-muted-foreground border-border/40 hover:bg-muted"
                      : `${color} ${priorityFilter === value ? "ring-1 ring-offset-1 ring-current/30" : "opacity-50 hover:opacity-80"}`
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Clear completed */}
          {completedCount > 0 && (
            <Button
              id="clear-completed-btn"
              variant="ghost"
              size="sm"
              onClick={() => {
                onClearCompleted();
                toast.success(`Cleared ${completedCount} completed task${completedCount !== 1 ? "s" : ""}`, {
                  description: "Completed tasks have been removed",
                });
              }}
              className="text-xs h-7 px-2.5 text-destructive/70 hover:text-destructive hover:bg-destructive/10 rounded-lg"
            >
              <X className="w-3 h-3 mr-1" />
              Clear done ({completedCount})
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
