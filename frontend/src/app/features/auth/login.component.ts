import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div class="max-w-md w-full bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
        <div class="text-center mb-6">
          <div class="w-11 h-11 rounded-xl bg-teal-700 text-white font-bold text-xl flex items-center justify-center mx-auto mb-3">W</div>
          <h1 class="text-xl font-bold text-slate-900">Staff & Analyst Portal</h1>
          <p class="text-xs text-slate-500 mt-1">Sign in with your authorized role credentials</p>
        </div>

        <form (ngSubmit)="onLogin()" class="space-y-4">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
            <input type="email" [(ngModel)]="email" name="email" required
              class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-teal-600">
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Password</label>
            <input type="password" [(ngModel)]="password" name="password" required
              class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-teal-600">
          </div>

          <div *ngIf="error" class="p-3 rounded-lg bg-red-50 text-red-700 text-xs">{{ error }}</div>

          <button type="submit" [disabled]="loading"
            class="w-full py-3 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-semibold text-sm transition">
            {{ loading ? 'Signing in...' : 'Sign In' }}
          </button>
        </form>

        <!-- Quick Demo Role Fillers -->
        <div class="mt-6 pt-5 border-t border-slate-100">
          <div class="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">Quick Demo Accounts (Pass: demo1234)</div>
          <div class="grid grid-cols-2 gap-2 text-xs">
            <button type="button" (click)="fillDemo('manager@wrwms.org')" class="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-left">
              <div class="font-semibold text-slate-800">Case Manager</div>
              <div class="text-[10px] text-slate-400">manager&#64;wrwms.org</div>
            </button>
            <button type="button" (click)="fillDemo('officer@wrwms.org')" class="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-left">
              <div class="font-semibold text-slate-800">Field Officer</div>
              <div class="text-[10px] text-slate-400">officer&#64;wrwms.org</div>
            </button>
            <button type="button" (click)="fillDemo('analyst@wrwms.org')" class="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-left">
              <div class="font-semibold text-slate-800">Research Analyst</div>
              <div class="text-[10px] text-slate-400">analyst&#64;wrwms.org</div>
            </button>
            <button type="button" (click)="fillDemo('admin@wrwms.org')" class="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-left">
              <div class="font-semibold text-slate-800">System Admin</div>
              <div class="text-[10px] text-slate-400">admin&#64;wrwms.org</div>
            </button>
          </div>
        </div>

        <div class="mt-5 text-center">
          <a routerLink="/" class="text-xs text-slate-500 hover:text-teal-700">&larr; Back to Public Portal</a>
        </div>
      </div>
    </div>
  `
})
export class LoginComponent {
  email = 'manager@wrwms.org';
  password = 'demo1234';
  loading = false;
  error = '';

  constructor(private api: ApiService, private router: Router) {}

  fillDemo(email: string) {
    this.email = email;
    this.password = 'demo1234';
  }

  onLogin() {
    this.loading = true;
    this.error = '';
    this.api.login(this.email, this.password).subscribe({
      next: (res) => {
        localStorage.setItem('wrwms_token', res.access_token);
        localStorage.setItem('wrwms_user', JSON.stringify(res.user));
        this.router.navigate(['/staff/dashboard']);
      },
      error: (err) => {
        this.error = err.error?.detail || 'Login failed';
        this.loading = false;
      }
    });
  }
}
