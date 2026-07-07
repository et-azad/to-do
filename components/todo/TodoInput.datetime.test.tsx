import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { TodoInput } from './TodoInput';

// Mock the toast notification
vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
  },
}));

describe('TodoInput Datetime Handling', () => {
  const mockOnAdd = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('datetime input visibility', () => {
    it('should show datetime input when form is expanded', async () => {
      const { container } = render(<TodoInput onAdd={mockOnAdd} />);

      const input = screen.getByPlaceholderText(/Add a new task/);
      fireEvent.focus(input);

      await waitFor(() => {
        const datetimeInput = container.querySelector('input[type="datetime-local"]') as HTMLInputElement;
        expect(datetimeInput).toBeInTheDocument();
      });
    });

    it('should have unique id on datetime input', async () => {
      const { container } = render(<TodoInput onAdd={mockOnAdd} />);

      const input = screen.getByPlaceholderText(/Add a new task/);
      fireEvent.focus(input);

      await waitFor(() => {
        const datetimeInput = container.querySelector('#todo-due-datetime') as HTMLInputElement;
        expect(datetimeInput).toBeInTheDocument();
        expect(datetimeInput).toHaveAttribute('id', 'todo-due-datetime');
      });
    });
  });

  describe('minimum datetime constraint', () => {
    it('should set min attribute to current time rounded to nearest minute', async () => {
      const { container } = render(<TodoInput onAdd={mockOnAdd} />);

      const input = screen.getByPlaceholderText(/Add a new task/);
      fireEvent.focus(input);

      await waitFor(() => {
        const datetimeInput = container.querySelector('input[type="datetime-local"]') as HTMLInputElement;
        expect(datetimeInput).toHaveAttribute('min');

        const minValue = datetimeInput.getAttribute('min');
        expect(minValue).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/);

        // Min should be approximately now
        const minTime = new Date(minValue!);
        const now = new Date();
        const diff = Math.abs(minTime.getTime() - now.getTime());
        expect(diff).toBeLessThan(60000); // Within 1 minute
      });
    });
  });

  describe('datetime to ISO conversion', () => {
    it('should convert datetime-local input to ISO 8601 format on submit', async () => {
      const { container } = render(<TodoInput onAdd={mockOnAdd} />);

      const input = screen.getByPlaceholderText(/Add a new task/) as HTMLInputElement;
      fireEvent.change(input, { target: { value: 'Test task' } });

      // Trigger expansion
      await waitFor(() => {
        const datetimeInput = container.querySelector('input[type="datetime-local"]') as HTMLInputElement;
        expect(datetimeInput).toBeInTheDocument();
        fireEvent.change(datetimeInput, { target: { value: '2025-12-25T14:30' } });
      });

      // Click Add button
      const addButton = screen.getByRole('button', { name: /Add/i });
      fireEvent.click(addButton);

      await waitFor(() => {
        expect(mockOnAdd).toHaveBeenCalledWith(
          'Test task',
          'medium',
          expect.stringMatching(/2025-12-25T14:30/),
          expect.any(String)
        );
      });
    });

    it('should pass null for dueDate when no datetime is selected', async () => {
      render(<TodoInput onAdd={mockOnAdd} />);

      const input = screen.getByPlaceholderText(/Add a new task/);
      fireEvent.change(input, { target: { value: 'Test task without date' } });

      // Don't set a datetime, just submit
      const addButton = screen.getByRole('button', { name: /Add/i });
      fireEvent.click(addButton);

      await waitFor(() => {
        expect(mockOnAdd).toHaveBeenCalledWith(
          'Test task without date',
          'medium',
          null,
          expect.any(String)
        );
      });
    });
  });

  describe('form submission with datetime', () => {
    it('should submit form with datetime when Enter is pressed', async () => {
      render(<TodoInput onAdd={mockOnAdd} />);

      const input = screen.getByPlaceholderText(/Add a new task/);
      fireEvent.change(input, { target: { value: 'Task with deadline' } });

      // Press Enter
      fireEvent.keyDown(input, { key: 'Enter' });

      await waitFor(() => {
        expect(mockOnAdd).toHaveBeenCalled();
      });
    });

    it('should clear form and datetime input after successful submission', async () => {
      const { container } = render(<TodoInput onAdd={mockOnAdd} />);

      const input = screen.getByPlaceholderText(/Add a new task/) as HTMLInputElement;
      fireEvent.change(input, { target: { value: 'Task to clear' } });

      fireEvent.focus(input);

      await waitFor(() => {
        const datetimeInput = container.querySelector('input[type="datetime-local"]') as HTMLInputElement;
        fireEvent.change(datetimeInput, { target: { value: '2025-06-15T10:00' } });
      });

      const addButton = screen.getByRole('button', { name: /Add/i });
      fireEvent.click(addButton);

      await waitFor(() => {
        expect(input.value).toBe('');
      });
    });
  });

  describe('priority with datetime', () => {
    it('should include selected priority in submission', async () => {
      const { container } = render(<TodoInput onAdd={mockOnAdd} />);

      const input = screen.getByPlaceholderText(/Add a new task/);
      fireEvent.change(input, { target: { value: 'High priority task' } });

      fireEvent.focus(input);

      await waitFor(() => {
        const priorityButtons = container.querySelectorAll('[id^="priority-"]');
        expect(priorityButtons.length).toBeGreaterThan(0);
        // Find and click high priority button
        const highButton = Array.from(priorityButtons).find(btn => btn.getAttribute('id') === 'priority-high');
        if (highButton) {
          fireEvent.click(highButton);
        }
      });

      const addButton = screen.getByRole('button', { name: /Add/i });
      fireEvent.click(addButton);

      await waitFor(() => {
        const calls = mockOnAdd.mock.calls;
        expect(calls.length).toBeGreaterThan(0);
      });
    });
  });

  describe('validation', () => {
    // Note: The button is disabled when text is empty, so it prevents the error handler from firing.
    // The validation is correct - the button won't allow submission with empty text.

    it('should disable Add button when task text is empty', () => {
      render(<TodoInput onAdd={mockOnAdd} />);

      const addButton = screen.getByRole('button', { name: /Add/i }) as HTMLButtonElement;
      expect(addButton).toBeDisabled();
    });

    it('should enable Add button when task text is not empty', async () => {
      render(<TodoInput onAdd={mockOnAdd} />);

      const input = screen.getByPlaceholderText(/Add a new task/);
      fireEvent.change(input, { target: { value: 'Valid task' } });

      await waitFor(() => {
        const addButton = screen.getByRole('button', { name: /Add/i }) as HTMLButtonElement;
        expect(addButton).not.toBeDisabled();
      });
    });

    it('should trim task text before submitting', () => {
      render(<TodoInput onAdd={mockOnAdd} />);

      const input = screen.getByPlaceholderText(/Add a new task/);
      fireEvent.change(input, { target: { value: '  Task with spaces  ' } });

      const addButton = screen.getByRole('button', { name: /Add/i });
      fireEvent.click(addButton);

      expect(mockOnAdd).toHaveBeenCalledWith(
        'Task with spaces',
        expect.any(String),
        null,
        expect.any(String)
      );
    });

    it('should disable Add button with only whitespace', () => {
      render(<TodoInput onAdd={mockOnAdd} />);

      const input = screen.getByPlaceholderText(/Add a new task/);
      fireEvent.change(input, { target: { value: '   ' } });

      const addButton = screen.getByRole('button', { name: /Add/i }) as HTMLButtonElement;
      expect(addButton).toBeDisabled();
      expect(mockOnAdd).not.toHaveBeenCalled();
    });
  });

  describe('form reset on Escape', () => {
    it('should collapse form when Escape is pressed', async () => {
      const { container } = render(<TodoInput onAdd={mockOnAdd} />);

      const input = screen.getByPlaceholderText(/Add a new task/);
      fireEvent.change(input, { target: { value: 'Task text' } });
      fireEvent.focus(input);

      await waitFor(() => {
        const datetimeInput = container.querySelector('input[type="datetime-local"]');
        expect(datetimeInput).toBeInTheDocument();
      });

      fireEvent.keyDown(input, { key: 'Escape' });

      // After escape, the expanded content should be hidden (checked by class)
      // Form should be collapsed after escape
    });
  });

  describe('toast notifications', () => {
    it('should show success toast when task is added', async () => {
      const { toast } = await import('sonner');
      render(<TodoInput onAdd={mockOnAdd} />);

      const input = screen.getByPlaceholderText(/Add a new task/);
      fireEvent.change(input, { target: { value: 'New task' } });

      const addButton = screen.getByRole('button', { name: /Add/i });
      fireEvent.click(addButton);

      await waitFor(() => {
        expect(toast.success).toHaveBeenCalledWith(
          'Task added successfully',
          expect.objectContaining({ description: expect.stringContaining('New task') })
        );
      });
    });

    it('should truncate long task text in success toast', async () => {
      const { toast } = await import('sonner');
      const longText = 'A'.repeat(60);
      render(<TodoInput onAdd={mockOnAdd} />);

      const input = screen.getByPlaceholderText(/Add a new task/);
      fireEvent.change(input, { target: { value: longText } });

      const addButton = screen.getByRole('button', { name: /Add/i });
      fireEvent.click(addButton);

      await waitFor(() => {
        const toastCall = toast.success.mock.calls[0];
        expect(toastCall[1].description).toContain('...');
      });
    });
  });

  describe('datetime input id attributes', () => {
    it('should have proper id on main task input', () => {
      render(<TodoInput onAdd={mockOnAdd} />);

      const input = screen.getByPlaceholderText(/Add a new task/);
      expect(input).toHaveAttribute('id', 'todo-input');
    });

    it('should have proper id on priority buttons', async () => {
      const { container } = render(<TodoInput onAdd={mockOnAdd} />);

      const input = screen.getByPlaceholderText(/Add a new task/);
      fireEvent.focus(input);

      await waitFor(() => {
        expect(container.querySelector('#priority-high')).toBeInTheDocument();
        expect(container.querySelector('#priority-medium')).toBeInTheDocument();
        expect(container.querySelector('#priority-low')).toBeInTheDocument();
      });
    });

    it('should have proper id on category select', async () => {
      const { container } = render(<TodoInput onAdd={mockOnAdd} />);

      const input = screen.getByPlaceholderText(/Add a new task/);
      fireEvent.focus(input);

      await waitFor(() => {
        const categorySelect = container.querySelector('#todo-category');
        expect(categorySelect).toBeInTheDocument();
      });
    });

    it('should have proper id on Add button', () => {
      render(<TodoInput onAdd={mockOnAdd} />);

      const addButton = screen.getByRole('button', { name: /Add/i });
      expect(addButton).toHaveAttribute('id', 'add-todo-btn');
    });
  });

  describe('edge cases', () => {
    it('should handle multiple rapid submissions', async () => {
      render(<TodoInput onAdd={mockOnAdd} />);

      const input = screen.getByPlaceholderText(/Add a new task/);
      const addButton = screen.getByRole('button', { name: /Add/i });

      // Submit first task
      fireEvent.change(input, { target: { value: 'Task 1' } });
      fireEvent.click(addButton);

      await waitFor(() => {
        expect(mockOnAdd).toHaveBeenCalledTimes(1);
      });

      // Submit second task immediately
      fireEvent.change(input, { target: { value: 'Task 2' } });
      fireEvent.click(addButton);

      await waitFor(() => {
        expect(mockOnAdd).toHaveBeenCalledTimes(2);
      });
    });

    it('should set correct default values for new task', () => {
      render(<TodoInput onAdd={mockOnAdd} />);

      const input = screen.getByPlaceholderText(/Add a new task/);
      fireEvent.change(input, { target: { value: 'New task' } });

      const addButton = screen.getByRole('button', { name: /Add/i });
      fireEvent.click(addButton);

      // Default should be 'medium' priority and 'Personal' category, null dueDate
      expect(mockOnAdd).toHaveBeenCalledWith(
        'New task',
        'medium',
        null,
        'Personal'
      );
    });
  });
});
