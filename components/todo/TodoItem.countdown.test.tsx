import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { TodoItem } from './TodoItem';
import type { Todo } from './TodoApp';

// Mock the toast notification
vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
  },
}));

describe('TodoItem Countdown Display', () => {
  const mockOnToggle = vi.fn();
  const mockOnDelete = vi.fn();
  const mockOnEdit = vi.fn();

  const createTodo = (overrides?: Partial<Todo>): Todo => ({
    id: '1',
    text: 'Test task with deadline',
    completed: false,
    priority: 'high',
    dueDate: null,
    createdAt: new Date().toISOString(),
    category: 'Work',
    ...overrides,
  });

  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  describe('countdown display', () => {
    it('should render countdown timer when task has future deadline', () => {
      const futureDate = new Date(Date.now() + 2 * 3600000 + 30 * 60000).toISOString();
      const todo = createTodo({ dueDate: futureDate });

      const { container } = render(
        <TodoItem todo={todo} onToggle={mockOnToggle} onDelete={mockOnDelete} onEdit={mockOnEdit} />
      );

      // Check for countdown element (timer icon and time)
      const countdownElement = container.querySelector(`[id="countdown-${todo.id}"]`);
      expect(countdownElement).toBeInTheDocument();
      expect(countdownElement?.textContent).toContain('⏱️');
    });

    it('should not render countdown when task is completed', () => {
      const futureDate = new Date(Date.now() + 1 * 3600000).toISOString();
      const todo = createTodo({ dueDate: futureDate, completed: true });

      const { container } = render(
        <TodoItem todo={todo} onToggle={mockOnToggle} onDelete={mockOnDelete} onEdit={mockOnEdit} />
      );

      const countdownElement = container.querySelector(`[id="countdown-${todo.id}"]`);
      expect(countdownElement).not.toBeInTheDocument();
    });

    it('should not render countdown when task has no deadline', () => {
      const todo = createTodo({ dueDate: null });

      const { container } = render(
        <TodoItem todo={todo} onToggle={mockOnToggle} onDelete={mockOnDelete} onEdit={mockOnEdit} />
      );

      const countdownElement = container.querySelector('[id^="countdown-"]');
      expect(countdownElement).not.toBeInTheDocument();
    });

    it('should display formatted countdown with days, hours, minutes', () => {
      // 1 day, 2 hours, 30 minutes
      const futureDate = new Date(Date.now() + 86400000 + 7200000 + 1800000).toISOString();
      const todo = createTodo({ dueDate: futureDate });

      const { container } = render(
        <TodoItem todo={todo} onToggle={mockOnToggle} onDelete={mockOnDelete} onEdit={mockOnEdit} />
      );

      const countdownElement = container.querySelector(`[id="countdown-${todo.id}"]`);
      const text = countdownElement?.textContent || '';
      expect(text).toMatch(/1d/);
      expect(text).toMatch(/2h/);
      expect(text).toMatch(/30m/);
    });

    it('should only show non-zero units in countdown', () => {
      // 2 hours, 30 minutes, 0 seconds
      const futureDate = new Date(Date.now() + 7200000 + 1800000).toISOString();
      const todo = createTodo({ dueDate: futureDate });

      const { container } = render(
        <TodoItem todo={todo} onToggle={mockOnToggle} onDelete={mockOnDelete} onEdit={mockOnEdit} />
      );

      const countdownElement = container.querySelector(`[id="countdown-${todo.id}"]`);
      const text = countdownElement?.textContent || '';
      expect(text).toMatch(/2h/);
      expect(text).toMatch(/30m/);
      // Should not have "0d" or extra "0" entries
      expect(text).not.toContain('0d');
    });
  });

  describe('countdown color urgency', () => {
    it('should apply red color class when <= 10 minutes remaining', () => {
      const futureDate = new Date(Date.now() + 5 * 60000).toISOString();
      const todo = createTodo({ dueDate: futureDate });

      const { container } = render(
        <TodoItem todo={todo} onToggle={mockOnToggle} onDelete={mockOnDelete} onEdit={mockOnEdit} />
      );

      const countdownElement = container.querySelector(`[id="countdown-${todo.id}"]`);
      expect(countdownElement).toHaveClass('text-red-600');
    });

    it('should apply amber color class when > 10 min and <= 1 hour', () => {
      const futureDate = new Date(Date.now() + 30 * 60000).toISOString();
      const todo = createTodo({ dueDate: futureDate });

      const { container } = render(
        <TodoItem todo={todo} onToggle={mockOnToggle} onDelete={mockOnDelete} onEdit={mockOnEdit} />
      );

      const countdownElement = container.querySelector(`[id="countdown-${todo.id}"]`);
      expect(countdownElement).toHaveClass('text-amber-600');
    });

    it('should apply green color class when > 1 hour remaining', () => {
      const futureDate = new Date(Date.now() + 3 * 3600000).toISOString();
      const todo = createTodo({ dueDate: futureDate });

      const { container } = render(
        <TodoItem todo={todo} onToggle={mockOnToggle} onDelete={mockOnDelete} onEdit={mockOnEdit} />
      );

      const countdownElement = container.querySelector(`[id="countdown-${todo.id}"]`);
      expect(countdownElement).toHaveClass('text-emerald-600');
    });
  });

  describe('auto-completion on expiry', () => {
    it('should not auto-complete if already completed', () => {
      const pastDate = new Date(Date.now() - 1000).toISOString();
      const todo = createTodo({ dueDate: pastDate, completed: true });

      render(<TodoItem todo={todo} onToggle={mockOnToggle} onDelete={mockOnDelete} onEdit={mockOnEdit} />);

      expect(mockOnToggle).not.toHaveBeenCalled();
    });
  });

  describe('date display', () => {
    it('should show static date when task is completed', () => {
      const futureDate = new Date(Date.now() + 1 * 3600000).toISOString();
      const todo = createTodo({ dueDate: futureDate, completed: true });

      const { container } = render(
        <TodoItem todo={todo} onToggle={mockOnToggle} onDelete={mockOnDelete} onEdit={mockOnEdit} />
      );

      // Should have calendar icon and date text when completed
      expect(container.querySelector('[class*="Calendar"]')).toBeInTheDocument();
    });
  });

  describe('edit dialog', () => {
    it('should have unique id on edit button', () => {
      const futureDate = new Date(Date.now() + 1 * 3600000).toISOString();
      const todo = createTodo({ dueDate: futureDate });

      const { container } = render(
        <TodoItem todo={todo} onToggle={mockOnToggle} onDelete={mockOnDelete} onEdit={mockOnEdit} />
      );

      // Edit button should have proper id
      const editButton = container.querySelector(`[id="edit-todo-${todo.id}"]`);
      expect(editButton).toBeInTheDocument();
    });
  });

  describe('task completion', () => {
    it('should toggle task completion on checkbox click', () => {
      const todo = createTodo({ completed: false });

      render(<TodoItem todo={todo} onToggle={mockOnToggle} onDelete={mockOnDelete} onEdit={mockOnEdit} />);

      const checkbox = screen.getByRole('checkbox');
      fireEvent.click(checkbox);

      expect(mockOnToggle).toHaveBeenCalledWith(todo.id);
    });

    it('should show completion success toast', async () => {
      const { toast } = await import('sonner');
      const todo = createTodo({ completed: false });

      render(<TodoItem todo={todo} onToggle={mockOnToggle} onDelete={mockOnDelete} onEdit={mockOnEdit} />);

      const checkbox = screen.getByRole('checkbox');
      fireEvent.click(checkbox);

      expect(toast.success).toHaveBeenCalledWith(
        'Great job!',
        expect.objectContaining({ description: 'Task marked as complete' })
      );
    });
  });

  describe('task deletion', () => {
    it('should call onDelete when delete button is clicked', () => {
      const todo = createTodo();

      const { container } = render(
        <TodoItem todo={todo} onToggle={mockOnToggle} onDelete={mockOnDelete} onEdit={mockOnEdit} />
      );

      const deleteButton = container.querySelector(`[id="delete-todo-${todo.id}"]`);
      fireEvent.click(deleteButton!);

      expect(mockOnDelete).toHaveBeenCalledWith(todo.id);
    });

    it('should show delete success toast', async () => {
      const { toast } = await import('sonner');
      const todo = createTodo();

      const { container } = render(
        <TodoItem todo={todo} onToggle={mockOnToggle} onDelete={mockOnDelete} onEdit={mockOnEdit} />
      );

      const deleteButton = container.querySelector(`[id="delete-todo-${todo.id}"]`);
      fireEvent.click(deleteButton!);

      expect(toast.success).toHaveBeenCalledWith(
        'Task deleted',
        expect.objectContaining({ description: 'Task removed from your list' })
      );
    });
  });

  describe('priority display', () => {
    it('should display correct priority badge with color', () => {
      const todoHighPriority = createTodo({ priority: 'high' });

      render(
        <TodoItem
          todo={todoHighPriority}
          onToggle={mockOnToggle}
          onDelete={mockOnDelete}
          onEdit={mockOnEdit}
        />
      );

      const priorityBadge = screen.getByText('High');
      expect(priorityBadge.closest('span')).toHaveClass('text-red-700');
    });

    it('should display category badge', () => {
      const todo = createTodo({ category: 'Learning' });

      render(<TodoItem todo={todo} onToggle={mockOnToggle} onDelete={mockOnDelete} onEdit={mockOnEdit} />);

      expect(screen.getByText('Learning')).toBeInTheDocument();
    });
  });

  describe('accessibility', () => {
    it('should have unique id on countdown element', () => {
      const futureDate = new Date(Date.now() + 1 * 3600000).toISOString();
      const todo = createTodo({ dueDate: futureDate });

      const { container } = render(
        <TodoItem todo={todo} onToggle={mockOnToggle} onDelete={mockOnDelete} onEdit={mockOnEdit} />
      );

      const countdown = container.querySelector(`[id="countdown-${todo.id}"]`);
      expect(countdown).toHaveAttribute('id', `countdown-${todo.id}`);
    });

    it('should have unique id on checkbox', () => {
      const todo = createTodo();

      const { container } = render(
        <TodoItem todo={todo} onToggle={mockOnToggle} onDelete={mockOnDelete} onEdit={mockOnEdit} />
      );

      const checkbox = container.querySelector(`[id="todo-check-${todo.id}"]`);
      expect(checkbox).toBeInTheDocument();
    });

    it('should have unique id on edit button', () => {
      const todo = createTodo();

      const { container } = render(
        <TodoItem todo={todo} onToggle={mockOnToggle} onDelete={mockOnDelete} onEdit={mockOnEdit} />
      );

      const editButton = container.querySelector(`[id="edit-todo-${todo.id}"]`);
      expect(editButton).toBeInTheDocument();
    });
  });
});
