"use client";

import { Progress } from "@/components/ui/progress";
import { CheckCircle2, Circle, AlertTriangle, BarChart3 } from "lucide-react";

interface TodoStatsProps {
  stats: {
    total: number;
    completed: number;
    active: number;
    highPriority: number;
  };
}

export function TodoStats({ stats }: TodoStatsProps) {
  const pct = stats.total === 0 ? 0 : Math.round((stats.completed / stats.total) * 100);

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
      {/* Total */}
      <div className="card-glass rounded-2xl p-4 shadow-sm">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-2xl font-bold text-foreground">{stats.total}</p>
            <p className="text-xs text-muted-foreground mt-0.5 font-medium">Total Tasks</p>
          </div>
          <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center">
            <BarChart3 className="w-4 h-4 text-primary" />
          </div>
        </div>
      </div>

      {/* Completed */}
      <div className="card-glass rounded-2xl p-4 shadow-sm">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{stats.completed}</p>
            <p className="text-xs text-muted-foreground mt-0.5 font-medium">Completed</p>
          </div>
          <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
        </div>
      </div>

      {/* Active */}
      <div className="card-glass rounded-2xl p-4 shadow-sm">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{stats.active}</p>
            <p className="text-xs text-muted-foreground mt-0.5 font-medium">Active</p>
          </div>
          <div className="w-8 h-8 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
            <Circle className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          </div>
        </div>
      </div>

      {/* High Priority */}
      <div className="card-glass rounded-2xl p-4 shadow-sm">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-2xl font-bold text-red-600 dark:text-red-400">{stats.highPriority}</p>
            <p className="text-xs text-muted-foreground mt-0.5 font-medium">Urgent</p>
          </div>
          <div className="w-8 h-8 rounded-xl bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
            <AlertTriangle className="w-4 h-4 text-red-600 dark:text-red-400" />
          </div>
        </div>
      </div>

      {/* Progress bar — full width */}
      {stats.total > 0 && (
        <div className="col-span-2 sm:col-span-4 card-glass rounded-2xl p-4 shadow-sm">
          <div className="flex items-center justify-between mb-2.5">
            <span className="text-sm font-semibold text-foreground">Overall Progress</span>
            <span className="text-sm font-bold text-primary">{pct}%</span>
          </div>
          <Progress
            value={pct}
            className="h-2.5 rounded-full bg-primary/10 [&>div]:bg-gradient-to-r [&>div]:from-primary [&>div]:to-violet-500 [&>div]:rounded-full"
          />
          <p className="text-xs text-muted-foreground mt-2">
            {stats.completed} of {stats.total} tasks completed
          </p>
        </div>
      )}
    </div>
  );
}
