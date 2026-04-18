'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback } from 'react';
import { Input, Select } from './ui/Input';
import { Button } from './ui/Button';
import { X, Eye, EyeOff } from 'lucide-react';
import type { SortBy, Order } from '@/types';

interface FiltersBarProps {
  totalResults: number;
}

const SORT_OPTIONS = [
  { value: 'posted_date', label: 'Posted Date' },
  { value: 'title', label: 'Title' },
  { value: 'company_name', label: 'Company' },
];

const ORDER_OPTIONS = [
  { value: 'desc', label: 'Descending' },
  { value: 'asc', label: 'Ascending' },
];

const LIMIT_OPTIONS = [
  { value: '10', label: '10 per page' },
  { value: '25', label: '25 per page' },
  { value: '50', label: '50 per page' },
  { value: '100', label: '100 per page' },
];

const WORK_TYPE_OPTIONS = [
  { value: '', label: 'All Work Types' },
  { value: 'onsite', label: 'On-site' },
  { value: 'remote', label: 'Remote' },
  { value: 'hybrid', label: 'Hybrid' },
];

export function FiltersBar({ totalResults }: FiltersBarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const getParam = (key: string) => searchParams.get(key) || '';

  const updateFilters = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
      params.set('skip', '0');
      router.push(`/?${params.toString()}`);
    },
    [router, searchParams]
  );

  const resetFilters = useCallback(() => {
    router.push('/');
  }, [router]);

  const hasFilters = getParam('company') || getParam('title') || getParam('location') 
    || getParam('work_type') || getParam('posted_date');

  const showViewed = getParam('show_viewed') !== 'false';

  return (
    <div className="space-y-4 rounded-lg border border-slate-200 bg-white p-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Input
          placeholder="Search by title..."
          value={getParam('title')}
          onChange={(e) => updateFilters('title', e.target.value)}
        />
        <Input
          placeholder="Search by company..."
          value={getParam('company')}
          onChange={(e) => updateFilters('company', e.target.value)}
        />
        <Input
          placeholder="Search by location..."
          value={getParam('location')}
          onChange={(e) => updateFilters('location', e.target.value)}
        />
        <div className="flex items-center gap-2">
          <span className="text-sm text-slate-600 whitespace-nowrap">Posted:</span>
          <Input
            type="date"
            value={getParam('posted_date')}
            onChange={(e) => updateFilters('posted_date', e.target.value)}
            className="flex-1"
          />
          {getParam('posted_date') && (
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => updateFilters('posted_date', '')}
              className="p-1 h-8 w-8"
            >
              <X className="h-3 w-3" />
            </Button>
          )}
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Select
          value={getParam('work_type') || ''}
          options={WORK_TYPE_OPTIONS}
          onChange={(e) => updateFilters('work_type', e.target.value)}
        />
        <Select
          value={getParam('sort_by') || 'posted_date'}
          options={SORT_OPTIONS}
          onChange={(e) => updateFilters('sort_by', e.target.value)}
        />
        <Select
          value={getParam('order') || 'desc'}
          options={ORDER_OPTIONS}
          onChange={(e) => updateFilters('order', e.target.value)}
        />
        <Select
          value={getParam('limit') || '50'}
          options={LIMIT_OPTIONS}
          onChange={(e) => updateFilters('limit', e.target.value)}
        />
        <Button
          variant={showViewed ? 'secondary' : 'outline'}
          size="sm"
          onClick={() => updateFilters('show_viewed', showViewed ? 'false' : 'true')}
          className="flex items-center gap-2"
        >
          {showViewed ? (
            <>
              <EyeOff className="h-4 w-4" />
              Hide Viewed
            </>
          ) : (
            <>
              <Eye className="h-4 w-4" />
              Show Viewed
            </>
          )}
        </Button>
      </div>
      <div className="flex items-center justify-between">
        <div className="text-sm text-slate-500">
          Found <span className="font-medium">{totalResults}</span> jobs
        </div>
        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={resetFilters}>
            <X className="mr-1 h-4 w-4" />
            Reset filters
          </Button>
        )}
      </div>
    </div>
  );
}
