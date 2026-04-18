export interface Job {
  id: number;
  external_id: string;
  title: string | null;
  company_name: string | null;
  location: string | null;
  job_url: string | null;
  description: string | null;
  posted_date: string | null;
  salary_min: string | null;
  salary_max: string | null;
  experience: string | null;
  work_type: string | null;
  remote_location: string | null;
  company_domain: string | null;
  employment_type: string | null;
  ai_core_responsibilities: string | null;
  ai_requirements_summary: string | null;
  enriched_data: Record<string, unknown> | null;
  created_at: string;
  is_active: boolean;
}

export interface JobListResponse {
  total: number;
  skip: number;
  limit: number;
  jobs: Job[];
}

export interface HealthResponse {
  status: string;
  database: string;
}

export interface JobsParams {
  skip?: number;
  limit?: number;
  company?: string;
  title?: string;
  location?: string;
  work_type?: string;
  experience?: string;
  posted_date?: string;
  sort_by?: 'posted_date' | 'title' | 'company_name';
  order?: 'asc' | 'desc';
}

export type SortBy = 'posted_date' | 'title' | 'company_name';
export type Order = 'asc' | 'desc';
