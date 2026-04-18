'use client';

import { useQuery } from '@tanstack/react-query';
import { healthApi, jobsApi } from '@/lib/api';
import type { JobsParams } from '@/types';

export const useHealth = () => {
  return useQuery({
    queryKey: ['health'],
    queryFn: healthApi.get,
    refetchInterval: 30000,
  });
};

export const useJobs = (params: JobsParams) => {
  return useQuery({
    queryKey: ['jobs', params],
    queryFn: () => jobsApi.list(params),
    staleTime: 30000,
  });
};

export const useJob = (jobId: number | null) => {
  return useQuery({
    queryKey: ['job', jobId],
    queryFn: () => jobsApi.getById(jobId!),
    enabled: !!jobId,
  });
};