'use client';

import { useHealth } from '@/hooks/useApi';
import { Badge } from './Badge';
import { AlertCircle, CheckCircle, Loader2 } from 'lucide-react';

export function HealthIndicator() {
  const { data, isLoading, isError } = useHealth();

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 text-sm text-slate-500">
        <Loader2 className="h-4 w-4 animate-spin" />
        <span>Checking...</span>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <Badge variant="danger">
        <AlertCircle className="mr-1 h-3 w-3" />
        Unavailable
      </Badge>
    );
  }

  const isHealthy = data.status === 'ok' && data.database === 'ok';

  return (
    <div className="flex items-center gap-2">
      <Badge variant={isHealthy ? 'success' : 'warning'}>
        {isHealthy ? (
          <CheckCircle className="mr-1 h-3 w-3" />
        ) : (
          <AlertCircle className="mr-1 h-3 w-3" />
        )}
        API: {data.status}
      </Badge>
      <Badge variant={data.database === 'ok' ? 'success' : 'warning'}>
        DB: {data.database}
      </Badge>
    </div>
  );
}