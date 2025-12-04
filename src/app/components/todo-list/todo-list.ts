import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TodoService } from '../../services/todo';
import { Todo } from '../../models/todo.model';
import { TodoItemComponent } from '../todo-item/todo-item';
import { FilterBarComponent } from '../filter-bar/filter-bar';

@Component({
  selector: 'app-todo-list',
  standalone: true,
imports: [CommonModule, TodoItemComponent, FilterBarComponent],
  templateUrl: './todo-list.html',
  styleUrl: './todo-list.css'
})
export class TodoListComponent implements OnInit {
  todos: Todo[] = [];
  filteredTodos: Todo[] = [];
  currentFilter = 'all';
  searchTerm = '';
  currentSort = 'date';

  constructor(private todoService: TodoService) {}

  ngOnInit(): void {
    this.todoService.todos$.subscribe(todos => {
      this.todos = todos;
      this.applyFiltersAndSort();
    });
  }

  onToggleComplete(id: string): void {
    this.todoService.toggleComplete(id);
  }

  onDeleteTodo(id: string): void {
    this.todoService.deleteTodo(id);
  }

  onUpdateTodo(event: { id: string; updates: Partial<Todo> }): void {
    this.todoService.updateTodo(event.id, event.updates);
  }

  onFilterChange(filter: string): void {
    this.currentFilter = filter;
    this.applyFiltersAndSort();
  }

  onSearchChange(search: string): void {
    this.searchTerm = search;
    this.applyFiltersAndSort();
  }

  onSortChange(sort: string): void {
    this.currentSort = sort;
    this.applyFiltersAndSort();
  }

  applyFiltersAndSort(): void {
    let result = [...this.todos];

    // Apply status filter
    if (this.currentFilter === 'active') {
      result = result.filter(t => !t.completed);
    } else if (this.currentFilter === 'completed') {
      result = result.filter(t => t.completed);
    }

    // Apply search
    if (this.searchTerm) {
      const search = this.searchTerm.toLowerCase();
      result = result.filter(t => 
        t.title.toLowerCase().includes(search) ||
        t.description.toLowerCase().includes(search) ||
        t.category.toLowerCase().includes(search)
      );
    }

    // Apply sort
    result.sort((a, b) => {
      if (this.currentSort === 'date') {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      } else if (this.currentSort === 'dueDate') {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      } else if (this.currentSort === 'priority') {
        const priorityOrder = { high: 3, medium: 2, low: 1 };
        return priorityOrder[b.priority] - priorityOrder[a.priority];
      } else if (this.currentSort === 'title') {
        return a.title.localeCompare(b.title);
      }
      return 0;
    });

    this.filteredTodos = result;
  }

  getStats(): { total: number; completed: number; active: number } {
    return {
      total: this.todos.length,
      completed: this.todos.filter(t => t.completed).length,
      active: this.todos.filter(t => !t.completed).length
    };
  }
}