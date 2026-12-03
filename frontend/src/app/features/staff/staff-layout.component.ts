import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { UserInfo } from '../../core/models/wrwms.models';

@Component({
  selector: 'app-staff-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="min-h-screen flex bg-slate-50">
      <!-- Sidebar -->
      <aside class="w-64 bg-slate-900 text-slate-200 flex flex-col shrink-0">
        <div class="p-5 border-b border-slate-800 flex items-center gap-3">
          <div class="w-8 h-8 rounded-lg bg-teal-600 text-white font-bold flex items-center justify-center">W</div>
          <div>
            <div class="font-bold text-white text-sm">WRWMS Console</div>
            <div class="text-[11px] text-slate-400">Monitoring & Cases</div>
          </div>
        </div>

        <nav class="flex-1 p-4 space-y-1 text-sm">
          <a routerLink="/staff/dashboard" routerLinkActive="bg-teal-700 text-white"
            class="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-slate-300 hover:bg-slate-800 transition">
            <span>Analytics Dashboard</span>
          </a>

          <a *ngIf="user?.role !== 'Research Analyst'" routerLink="/staff/cases" routerLinkActive="bg-teal-700 text-white"
            class="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-slate-300 hover:bg-slate-800 transition">
            <span>Case Management</span>
          </a>
        </nav>

        <div class="p-4 border-t border-slate-800 text-xs">
          <div class="font-semibold text-white">{{ user?.name }}</div>
          <div class="text-teal-400 text-[11px] mb-3">{{ user?.role }}</div>
          <button (click)="logout()" class="w-full py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium">
            Sign Out
          </button>
        </div>
      </aside>

      <!-- Main Workspace -->
      <div class="flex-1 flex flex-col min-w-0">
        <header class="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between">
          <span class="px-2.5 py-1 rounded-md bg-amber-50 border border-amber-200 text-amber-800 text-xs font-medium">
            Synthetic Demo Dataset Active
          </span>
          <a routerLink="/" class="text-xs text-slate-500 hover:text-teal-700">Public Worker Portal &nearr;</a>
        </header>

        <main class="flex-1 p-6 overflow-y-auto">
          <router-outlet></router-outlet>
        </main>
      </div>
    </div>
  `
})
export class StaffLayoutComponent implements OnInit {
  user: UserInfo | null = null;

  constructor(private api: ApiService, private router: Router) {}

  ngOnInit() {
    this.user = this.api.getCurrentUser();
    if (!this.user) {
      this.router.navigate(['/login']);
    }
  }

  logout() {
    this.api.logout();
    this.router.navigate(['/login']);
  }
}
