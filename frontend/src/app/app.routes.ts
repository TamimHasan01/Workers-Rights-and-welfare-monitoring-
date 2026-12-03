import { Routes } from '@angular/router';
import { LandingComponent } from './features/public/landing.component';
import { SubmitComplaintComponent } from './features/public/submit-complaint.component';
import { TrackCaseComponent } from './features/public/track-case.component';
import { LoginComponent } from './features/auth/login.component';
import { StaffLayoutComponent } from './features/staff/staff-layout.component';
import { DashboardComponent } from './features/staff/dashboard.component';
import { CaseListComponent } from './features/staff/case-list.component';
import { CaseDetailComponent } from './features/staff/case-detail.component';

export const routes: Routes = [
  { path: '', component: LandingComponent },
  { path: 'submit-complaint', component: SubmitComplaintComponent },
  { path: 'track', component: TrackCaseComponent },
  { path: 'login', component: LoginComponent },
  {
    path: 'staff',
    component: StaffLayoutComponent,
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: DashboardComponent },
      { path: 'cases', component: CaseListComponent },
      { path: 'cases/:id', component: CaseDetailComponent }
    ]
  },
  { path: '**', redirectTo: '' }
];
