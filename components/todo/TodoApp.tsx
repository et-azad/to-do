"use client";

import { useState, useEffect } from "react";
import { TodoInput } from "./TodoInput";
import { TodoFilters } from "./TodoFilters";
import { TodoList } from "./TodoList";
import { TodoStats } from "./TodoStats";

export type Priority = "high" | "medium" | "low";
export type FilterType = "all" | "active" | "completed";

export interface Todo {
  id: string;
  text: string;
  completed: boolean;
  priority: Priority;
  dueDate: string | null;
  createdAt: string;
  category: string;
}

const STORAGE_KEY = "taskflow-todos";

export function TodoApp() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [filter, setFilter] = useState<FilterType>("all");
  const [priorityFilter, setPriorityFilter] = useState<Priority | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setTodos(JSON.parse(stored));
      } catch {
        setTodos([]);
      }
    } else {
      // Seed with sample tasks
      const samples: Todo[] = [
        {
          id: "1",
          text: "Review project proposal and provide feedback",
          completed: false,
          priority: "high",
          dueDate: new Date(Date.now() + 86400000).toISOString().split("T")[0],
          createdAt: new Date().toISOString(),
          category: "Work",
        },
        {
          id: "2",
          text: "Schedule team sync for Q3 planning",
          completed: false,
          priority: "medium",
          dueDate: new Date(Date.now() + 3 * 86400000).toISOString().split("T")[0],
          createdAt: new Date().toISOString(),
          category: "Work",
        },
        {
          id: "3",
          text: "Buy groceries for the week",
          completed: true,
          priority: "low",
          dueDate: null,
          createdAt: new Date().toISOString(),
          category: "Personal",
        },
        {
          id: "4",
          text: "Read chapter 5 of Clean Code",
          completed: false,
          priority: "low",
          dueDate: null,
          createdAt: new Date().toISOString(),
          category: "Learning",
        },
      ];
      setTodos(samples);
    }
  }, []);

  useEffect(() => {
    if (mounted) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
    }
  }, [todos, mounted]);

  const addTodo = (text: string, priority: Priority, dueDate: string | null, category: string) => {
    const newTodo: Todo = {
      id: crypto.randomUUID(),
      text,
      completed: false,
      priority,
      dueDate,
      createdAt: new Date().toISOString(),
      category,
    };
    setTodos((prev) => [newTodo, ...prev]);
  };

  const toggleTodo = (id: string) => {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const deleteTodo = (id: string) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  };

  const editTodo = (id: string, updates: Partial<Todo>) => {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...updates } : t))
    );
  };

  const clearCompleted = () => {
    setTodos((prev) => prev.filter((t) => !t.completed));
  };

  const filteredTodos = todos.filter((t) => {
    const matchesFilter =
      filter === "all" ||
      (filter === "active" && !t.completed) ||
      (filter === "completed" && t.completed);
    const matchesPriority =
      priorityFilter === "all" || t.priority === priorityFilter;
    const matchesSearch =
      searchQuery === "" ||
      t.text.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesPriority && matchesSearch;
  });

  const stats = {
    total: todos.length,
    completed: todos.filter((t) => t.completed).length,
    active: todos.filter((t) => !t.completed).length,
    highPriority: todos.filter((t) => t.priority === "high" && !t.completed).length,
  };

  if (!mounted) return null;

  return (
    <div className="min-h-screen gradient-bg">
      <div className="max-w-3xl mx-auto px-4 py-10">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="inline-flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/30">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-4 h-4 text-primary-foreground"
              >
                <path d="M9 11l3 3L22 4" />
                <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />
              </svg>
            </div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-violet-500 bg-clip-text text-transparent">
              TaskFlow
            </h1>
          </div>
          <p className="text-muted-foreground text-sm">
            Stay organised, stay productive
          </p>
        </div>

        {/* Stats */}
        <TodoStats stats={stats} />

        {/* Input */}
        <TodoInput onAdd={addTodo} />

        {/* Filters */}
        <TodoFilters
          filter={filter}
          setFilter={setFilter}
          priorityFilter={priorityFilter}
          setPriorityFilter={setPriorityFilter}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          completedCount={stats.completed}
          onClearCompleted={clearCompleted}
        />

        {/* List */}
        <TodoList
          todos={filteredTodos}
          onToggle={toggleTodo}
          onDelete={deleteTodo}
          onEdit={editTodo}
        />

        {/* Empty state */}
        {filteredTodos.length === 0 && (
          <div className="text-center py-16 text-muted-foreground">
            <div className="w-16 h-16 rounded-2xl bg-muted/60 flex items-center justify-center mx-auto mb-4">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-8 h-8 text-muted-foreground/50"
              >
                <rect x="3" y="3" width="18" height="18" rx="3" />
                <path d="M9 12h6M9 8h6M9 16h4" />
              </svg>
            </div>
            <p className="font-medium">No tasks found</p>
            <p className="text-sm mt-1 opacity-70">
              {filter === "completed"
                ? "You haven't completed any tasks yet"
                : filter === "active"
                ? "All tasks are completed — great work!"
                : "Add a task above to get started"}
            </p>
          </div>
        )}

        <p className="text-center text-xs text-muted-foreground/50 mt-10">
          {stats.total} task{stats.total !== 1 ? "s" : ""} total · {stats.completed} completed
        </p>
      </div>
    </div>
  );
}
