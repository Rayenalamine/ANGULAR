import { Injectable } from '@angular/core';
import { Firestore, collection, collectionData, addDoc, updateDoc, deleteDoc, doc, query, where } from '@angular/fire/firestore';
import { BehaviorSubject, Observable } from 'rxjs';
import { Todo } from '../models/todo.model';
import { AuthService } from './auth';

@Injectable({
  providedIn: 'root'
})
export class TodoService {
  private todosSubject = new BehaviorSubject<Todo[]>([]);
  public todos$: Observable<Todo[]> = this.todosSubject.asObservable();

  constructor(
    private firestore: Firestore,
    private authService: AuthService
  ) {
    this.authService.user$.subscribe(user => {
      if (user) {
        this.loadUserTodos(user.uid);
      } else {
        this.todosSubject.next([]);
      }
    });
  }

  private loadUserTodos(userId: string): void {
    console.log('Loading todos for user:', userId);
    const todosRef = collection(this.firestore, 'todos');
    const q = query(todosRef, where('userId', '==', userId));
    
    collectionData(q, { idField: 'id' }).subscribe({
      next: (todos: any[]) => {
        console.log('Raw todos from Firebase:', todos);
        const mappedTodos = todos.map(todo => ({
          id: todo.id,
          title: todo.title,
          description: todo.description,
          completed: todo.completed,
          priority: todo.priority,
          category: todo.category,
          userId: todo.userId,
          createdAt: todo.createdAt?.toDate ? todo.createdAt.toDate() : new Date(),
          dueDate: todo.dueDate?.toDate ? todo.dueDate.toDate() : null
        }));
        console.log('Mapped todos:', mappedTodos);
        this.todosSubject.next(mappedTodos as Todo[]);
      },
      error: (error) => {
        console.error('Error loading todos:', error);
      }
    });
  }

  async addTodo(todo: Omit<Todo, 'id' | 'createdAt'>): Promise<void> {
    const user = this.authService.getCurrentUser();
    if (!user) throw new Error('User not authenticated');

    const todosRef = collection(this.firestore, 'todos');
    const newTodo = {
      title: todo.title,
      description: todo.description,
      completed: todo.completed,
      priority: todo.priority,
      category: todo.category,
      userId: user.uid,
      createdAt: new Date(),
      dueDate: todo.dueDate ? new Date(todo.dueDate) : null
    };

    await addDoc(todosRef, newTodo);
  }

  async updateTodo(id: string, updates: Partial<Todo>): Promise<void> {
    const todoDoc = doc(this.firestore, 'todos', id);
    await updateDoc(todoDoc, updates as any);
  }

  async deleteTodo(id: string): Promise<void> {
    const todoDoc = doc(this.firestore, 'todos', id);
    await deleteDoc(todoDoc);
  }

  async toggleComplete(id: string): Promise<void> {
    const todos = this.todosSubject.value;
    const todo = todos.find(t => t.id === id);
    if (todo) {
      await this.updateTodo(id, { completed: !todo.completed });
    }
  }

  getTodos(): Todo[] {
    return this.todosSubject.value;
  }
}