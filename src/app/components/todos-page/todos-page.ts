import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth';
import { AddTodoComponent } from '../add-todo/add-todo';
import { TodoListComponent } from '../todo-list/todo-list';

@Component({
  selector: 'app-todos-page',
  standalone: true,
  imports: [CommonModule, AddTodoComponent, TodoListComponent],
  templateUrl: './todos-page.html',
  styleUrl: './todos-page.css'
})
export class TodosPageComponent implements OnInit {
  userEmail = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.authService.user$.subscribe(user => {
      if (!user) {
        this.router.navigate(['/login']);
      } else {
        this.userEmail = user.email || '';
      }
    });
  }

  async onLogout(): Promise<void> {
    if (confirm('Are you sure you want to logout?')) {
      await this.authService.signOut();
      this.router.navigate(['/login']);
    }
  }
}