'use client';

import { useState, useRef } from 'react';
import { Upload, FileText, Trash2, Star, Check } from 'lucide-react';
import { useResumes } from '@/hooks/useResumes';
import { Button } from './ui/Button';
import { Badge } from './ui/Badge';

interface ResumeManagerProps {
  onSelectResume?: (resumeId: number) => void;
  selectedResumeId?: number | null;
  showMatchButton?: boolean;
  jobId?: number;
}

export function ResumeManager({ 
  onSelectResume, 
  selectedResumeId,
  showMatchButton = false,
  jobId 
}: ResumeManagerProps) {
  const { resumes, isLoading, uploadResume, deleteResume, setDefaultResume } = useResumes();
  const [isUploading, setIsUploading] = useState(false);
  const [isMatching, setIsMatching] = useState(false);
  const [matchResult, setMatchResult] = useState<{ grade: string; reason: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const arrayBuffer = await file.arrayBuffer();
      const bytes = new Uint8Array(arrayBuffer);
      let binary = '';
      for (let i = 0; i < bytes.byteLength; i++) {
        binary += String.fromCharCode(bytes[i]);
      }
      const base64 = btoa(binary);
      await uploadResume(file.name, base64);
    } catch (err) {
      console.error('Failed to upload resume:', err);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleMatch = async () => {
    if (!selectedResumeId || !jobId) return;
    
    setIsMatching(true);
    setMatchResult(null);
    try {
      const { resumeApi } = await import('@/lib/api');
      const result = await resumeApi.match(selectedResumeId, jobId);
      setMatchResult(result);
    } catch (err) {
      console.error('Failed to match resume:', err);
    } finally {
      setIsMatching(false);
    }
  };

  const getGradeColor = (grade: string) => {
    switch (grade.toUpperCase()) {
      case 'A': return 'bg-green-100 text-green-700';
      case 'B': return 'bg-lime-100 text-lime-700';
      case 'C': return 'bg-yellow-100 text-yellow-700';
      case 'D': return 'bg-orange-100 text-orange-700';
      case 'F': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  if (isLoading) {
    return <div className="text-sm text-slate-500">Loading resumes...</div>;
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-slate-700">My Resumes</span>
        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".txt,.md,.pdf,.doc,.docx"
            onChange={handleFileSelect}
            className="hidden"
          />
          <Button
            variant="outline"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
          >
            <Upload className="h-4 w-4 mr-1" />
            {isUploading ? 'Uploading...' : 'Upload'}
          </Button>
        </div>
      </div>

      {resumes.length === 0 ? (
        <p className="text-sm text-slate-500">No resumes uploaded yet.</p>
      ) : (
        <div className="space-y-2">
          {resumes.map((resume) => (
            <div
              key={resume.id}
              className={`flex items-center justify-between p-2 rounded-md border ${
                selectedResumeId === resume.id 
                  ? 'border-slate-500 bg-slate-50' 
                  : 'border-slate-200'
              }`}
            >
              <div 
                className="flex items-center gap-2 flex-1 cursor-pointer"
                onClick={() => onSelectResume?.(resume.id)}
              >
                <FileText className="h-4 w-4 text-slate-400" />
                <span className="text-sm text-slate-700">{resume.file_name}</span>
                {resume.is_default && (
                  <Badge variant="success" className="text-xs">Default</Badge>
                )}
                {selectedResumeId === resume.id && (
                  <Check className="h-4 w-4 text-slate-600" />
                )}
              </div>
              <div className="flex items-center gap-1">
                {!resume.is_default && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setDefaultResume(resume.id)}
                    className="p-1"
                  >
                    <Star className="h-3 w-3 text-slate-400" />
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => deleteResume(resume.id)}
                  className="p-1"
                >
                  <Trash2 className="h-3 w-3 text-red-400" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showMatchButton && selectedResumeId && jobId && (
        <div className="pt-2 border-t border-slate-200">
          <Button
            variant="primary"
            size="sm"
            onClick={handleMatch}
            disabled={isMatching}
            className="w-full"
          >
            {isMatching ? 'Analyzing...' : 'Match Resume to Job'}
          </Button>
          
          {matchResult && (
            <div className="mt-2 p-3 rounded-md bg-slate-50 border border-slate-200">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-slate-700">Match Grade:</span>
                <span className={`px-2 py-1 rounded font-bold ${getGradeColor(matchResult.grade)}`}>
                  {matchResult.grade}
                </span>
              </div>
              {matchResult.grade !== 'A' && (
                <div className="mt-2">
                  <span className="text-sm font-medium text-slate-700">Reason: </span>
                  <span className="text-sm text-slate-600">{matchResult.reason}</span>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
