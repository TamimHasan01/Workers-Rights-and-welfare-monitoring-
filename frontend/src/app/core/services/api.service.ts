import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ComplaintPayload, UserInfo } from '../models/wrwms.models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private baseUrl = 'http://localhost:8000/api/v1';

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('wrwms_token') || '';
    return new HttpHeaders({ Authorization: `Bearer ${token}` });
  }

  getCurrentUser(): UserInfo | null {
    const raw = localStorage.getItem('wrwms_user');
    return raw ? JSON.parse(raw) : null;
  }

  logout(): void {
    localStorage.removeItem('wrwms_token');
    localStorage.removeItem('wrwms_user');
  }

  // Public Endpoints
  submitComplaint(data: ComplaintPayload): Observable<any> {
    return this.http.post(`${this.baseUrl}/public/complaints`, data);
  }

  trackCase(caseCode: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/public/track/${caseCode}`);
  }

  // Auth
  login(email: string, password: string): Observable<any> {
    return this.http.post(`${this.baseUrl}/auth/login`, { email, password });
  }

  // Staff Endpoints
  getAnalytics(): Observable<any> {
    return this.http.get(`${this.baseUrl}/analytics/summary`, { headers: this.getHeaders() });
  }

  getCases(filters?: { status?: string; district?: string; category?: string }): Observable<any> {
    const params: any = {};
    if (filters?.status) params.status = filters.status;
    if (filters?.district) params.district = filters.district;
    if (filters?.category) params.category = filters.category;
    return this.http.get(`${this.baseUrl}/cases`, { headers: this.getHeaders(), params });
  }

  getCaseDetail(id: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/cases/${id}`, { headers: this.getHeaders() });
  }

  getOfficers(): Observable<any> {
    return this.http.get(`${this.baseUrl}/cases/staff/officers`, { headers: this.getHeaders() });
  }

  updateCaseStatus(id: number, payload: any): Observable<any> {
    return this.http.patch(`${this.baseUrl}/cases/${id}/status`, payload, { headers: this.getHeaders() });
  }

  addInvestigation(id: number, payload: { activity_type: string; notes_restricted: string }): Observable<any> {
    return this.http.post(`${this.baseUrl}/cases/${id}/investigations`, payload, { headers: this.getHeaders() });
  }
}
