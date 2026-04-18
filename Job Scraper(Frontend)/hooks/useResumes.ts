'use client';

import { useState, useEffect } from 'react';
import { resumeApi, Resume } from '@/lib/api';

export function useResumes() {
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchResumes();
  }, []);

  const fetchResumes = async () => {
    try {
      const data = await resumeApi.list();
      setResumes(data.resumes);
    } catch {
      setResumes([]);
    } finally {
      setIsLoading(false);
    }
  };

  const uploadResume = async (fileName: string, fileContent: string) => {
    const data = await resumeApi.upload(fileName, fileContent);
    await fetchResumes();
    return data.resume;
  };

  const deleteResume = async (resumeId: number) => {
    await resumeApi.delete(resumeId);
    await fetchResumes();
  };

  const setDefaultResume = async (resumeId: number) => {
    await resumeApi.setDefault(resumeId);
    await fetchResumes();
  };

  const getDefaultResume = () => resumes.find((r) => r.is_default);

  return {
    resumes,
    isLoading,
    uploadResume,
    deleteResume,
    setDefaultResume,
    getDefaultResume,
    refresh: fetchResumes,
  };
}
