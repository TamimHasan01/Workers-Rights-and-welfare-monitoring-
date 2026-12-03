import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { ComplaintPayload } from '../../core/models/wrwms.models';

@Component({
  selector: 'app-submit-complaint',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="min-h-screen bg-slate-50 py-8 px-4">
      <div class="max-w-2xl mx-auto">
        <div class="mb-6 flex items-center justify-between">
          <a routerLink="/" class="text-sm font-medium text-teal-700 hover:underline">&larr; Back to Home</a>
          <span class="text-xs text-slate-500">Safe Intake Form</span>
        </div>

        <!-- Receipt Screen -->
        <div *ngIf="receipt" class="bg-white rounded-2xl border border-emerald-200 p-8 shadow-sm text-center">
          <div class="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto text-2xl font-bold mb-4">&#10003;</div>
          <h2 class="text-2xl font-bold text-slate-900 mb-2">Complaint Recorded Safely</h2>
          <p class="text-sm text-slate-600 mb-6">{{ receipt.message }}</p>

          <div class="bg-slate-50 border border-slate-200 rounded-xl p-5 mb-6">
            <div class="text-xs uppercase tracking-wider text-slate-500 mb-1">Your Case Tracking Code</div>
            <div class="text-2xl font-mono font-bold text-teal-800 select-all">{{ receipt.case_code }}</div>
            <div class="text-xs text-slate-400 mt-2">Complaint Ref: {{ receipt.complaint_code }}</div>
          </div>

          <div class="flex justify-center gap-3">
            <a [routerLink]="['/track']" [queryParams]="{code: receipt.case_code}" class="px-5 py-2.5 rounded-xl bg-teal-700 text-white text-sm font-semibold hover:bg-teal-800">
              Track This Case
            </a>
            <button (click)="resetForm()" class="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-sm font-semibold hover:bg-slate-100">
              Submit Another
            </button>
          </div>
        </div>

        <!-- Intake Form -->
        <form *ngIf="!receipt" (ngSubmit)="onSubmit()" class="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-sm space-y-6">
          <div>
            <h1 class="text-2xl font-bold text-slate-900">Submit Workplace Concern</h1>
            <p class="text-sm text-slate-500 mt-1">All submissions are treated as confidential allegations pending review.</p>
          </div>

          <!-- Anonymous Toggle -->
          <div class="p-4 rounded-xl bg-teal-50/70 border border-teal-200 flex items-center justify-between">
            <div>
              <div class="font-semibold text-sm text-teal-950">Submit Anonymously</div>
              <div class="text-xs text-teal-800">Hide your name and contact details from the submission.</div>
            </div>
            <input type="checkbox" [(ngModel)]="form.anonymous" name="anonymous" class="w-5 h-5 accent-teal-700 rounded cursor-pointer">
          </div>

          <!-- Optional Worker Identity -->
          <div *ngIf="!form.anonymous" class="grid md:grid-cols-2 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Your Name (Optional)</label>
              <input type="text" [(ngModel)]="form.worker_name" name="worker_name" placeholder="e.g., Rahim Uddin"
                class="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-teal-600">
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Safe Phone / Contact</label>
              <input type="text" [(ngModel)]="form.contact_info" name="contact_info" placeholder="e.g., 01700-000000"
                class="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-teal-600">
            </div>
          </div>

          <!-- Location & Workplace -->
          <div class="grid md:grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">District *</label>
              <select [(ngModel)]="form.district" name="district" required
                class="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:border-teal-600">
                <option value="Dhaka">Dhaka</option>
                <option value="Gazipur">Gazipur</option>
                <option value="Narayanganj">Narayanganj</option>
                <option value="Chattogram">Chattogram</option>
                <option value="Savar">Savar</option>
                <option value="Ashulia">Ashulia</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Industry Sector *</label>
              <select [(ngModel)]="form.industry" name="industry" required
                class="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:border-teal-600">
                <option value="RMG & Textiles">RMG & Textiles</option>
                <option value="Leather & Footwear">Leather & Footwear</option>
                <option value="Food & Beverage">Food & Beverage</option>
                <option value="Construction">Construction</option>
                <option value="Other Manufacturing">Other Manufacturing</option>
              </select>
            </div>
          </div>

          <div class="grid md:grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Workplace / Factory Name</label>
              <input type="text" [(ngModel)]="form.workplace_name" name="workplace_name" placeholder="Optional factory name"
                class="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-teal-600">
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Concern Category *</label>
              <select [(ngModel)]="form.category" name="category" required
                class="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:border-teal-600">
                <option value="Wage & Overtime">Wage & Overtime</option>
                <option value="Working Hours">Working Hours</option>
                <option value="Occupational Safety">Occupational Safety</option>
                <option value="Harassment">Harassment</option>
                <option value="Discrimination">Discrimination</option>
                <option value="Leave & Benefits">Leave & Benefits</option>
                <option value="Termination">Termination</option>
                <option value="Child-Labour Concern">Child-Labour Concern</option>
              </select>
            </div>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Incident Date</label>
            <input type="date" [(ngModel)]="form.incident_date" name="incident_date"
              class="w-full md:w-1/2 px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-teal-600">
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Describe What Happened *</label>
            <textarea [(ngModel)]="form.description" name="description" rows="4" required minlength="10"
              placeholder="Provide clear details about the issue, department/line, and timeframe..."
              class="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-teal-600"></textarea>
          </div>

          <!-- Privacy Notice Consent -->
          <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-2">
            <p><strong>Privacy & Purpose Notice:</strong> Information submitted here is used solely for internal welfare monitoring, case follow-up, and de-identified statistical analysis. This system is not a court or government law-enforcement portal.</p>
            <label class="flex items-center gap-2 font-semibold text-slate-800 cursor-pointer pt-1">
              <input type="checkbox" [(ngModel)]="form.consent_given" name="consent_given" required class="accent-teal-700">
              I have read the notice and consent to submitting this record.
            </label>
          </div>

          <div *ngIf="error" class="p-3 rounded-lg bg-red-50 text-red-700 text-xs font-medium">{{ error }}</div>

          <button type="submit" [disabled]="loading"
            class="w-full py-3.5 rounded-xl bg-teal-700 hover:bg-teal-800 disabled:opacity-50 text-white font-semibold text-sm transition">
            {{ loading ? 'Submitting Securely...' : 'Submit Complaint' }}
          </button>
        </form>
      </div>
    </div>
  `
})
export class SubmitComplaintComponent {
  form: ComplaintPayload = {
    anonymous: true,
    district: 'Dhaka',
    industry: 'RMG & Textiles',
    category: 'Wage & Overtime',
    description: '',
    consent_given: true
  };
  loading = false;
  error = '';
  receipt: any = null;

  constructor(private api: ApiService) {}

  onSubmit() {
    this.error = '';
    this.loading = true;
    this.api.submitComplaint(this.form).subscribe({
      next: (res) => {
        this.receipt = res;
        this.loading = false;
      },
      error: (err) => {
        this.error = err.error?.detail || 'Failed to submit complaint. Please check all fields.';
        this.loading = false;
      }
    });
  }

  resetForm() {
    this.receipt = null;
    this.form.description = '';
  }
}
