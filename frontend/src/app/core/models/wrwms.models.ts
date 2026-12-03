export interface UserInfo {
  id: number;
  name: string;
  email: string;
  role: 'Admin' | 'Case Manager' | 'Field Officer' | 'Research Analyst';
}

export interface ComplaintPayload {
  anonymous: boolean;
  worker_name?: string;
  contact_info?: string;
  preferred_contact?: string;
  age_band?: string;
  gender?: string;
  district: string;
  industry: string;
  workplace_name?: string;
  category: string;
  incident_date?: string;
  description: string;
  consent_given: boolean;
}

export interface CaseSummary {
  id: number;
  case_code: string;
  complaint_code: string;
  category: string;
  district: string;
  industry: string;
  workplace_name: string;
  anonymous: boolean;
  priority: string;
  status: string;
  owner_name: string;
  owner_user_id?: number;
  created_at: string;
}
