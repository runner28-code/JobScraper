'use client';

import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useJobs, useJob } from '@/hooks/useApi';
import { JobsTable } from '@/components/JobsTable';
import { FiltersBar } from '@/components/FiltersBar';
import { Pagination } from '@/components/Pagination';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { JobDetailSkeleton } from '@/components/ui/Skeleton';
import { format } from 'date-fns';
import { ExternalLink } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

function formatEmploymentType(val: string | null): string {
  if (!val) return 'Full-time';
  try {
    const parsed = JSON.parse(val);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed[0];
    }
    return val;
  } catch {
    return val || 'Full-time';
  }
}

function DashboardContent() {
  const searchParams = useSearchParams();
  const [selectedJobId, setSelectedJobId] = useState<number | null>(null);

  const params = {
    skip: Number(searchParams.get('skip') || 0),
    limit: Number(searchParams.get('limit') || 50),
    title: searchParams.get('title') || undefined,
    company: searchParams.get('company') || undefined,
    location: searchParams.get('location') || undefined,
    work_type: searchParams.get('work_type') || undefined,
    experience: searchParams.get('experience') || undefined,
    posted_date: searchParams.get('posted_date') || undefined,
    sort_by: (searchParams.get('sort_by') as 'posted_date' | 'title' | 'company_name') || 'posted_date',
    order: (searchParams.get('order') as 'asc' | 'desc') || 'desc',
  };

  const showViewed = searchParams.get('show_viewed') !== 'false';

  const { data, isLoading, isError } = useJobs(params);
  const { data: selectedJob, isLoading: isJobLoading } = useJob(selectedJobId);

  const handleJobClick = (jobId: number) => {
    setSelectedJobId(jobId);
  };

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return '-';
    return format(new Date(dateStr), 'MMM d, yyyy');
  };

  return (
    <div className="space-y-6">
      <FiltersBar totalResults={data?.total || 0} />
      <div className="grid grid-cols-1 lg:grid-cols-7 gap-6">
        <div className="lg:col-span-5 rounded-lg border border-slate-200 bg-white p-6">
          <JobsTable
            jobs={data?.jobs}
            isLoading={isLoading}
            isError={isError}
            onJobClick={handleJobClick}
            showViewed={showViewed}
            selectedJobId={selectedJobId}
          />
          {data && data.total > 0 && (
            <Pagination skip={data.skip} limit={data.limit} total={data.total} />
          )}
        </div>
        <div className="lg:col-span-2 rounded-lg border border-slate-200 bg-white p-6 h-fit">
          {selectedJobId === null ? (
            <div className="flex items-center justify-center h-64 text-slate-500">
              Select a job to view details
            </div>
          ) : isJobLoading ? (
            <JobDetailSkeleton />
          ) : selectedJob ? (
            <div className="space-y-4">
              <div className="flex items-start justify-between">
                <CardTitle className="text-xl">{selectedJob.title || 'Untitled Job'}</CardTitle>
                <Badge variant={selectedJob.is_active ? 'success' : 'default'}>
                  {selectedJob.is_active ? 'Active' : 'Inactive'}
                </Badge>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-slate-500">Company:</span>
                  <div className="font-medium text-slate-900">{selectedJob.company_name || '-'}</div>
                </div>
                <div>
                  <span className="text-slate-500">Work Type:</span>
                  <div className="font-medium text-slate-900">{selectedJob.work_type || '-'}</div>
                </div>
                <div>
                  <span className="text-slate-500">Employment Type:</span>
                  <div className="font-medium text-slate-900">{formatEmploymentType(selectedJob.employment_type)}</div>
                </div>
                <div>
                  <span className="text-slate-500">Experience:</span>
                  <div className="font-medium text-slate-900">{selectedJob.experience || '-'}</div>
                </div>
                <div>
                  <span className="text-slate-500">Salary:</span>
                  <div className="font-medium text-slate-900">
                    {selectedJob.salary_min || selectedJob.salary_max 
                      ? `${selectedJob.salary_min || '-'}${selectedJob.salary_min && selectedJob.salary_max ? ' - ' : ''}${selectedJob.salary_max || '-'}` 
                      : '-'}
                  </div>
                </div>
                <div>
                  <span className="text-slate-500">Posted:</span>
                  <div className="font-medium text-slate-900">{formatDate(selectedJob.posted_date)}</div>
                </div>
              </div>

              {selectedJob.ai_core_responsibilities && (
                <div>
                  <h4 className="mb-2 text-sm font-medium text-slate-700">Core Responsibilities</h4>
                  <div className="prose prose-sm max-w-none text-slate-600 mb-4">
                    <ReactMarkdown>{selectedJob.ai_core_responsibilities}</ReactMarkdown>
                  </div>
                </div>
              )}

              {selectedJob.ai_requirements_summary && (
                <div>
                  <h4 className="mb-2 text-sm font-medium text-slate-700">Requirements Summary</h4>
                  <div className="prose prose-sm max-w-none text-slate-600">
                    <ReactMarkdown>{selectedJob.ai_requirements_summary}</ReactMarkdown>
                  </div>
                </div>
              )}

              <div className="flex gap-2 pt-4">
                {selectedJob.job_url && (
                  <a href={selectedJob.job_url} target="_blank" rel="noopener noreferrer" className="flex-1">
                    <Button className="w-full">
                      <ExternalLink className="mr-2 h-4 w-4" />
                      Apply
                    </Button>
                  </a>
                )}
                <a href={`/jobs/${selectedJob.id}`} className="flex-1">
                  <Button variant="outline" className="w-full">
                    Detail
                  </Button>
                </a>
              </div>
            </div>
          ) : (
            <div className="text-slate-500">Job not found</div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <Suspense fallback={<div>Loading...</div>}>
        <DashboardContent />
      </Suspense>
    </ProtectedRoute>
  );
}
