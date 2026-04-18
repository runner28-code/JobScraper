'use client';

import { useParams } from 'next/navigation';
import { useEffect } from 'react';
import { format } from 'date-fns';
import { useJob } from '@/hooks/useApi';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { JobDetailSkeleton } from '@/components/ui/Skeleton';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { useViewedJobs } from '@/hooks/useViewedJobs';
import { ArrowLeft, ExternalLink, AlertCircle } from 'lucide-react';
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

export default function JobDetailPage() {
  return (
    <ProtectedRoute>
      <JobDetailContent />
    </ProtectedRoute>
  );
}

function JobDetailContent() {
  const params = useParams();
  const jobId = params.id ? Number(params.id) : null;
  const { markAsViewed } = useViewedJobs();

  const { data: job, isLoading, isError } = useJob(jobId);

  useEffect(() => {
    if (jobId) {
      markAsViewed(jobId);
    }
  }, [jobId, markAsViewed]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Button variant="ghost" size="sm" disabled>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to jobs
        </Button>
        <Card>
          <CardHeader>
            <CardTitle>Loading...</CardTitle>
          </CardHeader>
          <CardContent>
            <JobDetailSkeleton />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isError || !job) {
    return (
      <div className="space-y-6">
        <a href="/">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to jobs
          </Button>
        </a>
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <AlertCircle className="h-12 w-12 text-red-500" />
          <h3 className="mt-4 text-lg font-medium text-slate-900">Job not found</h3>
          <p className="mt-2 text-sm text-slate-500">
            The job you&apos;re looking for doesn&apos;t exist or couldn&apos;t be loaded.
          </p>
        </div>
      </div>
    );
  }

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return '-';
    return format(new Date(dateStr), 'MMM d, yyyy');
  };

  return (
    <div className="space-y-6">
      <a href="/">
        <Button variant="ghost" size="sm">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to jobs
        </Button>
      </a>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between">
                <CardTitle className="text-xl">{job.title || 'Untitled Job'}</CardTitle>
                <Badge variant={job.is_active ? 'success' : 'default'}>
                  {job.is_active ? 'Active' : 'Inactive'}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-slate-500">Company:</span>
                      <div className="font-medium text-slate-900">{job.company_name || '-'}</div>
                    </div>
                    <div>
                      <span className="text-slate-500">Work Type:</span>
                      <div className="font-medium text-slate-900">{job.work_type || '-'}</div>
                    </div>
                    <div>
                      <span className="text-slate-500">Employment Type:</span>
                      <div className="font-medium text-slate-900">{formatEmploymentType(job.employment_type)}</div>
                    </div>
                    <div>
                      <span className="text-slate-500">Experience:</span>
                      <div className="font-medium text-slate-900">{job.experience || '-'}</div>
                    </div>
                  <div>
                    <span className="text-slate-500">Salary:</span>
                    <div className="font-medium text-slate-900">
                      {job.salary_min || job.salary_max 
                        ? `${job.salary_min || '-'}${job.salary_min && job.salary_max ? ' - ' : ''}${job.salary_max || '-'}` 
                        : '-'}
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-500">Posted Date:</span>
                    <div className="font-medium text-slate-900">
                      {formatDate(job.posted_date)}
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-500">Created:</span>
                    <div className="font-medium text-slate-900">
                      {formatDate(job.created_at)}
                    </div>
                  </div>
                  {job.company_domain && (
                    <div>
                      <span className="text-slate-500">Company Domain:</span>
                      <div className="font-medium text-slate-900">{job.company_domain}</div>
                    </div>
                  )}
                </div>

              {job.ai_core_responsibilities && (
                <div>
                  <h4 className="mb-2 text-sm font-medium text-slate-700">Core Responsibilities</h4>
                  <div className="prose prose-sm max-w-none text-slate-600 mb-4">
                    <ReactMarkdown>{job.ai_core_responsibilities}</ReactMarkdown>
                  </div>
                </div>
              )}

              {job.ai_requirements_summary && (
                <div>
                  <h4 className="mb-2 text-sm font-medium text-slate-700">Requirements Summary</h4>
                  <div className="prose prose-sm max-w-none text-slate-600">
                    <ReactMarkdown>{job.ai_requirements_summary}</ReactMarkdown>
                  </div>
                </div>
              )}

              {job.job_url && (
                <a href={job.job_url} target="_blank" rel="noopener noreferrer">
                  <Button>
                    <ExternalLink className="mr-2 h-4 w-4" />
                    View Original Posting
                  </Button>
                </a>
              )}

                {job.job_url && (
                  <a href={job.job_url} target="_blank" rel="noopener noreferrer">
                    <Button>
                      <ExternalLink className="mr-2 h-4 w-4" />
                      View Original Posting
                    </Button>
                  </a>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Metadata</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4 text-sm">
                <div>
                  <span className="text-slate-500">Job ID:</span>
                  <div className="font-mono text-slate-900">{job.id}</div>
                </div>
                <div>
                  <span className="text-slate-500">External ID:</span>
                  <div className="font-mono text-slate-900">{job.external_id}</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {job.enriched_data && Object.keys(job.enriched_data).length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Enriched Data</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 text-sm">
                  {Object.entries(job.enriched_data).map(([key, value]) => (
                    <div key={key}>
                      <span className="text-slate-500">{key}:</span>
                      <div className="text-slate-900">
                        {typeof value === 'object'
                          ? JSON.stringify(value)
                          : String(value)}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
