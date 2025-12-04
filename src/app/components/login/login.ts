import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class LoginComponent {
  email = '';
  password = '';
  errorMessage = '';
  loading = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  async onLogin(): Promise<void> {
    if (!this.email || !this.password) {
      this.errorMessage = 'Please fill in all fields';
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.cdr.detectChanges();

    try {
      await this.authService.signIn(this.email, this.password);
      this.router.navigate(['/todos']);
    } catch (error: any) {
      this.errorMessage = this.getErrorMessage(error.message || error.code || 'Login failed');
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  goToSignup(): void {
    this.router.navigate(['/signup']);
  }

  private getErrorMessage(error: string): string {
    if (error.includes('user-not-found')) return 'No account found with this email';
    if (error.includes('wrong-password')) return 'Incorrect password';
    if (error.includes('invalid-email')) return 'Invalid email address';
    if (error.includes('invalid-credential')) return 'Invalid email or password';
    return 'Login failed. Please try again.';
  }
}