'use client';

import { useState, useEffect } from 'react';
import { apiClient } from '@/lib/api';

export function useViewedJobs() {
  const [viewedJobs, setViewedJobs] = useState<Set<number>>(new Set());
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchViewedJobs();
  }, []);

  const fetchViewedJobs = async () => {
    try {
      const response = await apiClient.get<{ job_ids: number[] }>('/api/jobs/viewed');
      setViewedJobs(new Set(response.data.job_ids));
    } catch {
      setViewedJobs(new Set());
    } finally {
      setIsLoading(false);
    }
  };

  const markAsViewed = async (jobId: number) => {
    setViewedJobs((prev) => {
      const newSet = new Set(prev);
      newSet.add(jobId);
      return newSet;
    });

    try {
      await apiClient.post(`/api/jobs/viewed/${jobId}`);
    } catch {
      // Silently fail - UI already updated
    }
  };

  const isViewed = (jobId: number) => viewedJobs.has(jobId);

  return { viewedJobs, markAsViewed, isViewed, isLoading };
}
