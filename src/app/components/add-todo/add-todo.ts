import { Component, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { TodoService } from '../../services/todo';

@Component({
  selector: 'app-add-todo',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './add-todo.html',
  styleUrl: './add-todo.css'
})
export class AddTodoComponent {
  title = '';
  description = '';
  priority: 'low' | 'medium' | 'high' = 'medium';
  category = '';
  dueDate: string = '';
  loading = false;

  constructor(
    private todoService: TodoService,
    private cdr: ChangeDetectorRef
  ) {}

  async addTodo(): Promise<void> {
    if (!this.title.trim()) {
      return;
    }

    this.loading = true;
    this.cdr.detectChanges();

    try {
      await this.todoService.addTodo({
        title: this.title,
        description: this.description,
        completed: false,
        priority: this.priority,
        category: this.category || 'General',
        dueDate: this.dueDate ? new Date(this.dueDate) : null
      });
      this.resetForm();
    } catch (error) {
      console.error('Error adding todo:', error);
      alert('Failed to add task. Please try again.');
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  resetForm(): void {
    this.title = '';
    this.description = '';
    this.priority = 'medium';
    this.category = '';
    this.dueDate = '';
  }
}