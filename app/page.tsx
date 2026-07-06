import { TodoApp } from "@/components/todo/TodoApp";
import { DarkModeToggle } from "@/components/todo/DarkModeToggle";

export default function Home() {
  return (
    <>
      <TodoApp />
      <DarkModeToggle />
    </>
  );
}
