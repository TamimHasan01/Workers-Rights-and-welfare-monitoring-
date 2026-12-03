import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { UserInfo } from '../../core/models/wrwms.models';

@Component({
  selector: 'app-case-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div *ngIf="caseDetail" class="space-y-6 max-w-6xl">
      <div class="flex items-center justify-between">
        <div>
          <a routerLink="/staff/cases" class="text-xs font-medium text-teal-700 hover:underline">&larr; Back to Case List</a>
          <div class="flex items-center gap-3 mt-1">
            <h1 class="text-2xl font-mono font-bold text-slate-900">{{ caseDetail.case_code }}</h1>
            <span class="px-3 py-1 rounded-full text-xs font-bold bg-teal-100 text-teal-800">{{ caseDetail.status }}</span>
            <span class="px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800">{{ caseDetail.priority }} Priority</span>
          </div>
        </div>
      </div>

      <div class="grid lg:grid-cols-3 gap-6">
        <!-- Left 2 Columns: Complaint & Investigation Logs -->
        <div class="lg:col-span-2 space-y-6">
          <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h2 class="font-bold text-slate-900 border-b border-slate-100 pb-2">Reported Allegation Details</h2>
            <div class="grid grid-cols-2 md:grid-cols-3 gap-4 text-xs">
              <div><span class="text-slate-400 block">Category</span><span class="font-semibold">{{ caseDetail.complaint.category }}</span></div>
              <div><span class="text-slate-400 block">District</span><span class="font-semibold">{{ caseDetail.complaint.district }}</span></div>
              <div><span class="text-slate-400 block">Industry</span><span class="font-semibold">{{ caseDetail.complaint.industry }}</span></div>
              <div><span class="text-slate-400 block">Workplace</span><span class="font-semibold">{{ caseDetail.complaint.workplace_name }}</span></div>
              <div><span class="text-slate-400 block">Incident Date</span><span class="font-semibold">{{ caseDetail.complaint.incident_date || 'Not specified' }}</span></div>
              <div><span class="text-slate-400 block">Assigned Officer</span><span class="font-semibold text-teal-700">{{ caseDetail.owner_name }}</span></div>
            </div>

            <div class="bg-slate-50 p-4 rounded-xl text-sm text-slate-700 leading-relaxed">
              {{ caseDetail.complaint.description }}
            </div>

            <div *ngIf="caseDetail.worker" class="p-4 rounded-xl bg-blue-50/60 border border-blue-100 text-xs flex flex-wrap gap-6">
              <div><span class="text-slate-500">Worker ID:</span> <strong>{{ caseDetail.worker.worker_code }}</strong></div>
              <div><span class="text-slate-500">Name:</span> <strong>{{ caseDetail.worker.name }}</strong></div>
              <div><span class="text-slate-500">Contact:</span> <strong>{{ caseDetail.worker.contact }}</strong></div>
            </div>
          </div>

          <!-- Investigation Log Section -->
          <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h2 class="font-bold text-slate-900 border-b border-slate-100 pb-2">Investigation & Field Visit Notes</h2>

            <form (ngSubmit)="submitInvestigation()" class="bg-slate-50 p-4 rounded-xl space-y-3 border border-slate-200">
              <div class="grid md:grid-cols-2 gap-3">
                <select [(ngModel)]="invType" name="invType" class="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white">
                  <option value="Worker Interview">Worker Interview</option>
                  <option value="Field Visit">Field Visit</option>
                  <option value="Document Review">Document Review</option>
                  <option value="Employer Inquiry">Employer Inquiry</option>
                </select>
              </div>
              <textarea [(ngModel)]="invNotes" name="invNotes" rows="2" required placeholder="Record factual findings, interview notes, or next steps..."
                class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"></textarea>
              <button type="submit" class="px-4 py-2 rounded-lg bg-slate-900 hover:bg-teal-700 text-white text-xs font-semibold">
                Add Investigation Log
              </button>
            </form>

            <div class="space-y-3">
              <div *ngFor="let inv of caseDetail.investigations" class="p-4 rounded-xl border border-slate-200 text-xs">
                <div class="flex justify-between font-semibold text-slate-800 mb-1">
                  <span>{{ inv.activity_type }} — {{ inv.officer_name }}</span>
                  <span class="text-slate-400 font-normal">{{ inv.activity_date | date:'short' }}</span>
                </div>
                <p class="text-slate-600">{{ inv.notes_restricted }}</p>
              </div>
              <div *ngIf="caseDetail.investigations.length === 0" class="text-xs text-slate-400 italic">
                No investigation activities logged yet.
              </div>
            </div>
          </div>
        </div>

        <!-- Right Column: Triage / Status Transition & Audit History -->
        <div class="space-y-6">
          <div *ngIf="currentUser?.role !== 'Field Officer'" class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h2 class="font-bold text-slate-900 text-sm border-b border-slate-100 pb-2">Triage & Case Routing</h2>

            <div>
              <label class="block text-xs font-semibold text-slate-600 mb-1">Assign Officer</label>
              <select [(ngModel)]="selectedOwner" class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white">
                <option [ngValue]="null">-- Unassigned --</option>
                <option *ngFor="let off of officers" [ngValue]="off.id">{{ off.name }} ({{ off.role }})</option>
              </select>
            </div>

            <div>
              <label class="block text-xs font-semibold text-slate-600 mb-1">Update Status</label>
              <select [(ngModel)]="newStatus" class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white">
                <option value="Submitted">Submitted</option>
                <option value="Screening">Screening</option>
                <option value="Under Review">Under Review</option>
                <option value="Investigation">Investigation</option>
                <option value="Referred">Referred</option>
                <option value="Action Pending">Action Pending</option>
                <option value="Resolved">Resolved</option>
                <option value="Closed">Closed</option>
              </select>
            </div>

            <div>
              <label class="block text-xs font-semibold text-slate-600 mb-1">Transition Reason *</label>
              <input type="text" [(ngModel)]="transitionReason" placeholder="Reason for update..."
                class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs">
            </div>

            <button (click)="updateStatus()" class="w-full py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold">
              Save Case Update
            </button>
          </div>

          <!-- Case Status History -->
          <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <h2 class="font-bold text-slate-900 text-sm border-b border-slate-100 pb-2 mb-4">Audit & Status History</h2>
            <div class="space-y-4 border-l-2 border-slate-200 pl-3 ml-1 text-xs">
              <div *ngFor="let h of caseDetail.history">
                <div class="font-bold text-slate-800">{{ h.new_status }}</div>
                <div class="text-slate-600">{{ h.reason }}</div>
                <div class="text-[11px] text-slate-400 mt-0.5">{{ h.changed_by }} • {{ h.changed_at | date:'short' }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class CaseDetailComponent implements OnInit {
  caseId!: number;
  caseDetail: any = null;
  officers: any[] = [];
  currentUser: UserInfo | null = null;

  newStatus = '';
  selectedOwner: number | null = null;
  transitionReason = '';

  invType = 'Worker Interview';
  invNotes = '';

  constructor(private route: ActivatedRoute, private api: ApiService) {}

  ngOnInit() {
    this.currentUser = this.api.getCurrentUser();
    this.caseId = Number(this.route.snapshot.paramMap.get('id'));
    this.loadDetail();
    if (this.currentUser?.role !== 'Field Officer') {
      this.api.getOfficers().subscribe(res => this.officers = res);
    }
  }

  loadDetail() {
    this.api.getCaseDetail(this.caseId).subscribe(res => {
      this.caseDetail = res;
      this.newStatus = res.status;
      this.selectedOwner = res.owner_user_id;
    });
  }

  updateStatus() {
    if (!this.transitionReason.trim()) return;
    this.api.updateCaseStatus(this.caseId, {
      new_status: this.newStatus,
      owner_user_id: this.selectedOwner,
      reason: this.transitionReason
    }).subscribe(() => {
      this.transitionReason = '';
      this.loadDetail();
    });
  }

  submitInvestigation() {
    if (!this.invNotes.trim()) return;
    this.api.addInvestigation(this.caseId, {
      activity_type: this.invType,
      notes_restricted: this.invNotes
    }).subscribe(() => {
      this.invNotes = '';
      this.loadDetail();
    });
  }
}
