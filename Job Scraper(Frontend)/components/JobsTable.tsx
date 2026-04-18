'use client';

import { format } from 'date-fns';
import { Job } from '@/types';
import { Badge } from './ui/Badge';
import { Button } from './ui/Button';
import { JobsTableSkeleton } from './ui/Skeleton';
import { useViewedJobs } from '@/hooks/useViewedJobs';
import { AlertCircle, Eye, ExternalLink } from 'lucide-react';

interface JobsTableProps {
  jobs: Job[] | undefined;
  isLoading: boolean;
  isError: boolean;
  onJobClick: (jobId: number) => void;
  showViewed?: boolean;
  selectedJobId?: number | null;
}

function formatRemoteLocation(val: string | null): string {
  if (!val) return '-';
  try {
    const parsed = JSON.parse(val);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed[0]
        .replace(', United States', ', US')
        .replace(', United Kingdom', ', UK')
        .replace(', United Arab Emirates', ', UAE');
    }
    return val;
  } catch {
    return val;
  }
}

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

function isNewJob(postedDate: string | null): boolean {
  if (!postedDate) return false;
  const posted = new Date(postedDate);
  const now = new Date();
  const diffMs = now.getTime() - posted.getTime();
  const diffHours = diffMs / (1000 * 60 * 60);
  return diffHours <= 24;
}

function deduplicateJobs(jobs: Job[]): Job[] {
  const seen = new Set<string>();
  return jobs.filter((job) => {
    const key = `${job.title || ''}|${job.company_name || ''}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function JobsTable({ jobs, isLoading, isError, onJobClick, showViewed = true, selectedJobId }: JobsTableProps) {
  const { isViewed, markAsViewed, isLoading: isViewedLoading } = useViewedJobs();
  
  if (isLoading || isViewedLoading) {
    return <JobsTableSkeleton />;
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <AlertCircle className="h-12 w-12 text-red-500" />
        <h3 className="mt-4 text-lg font-medium text-slate-900">Failed to load jobs</h3>
        <p className="mt-2 text-sm text-slate-500">
          There was an error loading the jobs. Please try again.
        </p>
      </div>
    );
  }

  if (!jobs || jobs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <h3 className="text-lg font-medium text-slate-900">No jobs found</h3>
        <p className="mt-2 text-sm text-slate-500">
          Try adjusting your filters or check back later.
        </p>
      </div>
    );
  }

  const uniqueJobs = deduplicateJobs(jobs).filter((job) => showViewed || !isViewed(job.id));

  const handleRowClick = (job: Job) => {
    markAsViewed(job.id);
    onJobClick(job.id);
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-slate-200 text-left">
            <th className="pb-3 text-sm font-medium text-slate-500">Title</th>
            <th className="pb-3 text-sm font-medium text-slate-500">Company</th>
            {/* <th className="pb-3 text-sm font-medium text-slate-500">Work Type</th> */}
            <th className="pb-3 text-sm font-medium text-slate-500">Employment</th>
            <th className="pb-3 text-sm font-medium text-slate-500">Remote</th>
            {/* <th className="pb-3 text-sm font-medium text-slate-500">Experience</th> */}
            <th className="pb-3 text-sm font-medium text-slate-500">Salary</th>
            <th className="pb-3 text-sm font-medium text-slate-500">Posted</th>
            {/* <th className="pb-3 text-sm font-medium text-slate-500">Status</th> */}
            <th className="pb-3 text-sm font-medium text-slate-500">Apply</th>
          </tr>
        </thead>
        <tbody>
          {uniqueJobs.map((job) => {
            const viewed = isViewed(job.id);
            const isSelected = selectedJobId === job.id;
            return (
              <tr
                key={job.id}
                onClick={() => handleRowClick(job)}
                className={`cursor-pointer border-b border-slate-100 transition-colors hover:bg-slate-50 ${
                  viewed ? 'bg-slate-100/50' : ''
                } ${isSelected ? 'bg-blue-50 border-l-4 border-l-blue-500' : ''}`}
              >
                <td className="py-4 pr-4">
                  <div className="flex items-center gap-2">
                    {viewed && <Eye className="h-4 w-4 text-slate-400" />}
                    <div className={`font-medium ${viewed ? 'text-slate-500' : 'text-slate-900'}`}>
                      {job.title || '-'}
                    </div>
                    {isNewJob(job.posted_date) && (
                      <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
                        New
                      </span>
                    )}
                  </div>
                </td>
                <td className="py-4 pr-4">
                  <div className="text-slate-600">{job.company_name || '-'}</div>
                </td>
                {/* <td className="py-4 pr-4">
                  <Badge variant={job.work_type ? 'outline' : 'default'}>
                    {job.work_type || '-'}
                  </Badge>
                </td> */}
                <td className="py-4 pr-4">
                  <Badge variant="outline">
                    {formatEmploymentType(job.employment_type)}
                  </Badge>
                </td>
                <td className="py-4 pr-4">
                  <Badge className="text-slate-600 text-sm">
                    {formatRemoteLocation(job.remote_location)}
                  </Badge>
                </td>
                {/* <td className="py-4 pr-4">
                  <div className="text-slate-600">{job.experience || '-'}</div>
                </td>  */}
                <td className="py-4 pr-4">
                  <div className="text-slate-600 text-xs">
                    {job.salary_min || job.salary_max 
                      ? `$${job.salary_min || '?'} - $${job.salary_max || '?'}` 
                      : '-'}
                  </div>
                </td>
                <td className="py-4 pr-4">
                  <div className="text-slate-600">
                    {job.posted_date ? format(new Date(job.posted_date), 'MMM d') : '-'}
                  </div>
                </td>
                {/* <td className="py-4 pr-4">
                  <Badge variant={job.is_active ? 'success' : 'default'}>
                    {job.is_active ? 'Active' : 'Inactive'}
                  </Badge>
                </td> */}
                <td className="py-4 pr-4">
                  {job.job_url ? (
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        window.open(job.job_url!, '_blank');
                      }}
                    >
                      <ExternalLink className="h-3 w-3 mr-1" />
                      Apply
                    </Button>
                  ) : (
                    <span className="text-slate-400">-</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
