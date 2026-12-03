import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { CaseSummary } from '../../core/models/wrwms.models';

@Component({
  selector: 'app-case-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="space-y-5">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-slate-900">Case Inbox & Assignment</h1>
          <p class="text-xs text-slate-500">Review incoming complaints, assign officers, and track investigation progress.</p>
        </div>

        <!-- Filters -->
        <div class="flex flex-wrap gap-2">
          <select [(ngModel)]="statusFilter" (change)="loadCases()" class="px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs">
            <option value="">All Statuses</option>
            <option value="Submitted">Submitted</option>
            <option value="Screening">Screening</option>
            <option value="Under Review">Under Review</option>
            <option value="Investigation">Investigation</option>
            <option value="Referred">Referred</option>
            <option value="Resolved">Resolved</option>
            <option value="Closed">Closed</option>
          </select>

          <select [(ngModel)]="districtFilter" (change)="loadCases()" class="px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs">
            <option value="">All Districts</option>
            <option value="Dhaka">Dhaka</option>
            <option value="Gazipur">Gazipur</option>
            <option value="Narayanganj">Narayanganj</option>
            <option value="Chattogram">Chattogram</option>
            <option value="Savar">Savar</option>
          </select>
        </div>
      </div>

      <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm">
            <thead class="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
              <tr>
                <th class="px-5 py-3.5">Case ID</th>
                <th class="px-5 py-3.5">Category & Workplace</th>
                <th class="px-5 py-3.5">District</th>
                <th class="px-5 py-3.5">Priority</th>
                <th class="px-5 py-3.5">Status</th>
                <th class="px-5 py-3.5">Assigned To</th>
                <th class="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 text-xs">
              <tr *ngFor="let c of cases" class="hover:bg-slate-50/80">
                <td class="px-5 py-4 font-mono font-bold text-slate-900">
                  {{ c.case_code }}
                  <span *ngIf="c.anonymous" class="ml-1 px-1.5 py-0.5 rounded bg-slate-200 text-slate-700 text-[10px] font-sans">Anon</span>
                </td>
                <td class="px-5 py-4">
                  <div class="font-semibold text-slate-800">{{ c.category }}</div>
                  <div class="text-slate-400">{{ c.workplace_name }}</div>
                </td>
                <td class="px-5 py-4 text-slate-700">{{ c.district }}</td>
                <td class="px-5 py-4">
                  <span [ngClass]="{
                    'bg-red-100 text-red-700': c.priority === 'Urgent' || c.priority === 'High',
                    'bg-amber-100 text-amber-800': c.priority === 'Medium',
                    'bg-slate-100 text-slate-700': c.priority === 'Low'
                  }" class="px-2.5 py-1 rounded-full font-semibold text-[11px]">
                    {{ c.priority }}
                  </span>
                </td>
                <td class="px-5 py-4">
                  <span class="px-2.5 py-1 rounded-full bg-teal-50 text-teal-800 border border-teal-200 font-semibold text-[11px]">
                    {{ c.status }}
                  </span>
                </td>
                <td class="px-5 py-4 text-slate-600">{{ c.owner_name }}</td>
                <td class="px-5 py-4 text-right">
                  <a [routerLink]="['/staff/cases', c.id]" class="px-3.5 py-1.5 rounded-lg bg-slate-900 text-white hover:bg-teal-700 font-medium transition">
                    Open Case
                  </a>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class CaseListComponent implements OnInit {
  cases: CaseSummary[] = [];
  statusFilter = '';
  districtFilter = '';

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.loadCases();
  }

  loadCases() {
    this.api.getCases({
      status: this.statusFilter || undefined,
      district: this.districtFilter || undefined
    }).subscribe(res => this.cases = res);
  }
}
