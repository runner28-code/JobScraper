'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback } from 'react';
import { Button } from './ui/Button';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  skip: number;
  limit: number;
  total: number;
}

export function Pagination({ skip, limit, total }: PaginationProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentPage = Math.floor(skip / limit) + 1;
  const totalPages = Math.ceil(total / limit);
  const hasNext = skip + limit < total;
  const hasPrev = skip > 0;

  const goToPage = useCallback(
    (newSkip: number) => {
      const params = new URLSearchParams(searchParams.toString());
      params.set('skip', String(newSkip));
      router.push(`/?${params.toString()}`);
    },
    [router, searchParams]
  );

  const formatRange = () => {
    const start = skip + 1;
    const end = Math.min(skip + limit, total);
    return `${start}-${end} of ${total}`;
  };

  return (
    <div className="flex items-center justify-between">
      <div className="text-sm text-slate-500">{formatRange()}</div>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => goToPage(skip - limit)}
          disabled={!hasPrev}
        >
          <ChevronLeft className="h-4 w-4" />
          Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => goToPage(skip + limit)}
          disabled={!hasNext}
        >
          Next
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}