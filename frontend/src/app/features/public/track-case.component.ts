import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';

@Component({
  selector: 'app-track-case',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="min-h-screen bg-slate-50 py-10 px-4">
      <div class="max-w-xl mx-auto">
        <a routerLink="/" class="text-sm font-medium text-teal-700 hover:underline">&larr; Back to Home</a>

        <div class="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-sm mt-4">
          <h1 class="text-2xl font-bold text-slate-900">Track Case Status</h1>
          <p class="text-sm text-slate-500 mt-1 mb-6">Enter the Case Code provided when you submitted your concern.</p>

          <form (ngSubmit)="searchCase()" class="flex gap-2">
            <input type="text" [(ngModel)]="caseCode" name="caseCode" placeholder="e.g., CASE-2026-5001" required
              class="flex-1 px-4 py-3 rounded-xl border border-slate-300 font-mono text-sm uppercase focus:outline-none focus:border-teal-600">
            <button type="submit" [disabled]="loading"
              class="px-6 py-3 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-semibold text-sm">
              {{ loading ? 'Checking...' : 'Track' }}
            </button>
          </form>

          <div *ngIf="error" class="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
            {{ error }}
          </div>

          <div *ngIf="caseData" class="mt-8 border-t border-slate-200 pt-6 space-y-5">
            <div class="flex items-center justify-between">
              <div>
                <div class="text-xs text-slate-400">Case Reference</div>
                <div class="font-mono font-bold text-lg text-slate-900">{{ caseData.case_code }}</div>
              </div>
              <span class="px-3.5 py-1.5 rounded-full text-xs font-bold bg-teal-100 text-teal-800">
                {{ caseData.status }}
              </span>
            </div>

            <div class="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl text-xs">
              <div>
                <span class="text-slate-400 block">Category</span>
                <span class="font-semibold text-slate-800">{{ caseData.category }}</span>
              </div>
              <div>
                <span class="text-slate-400 block">District</span>
                <span class="font-semibold text-slate-800">{{ caseData.district }}</span>
              </div>
            </div>

            <div>
              <h3 class="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">Status Timeline</h3>
              <div class="space-y-3 border-l-2 border-teal-600 pl-4 ml-1">
                <div *ngFor="let item of caseData.public_updates" class="relative">
                  <div class="text-sm font-semibold text-slate-800">{{ item.status }}</div>
                  <div class="text-xs text-slate-500">{{ item.note }}</div>
                  <div class="text-[11px] text-slate-400 mt-0.5">{{ item.date | date:'medium' }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class TrackCaseComponent implements OnInit {
  caseCode = '';
  caseData: any = null;
  error = '';
  loading = false;

  constructor(private api: ApiService, private route: ActivatedRoute) {}

  ngOnInit() {
    const code = this.route.snapshot.queryParamMap.get('code');
    if (code) {
      this.caseCode = code;
      this.searchCase();
    }
  }

  searchCase() {
    if (!this.caseCode.trim()) return;
    this.error = '';
    this.caseData = null;
    this.loading = true;
    this.api.trackCase(this.caseCode).subscribe({
      next: (res) => {
        this.caseData = res;
        this.loading = false;
      },
      error: (err) => {
        this.error = err.error?.detail || 'Case not found.';
        this.loading = false;
      }
    });
  }
}
