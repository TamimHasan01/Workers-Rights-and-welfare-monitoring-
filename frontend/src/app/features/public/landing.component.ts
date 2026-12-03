import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="min-h-screen flex flex-col bg-slate-50">
      <!-- Top Demo Banner -->
      <div class="bg-amber-50 border-b border-amber-200 px-4 py-2 text-center text-xs text-amber-800">
        <strong>Synthetic Demo Environment:</strong> For demonstration & portfolio evaluation only. Do not submit real personal data.
      </div>

      <!-- Navbar -->
      <header class="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div class="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div class="w-9 h-9 rounded-lg bg-teal-700 text-white flex items-center justify-center font-bold text-lg">W</div>
            <div>
              <span class="font-bold text-slate-900 tracking-tight block leading-none">WRWMS</span>
              <span class="text-[11px] text-slate-500">Workers' Rights & Welfare Monitoring</span>
            </div>
          </div>
          <nav class="flex items-center gap-4 text-sm font-medium">
            <a routerLink="/track" class="text-slate-600 hover:text-teal-700">Track Case</a>
            <a routerLink="/login" class="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100">Staff Login</a>
          </nav>
        </div>
      </header>

      <!-- Hero Section -->
      <main class="flex-1">
        <section class="max-w-6xl mx-auto px-4 py-16 md:py-24 grid md:grid-cols-2 gap-12 items-center">
          <div>
            <span class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 text-teal-800 text-xs font-semibold mb-4 border border-teal-200">
              Confidential & Safe Reporting Channel
            </span>
            <h1 class="text-3xl md:text-5xl font-bold text-slate-900 leading-tight mb-5">
              Voice Workplace Concerns Safely & Track Resolution
            </h1>
            <p class="text-slate-600 text-base md:text-lg mb-8 leading-relaxed">
              A structured case management and welfare monitoring platform designed to document workplace grievances, ensure timely follow-ups, and protect worker privacy—with full anonymous submission support.
            </p>
            <div class="flex flex-wrap gap-4">
              <a routerLink="/submit-complaint" class="px-6 py-3.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-semibold shadow-sm transition">
                Submit a Complaint
              </a>
              <a routerLink="/track" class="px-6 py-3.5 rounded-xl bg-white hover:bg-slate-100 text-slate-800 font-semibold border border-slate-300 transition">
                Track Existing Case
              </a>
            </div>
          </div>

          <div class="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-sm space-y-5">
            <h2 class="font-bold text-slate-900 text-lg border-b border-slate-100 pb-3">How Your Privacy Is Protected</h2>
            <div class="flex gap-4">
              <div class="w-10 h-10 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center font-bold shrink-0">1</div>
              <div>
                <h3 class="font-semibold text-slate-800 text-sm">Anonymous Intake Option</h3>
                <p class="text-xs text-slate-500 mt-1">You do not need to provide your name or phone number to report safety, wage, or working-hour concerns.</p>
              </div>
            </div>
            <div class="flex gap-4">
              <div class="w-10 h-10 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center font-bold shrink-0">2</div>
              <div>
                <h3 class="font-semibold text-slate-800 text-sm">Unique Tracking Token</h3>
                <p class="text-xs text-slate-500 mt-1">Receive an instant tracking code (e.g., CASE-2026-5001) to check progress safely from any device.</p>
              </div>
            </div>
            <div class="flex gap-4">
              <div class="w-10 h-10 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center font-bold shrink-0">3</div>
              <div>
                <h3 class="font-semibold text-slate-800 text-sm">Strict Role-Based Access</h3>
                <p class="text-xs text-slate-500 mt-1">Only authorized case officers can review case records; research dashboards use de-identified aggregate counts.</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer class="bg-white border-t border-slate-200 py-6 text-center text-xs text-slate-500">
        Workers' Rights & Welfare Monitoring System (WRWMS) • Prototype v1.0
      </footer>
    </div>
  `
})
export class LandingComponent {}
