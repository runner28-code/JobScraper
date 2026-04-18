import axios from 'axios';
import type { HealthResponse, Job, JobListResponse, JobsParams } from '@/types';

const baseURL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000';

export const apiClient = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if available
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle auth errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const isSignInRequest = error.config?.url?.includes('/api/auth/signin');
      const hasToken = !!localStorage.getItem('token');
      
      if (!isSignInRequest || hasToken) {
        localStorage.removeItem('token');
        if (typeof window !== 'undefined') {
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

export const healthApi = {
  get: async (): Promise<HealthResponse> => {
    const response = await apiClient.get<HealthResponse>('/api/health');
    return response.data;
  },
};

export const jobsApi = {
  list: async (params: JobsParams = {}): Promise<JobListResponse> => {
    const response = await apiClient.get<JobListResponse>('/api/jobs', { params });
    return response.data;
  },

  getById: async (jobId: number): Promise<Job> => {
    const response = await apiClient.get<Job>(`/api/jobs/${jobId}`);
    return response.data;
  },
};

// Auth API
export interface User {
  id: number;
  email: string;
  created_at: string;
}

export interface Token {
  access_token: string;
  token_type: string;
}

export const authApi = {
  signup: async (email: string, password: string): Promise<User> => {
    const response = await apiClient.post<User>('/api/auth/signup', { email, password });
    return response.data;
  },

  signin: async (email: string, password: string): Promise<Token> => {
    const response = await apiClient.post<Token>('/api/auth/signin', { email, password });
    return response.data;
  },

  getCurrentUser: async (): Promise<User> => {
    const response = await apiClient.get<User>('/api/auth/me');
    return response.data;
  },
};

export interface Resume {
  id: number;
  user_id: number;
  file_name: string;
  is_default: boolean;
  created_at: string;
}

export interface MatchResult {
  grade: string;
  reason: string;
}

export interface BatchMatchResult {
  job_id: number;
  grade: string;
  reason: string;
}

export const resumeApi = {
  list: async (): Promise<{ resumes: Resume[] }> => {
    const response = await apiClient.get<{ resumes: Resume[] }>('/api/resumes');
    return response.data;
  },

  upload: async (fileName: string, fileContent: string): Promise<{ resume: Resume }> => {
    const response = await apiClient.post<{ resume: Resume }>('/api/resumes', {
      file_name: fileName,
      file_content: fileContent,
    });
    return response.data;
  },

  delete: async (resumeId: number): Promise<{ status: string }> => {
    const response = await apiClient.delete<{ status: string }>(`/api/resumes/${resumeId}`);
    return response.data;
  },

  setDefault: async (resumeId: number): Promise<{ status: string }> => {
    const response = await apiClient.put<{ status: string }>(`/api/resumes/${resumeId}/default`);
    return response.data;
  },

  getContent: async (resumeId: number): Promise<{ file_content: string }> => {
    const response = await apiClient.get<{ file_content: string }>(`/api/resumes/${resumeId}/content`);
    return response.data;
  },

  match: async (resumeId: number, jobId: number): Promise<MatchResult> => {
    const response = await apiClient.post<MatchResult>('/match', {
      resume_id: resumeId,
      job_id: jobId,
    });
    return response.data;
  },

  matchBatch: async (resumeId: number, jobIds: number[]): Promise<{ matches: BatchMatchResult[] }> => {
    const response = await apiClient.post<{ matches: BatchMatchResult[] }>('/match/batch', {
      resume_id: resumeId,
      job_ids: jobIds,
    });
    return response.data;
  },
};
