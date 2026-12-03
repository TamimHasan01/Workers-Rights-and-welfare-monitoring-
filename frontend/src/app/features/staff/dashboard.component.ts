import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../core/services/api.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div *ngIf="data" class="space-y-6">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-slate-900">Monitoring & Welfare Analytics</h1>
          <p class="text-xs text-slate-500 mt-1">{{ data.disclaimer }}</p>
        </div>
      </div>

      <!-- KPI Cards -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div class="text-xs font-medium text-slate-500">Total Complaints Received</div>
          <div class="text-3xl font-bold text-slate-900 mt-2">{{ data.kpis.total_complaints }}</div>
          <div class="text-[11px] text-teal-700 mt-1">{{ data.kpis.anonymous_rate }}% submitted anonymously</div>
        </div>

        <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div class="text-xs font-medium text-slate-500">Pending Triage / Screening</div>
          <div class="text-3xl font-bold text-amber-600 mt-2">{{ data.kpis.pending_triage }}</div>
          <div class="text-[11px] text-slate-400 mt-1">Awaiting initial review</div>
        </div>

        <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div class="text-xs font-medium text-slate-500">Under Active Investigation</div>
          <div class="text-3xl font-bold text-blue-600 mt-2">{{ data.kpis.under_investigation }}</div>
          <div class="text-[11px] text-slate-400 mt-1">Field officers assigned</div>
        </div>

        <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div class="text-xs font-medium text-slate-500">Documented Resolution Rate</div>
          <div class="text-3xl font-bold text-emerald-600 mt-2">{{ data.kpis.resolution_rate }}%</div>
          <div class="text-[11px] text-slate-400 mt-1">{{ data.kpis.resolved_cases }} of {{ data.kpis.total_cases }} cases</div>
        </div>
      </div>

      <!-- Breakdown Charts (Clean CSS Bars) -->
      <div class="grid lg:grid-cols-2 gap-6">
        <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h2 class="font-bold text-slate-900 text-base mb-4">Complaints by Category</h2>
          <div class="space-y-3">
            <div *ngFor="let item of data.by_category">
              <div class="flex justify-between text-xs font-medium mb-1">
                <span class="text-slate-700">{{ item.label }}</span>
                <span class="text-slate-900 font-bold">{{ item.count }}</span>
              </div>
              <div class="w-full bg-slate-100 rounded-full h-2.5">
                <div class="bg-teal-600 h-2.5 rounded-full" [style.width.%]="(item.count / data.kpis.total_complaints) * 100"></div>
              </div>
            </div>
          </div>
        </div>

        <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h2 class="font-bold text-slate-900 text-base mb-4">District-wise Distribution</h2>
          <div class="space-y-3">
            <div *ngFor="let item of data.by_district">
              <div class="flex justify-between text-xs font-medium mb-1">
                <span class="text-slate-700">{{ item.label }}</span>
                <span class="text-slate-900 font-bold">{{ item.count }}</span>
              </div>
              <div class="w-full bg-slate-100 rounded-full h-2.5">
                <div class="bg-slate-800 h-2.5 rounded-full" [style.width.%]="(item.count / data.kpis.total_complaints) * 100"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Workplace Directory Preview -->
      <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div class="px-6 py-4 border-b border-slate-200">
          <h2 class="font-bold text-slate-900 text-base">Monitored Workplace Directory (Synthetic Demo)</h2>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm">
            <thead class="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th class="px-6 py-3">Code</th>
                <th class="px-6 py-3">Workplace Name</th>
                <th class="px-6 py-3">Industry</th>
                <th class="px-6 py-3">District</th>
                <th class="px-6 py-3">Workforce Size</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 text-xs">
              <tr *ngFor="let wp of data.workplaces">
                <td class="px-6 py-3 font-mono font-semibold text-teal-700">{{ wp.code }}</td>
                <td class="px-6 py-3 font-medium text-slate-900">{{ wp.name }}</td>
                <td class="px-6 py-3 text-slate-600">{{ wp.industry }}</td>
                <td class="px-6 py-3 text-slate-600">{{ wp.district }}</td>
                <td class="px-6 py-3 text-slate-600">{{ wp.size_band }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class DashboardComponent implements OnInit {
  data: any = null;

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.api.getAnalytics().subscribe(res => this.data = res);
  }
}
