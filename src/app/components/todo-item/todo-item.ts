import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Todo } from '../../models/todo.model';

@Component({
  selector: 'app-todo-item',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './todo-item.html',
  styleUrl: './todo-item.css'
})
export class TodoItemComponent {
  @Input() todo!: Todo;
  @Output() toggleComplete = new EventEmitter<string>();
  @Output() deleteTodo = new EventEmitter<string>();
  @Output() updateTodo = new EventEmitter<{ id: string; updates: Partial<Todo> }>();

  isEditing = false;
  editTitle = '';
  editDescription = '';

  onToggle(): void {
    this.toggleComplete.emit(this.todo.id);
  }

  onDelete(): void {
    if (confirm('Are you sure you want to delete this task?')) {
      this.deleteTodo.emit(this.todo.id);
    }
  }

  startEdit(): void {
    this.isEditing = true;
    this.editTitle = this.todo.title;
    this.editDescription = this.todo.description;
  }

  saveEdit(): void {
    if (this.editTitle.trim()) {
      this.updateTodo.emit({
        id: this.todo.id,
        updates: {
          title: this.editTitle,
          description: this.editDescription
        }
      });
      this.isEditing = false;
    }
  }

  cancelEdit(): void {
    this.isEditing = false;
  }

  getPriorityClass(): string {
    return `priority-${this.todo.priority}`;
  }

  formatDate(date: Date | null): string {
    if (!date) return '';
    const d = new Date(date);
    return d.toLocaleDateString();
  }

  isOverdue(): boolean {
    if (!this.todo.dueDate) return false;
    return new Date(this.todo.dueDate) < new Date() && !this.todo.completed;
  }
}