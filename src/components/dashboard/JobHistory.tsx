'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import { getUserJobsAction, deleteJobAction, retryJobAction } from '@/app/actions/imageActions';
import { toast } from 'sonner';
import { 
  Download, Trash2, Calendar, Clock, 
  ExternalLink, ImageIcon, ArrowLeft, ArrowRight, Loader2,
  Search, SlidersHorizontal, RefreshCw, Eye
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import BeforeAfterSlider from '../landing/BeforeAfterSlider';

export default function JobHistory() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [retryingId, setRetryingId] = useState<string | null>(null);
  
  // Search and Sort
  const [searchVal, setSearchVal] = useState<string>('');
  const [sortBy, setSortBy] = useState<'date_desc' | 'date_asc' | 'duration_fast' | 'duration_slow'>('date_desc');

  // Compare Modal
  const [compareJob, setCompareJob] = useState<any | null>(null);

  // Pagination
  const [page, setPage] = useState<number>(1);
  const [totalCount, setTotalCount] = useState<number>(0);
  const LIMIT = 6;

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getUserJobsAction(page, LIMIT, searchVal, sortBy);
      if (res.success && res.data) {
        setJobs(res.data.jobs);
        setTotalCount(res.data.totalCount);
      } else {
        toast.error(res.error || 'Failed to fetch history');
      }
    } catch (err) {
      console.error(err);
      toast.error('Error fetching jobs history');
    } finally {
      setLoading(false);
    }
  }, [page, searchVal, sortBy]);

  // Trigger search with debounce
  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      setPage(1); // Reset page on query search
      fetchJobs();
    }, 450);

    return () => clearTimeout(delayDebounce);
  }, [searchVal]);

  // Fetch when sort changes
  useEffect(() => {
    setPage(1);
    fetchJobs();
  }, [sortBy]);

  // Fetch on page changes
  useEffect(() => {
    fetchJobs();
  }, [page]);

  const handleDelete = async (jobId: string) => {
    if (!confirm('Are you sure you want to delete this job? This will remove files permanently.')) return;
    
    setDeletingId(jobId);
    try {
      const res = await deleteJobAction(jobId);
      if (res.success) {
        toast.success('Job deleted successfully');
        if (jobs.length === 1 && page > 1) {
          setPage(page - 1);
        } else {
          await fetchJobs();
        }
      } else {
        toast.error(res.error || 'Failed to delete job');
      }
    } catch (err) {
      console.error(err);
      toast.error('Error deleting job');
    } finally {
      setDeletingId(null);
    }
  };

  const handleRetry = async (jobId: string) => {
    setRetryingId(jobId);
    const retryToast = toast.loading('Retrying background removal...');
    
    try {
      const res = await retryJobAction(jobId);
      if (res.success) {
        toast.dismiss(retryToast);
        toast.success('Cutout completed successfully!');
        await fetchJobs();
      } else {
        toast.dismiss(retryToast);
        toast.error(res.error || 'Retry processing failed.');
        await fetchJobs(); // Refresh to show updated failure status
      }
    } catch (err) {
      toast.dismiss(retryToast);
      toast.error('Error occurred during retry processing.');
    } finally {
      setRetryingId(null);
    }
  };

  const handleDownload = async (url: string, filename: string) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `bgremoved_${filename.slice(0, 8)}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch (err) {
      toast.error('Download failed. Save image manually.');
    }
  };

  const totalPages = Math.ceil(totalCount / LIMIT);

  return (
    <div className="flex flex-col gap-6">
      
      {/* Search & Sort Filters Top Bar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white dark:bg-slate-900/10 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 backdrop-blur-sm">
        
        {/* Search input */}
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Search original images..."
            value={searchVal}
            onChange={(e) => setSearchVal(e.target.value)}
            className="pl-9 rounded-xl border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus-visible:ring-indigo-500 text-sm h-10"
          />
        </div>

        {/* Sort select dropdown */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <SlidersHorizontal className="h-4 w-4 text-slate-400" />
          <select
            value={sortBy}
            onChange={(e: any) => setSortBy(e.target.value)}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 focus:outline-none focus:border-indigo-500 h-10 w-full sm:w-44"
          >
            <option value="date_desc">Newest First</option>
            <option value="date_asc">Oldest First</option>
            <option value="duration_fast">Fastest Run</option>
            <option value="duration_slow">Slowest Run</option>
          </select>
        </div>
      </div>

      {/* Loading Skeletons */}
      {loading && jobs.length === 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/10">
              <CardContent className="p-4 flex flex-col gap-4">
                <Skeleton className="w-full aspect-video rounded-xl bg-slate-200 dark:bg-slate-800" />
                <div className="space-y-2">
                  <Skeleton className="h-4 w-2/3 bg-slate-200 dark:bg-slate-800" />
                  <Skeleton className="h-3 w-1/3 bg-slate-200 dark:bg-slate-800" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : jobs.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-16 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900/10 text-center">
          <ImageIcon className="h-10 w-10 text-slate-400 mb-3" />
          <h3 className="text-base font-semibold text-slate-500 dark:text-slate-300">No images matched search</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-xs">
            Try clearing your search query or upload a new portrait in the Workspace.
          </p>
        </div>
      ) : (
        /* Grid Display */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence mode="popLayout">
            {jobs.map((job) => (
              <motion.div
                key={job.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2 }}
              >
                <Card className="border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/20 backdrop-blur rounded-2xl overflow-hidden hover:border-slate-300 dark:hover:border-slate-700 transition-all flex flex-col justify-between h-full shadow-sm">
                  {/* Image Previews */}
                  <div className="relative aspect-video w-full bg-slate-100 dark:bg-slate-950 flex border-b border-slate-200 dark:border-slate-800">
                    {/* Left: Original */}
                    <div className="relative w-1/2 h-full border-r border-slate-200 dark:border-slate-900 overflow-hidden">
                      <Image
                        src={job.original_image_url}
                        alt="Original thumbnail"
                        fill
                        sizes="(max-width: 768px) 30vw, 15vw"
                        className="object-cover"
                      />
                      <div className="absolute top-2 left-2 bg-slate-900/80 px-2 py-0.5 rounded-full text-[9px] text-slate-300 border border-slate-800">
                        Orig
                      </div>
                    </div>

                    {/* Right: Processed */}
                    <div className="relative w-1/2 h-full bg-checkerboard overflow-hidden flex items-center justify-center">
                      {job.status === 'COMPLETED' && job.processed_image_url ? (
                        <>
                          <Image
                            src={job.processed_image_url}
                            alt="Processed cutout"
                            fill
                            sizes="(max-width: 768px) 30vw, 15vw"
                            className="object-cover"
                          />
                          <div className="absolute top-2 right-2 bg-indigo-600/90 px-2 py-0.5 rounded-full text-[9px] text-white border border-indigo-500">
                            Cutout
                          </div>
                        </>
                      ) : job.status === 'FAILED' ? (
                        <div className="flex flex-col items-center justify-center p-2 text-center text-red-500 text-[10px] font-bold">
                          <span>Processing Failed</span>
                          {job.error_details && (
                            <span className="text-[8px] font-medium text-slate-400 mt-1 line-clamp-2">
                              {job.error_details}
                            </span>
                          )}
                        </div>
                      ) : (
                        <div className="flex items-center justify-center text-slate-500 dark:text-slate-400 text-xs">
                          <Loader2 className="h-4 w-4 animate-spin inline text-indigo-500 mr-1.5" />
                          Processing
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Card Content details */}
                  <CardContent className="p-4 flex-1 flex flex-col justify-between gap-4 bg-slate-50/20 dark:bg-slate-950/20">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                        <Calendar className="h-3.5 w-3.5" />
                        <span>{new Date(job.created_at).toLocaleDateString()}</span>
                      </div>

                      <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                        <Clock className="h-3.5 w-3.5" />
                        <span>
                          {job.duration_ms ? `${(job.duration_ms / 1000).toFixed(1)}s processing` : 'N/A'}
                        </span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-between gap-2 border-t border-slate-200 dark:border-slate-900 pt-3">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(job.id)}
                        disabled={deletingId === job.id}
                        className="text-red-500 hover:text-red-400 hover:bg-red-500/10 rounded-xl"
                      >
                        {deletingId === job.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="h-4 w-4" />
                        )}
                      </Button>

                      {job.status === 'COMPLETED' && job.processed_image_url && (
                        <div className="flex gap-1.5">
                          {/* Compare button opens modal */}
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCompareJob(job)}
                            className="rounded-xl border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 h-8"
                          >
                            <Eye className="h-3.5 w-3.5 mr-1" />
                            Compare
                          </Button>

                          <a
                            href={job.processed_image_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:border dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
                            title="Open cutout in new tab"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                          
                          <Button
                            size="sm"
                            onClick={() => handleDownload(job.processed_image_url, job.id)}
                            className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold h-8 text-xs active:scale-95"
                          >
                            <Download className="h-3.5 w-3.5 mr-1" />
                            Download
                          </Button>
                        </div>
                      )}

                      {/* Retry option for failed tasks */}
                      {job.status === 'FAILED' && (
                        <Button
                          size="sm"
                          onClick={() => handleRetry(job.id)}
                          disabled={retryingId === job.id}
                          className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold h-8 text-xs active:scale-95"
                        >
                          {retryingId === job.id ? (
                            <>
                              <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" />
                              Retrying
                            </>
                          ) : (
                            <>
                              <RefreshCw className="h-3.5 w-3.5 mr-1" />
                              Retry
                            </>
                          )}
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 border-t border-slate-200 dark:border-slate-900 pt-6">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/10 text-slate-400 hover:text-white rounded-xl"
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            Previous
          </Button>

          <span className="text-xs text-slate-500 font-semibold">
            Page {page} of {totalPages}
          </span>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/10 text-slate-400 hover:text-white rounded-xl"
          >
            Next
            <ArrowRight className="h-4 w-4 ml-1" />
          </Button>
        </div>
      )}

      {/* DYNAMIC COMPARE DIALOG */}
      <Dialog open={compareJob !== null} onOpenChange={(open) => !open && setCompareJob(null)}>
        <DialogContent className="max-w-4xl border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/95 p-4 rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-sm font-semibold text-slate-500 dark:text-slate-400">
              Cutout Comparison Preview
            </DialogTitle>
          </DialogHeader>
          {compareJob && (
            <div className="py-2">
              <BeforeAfterSlider 
                originalSrc={compareJob.original_image_url} 
                processedSrc={compareJob.processed_image_url} 
              />
            </div>
          )}
        </DialogContent>
      </Dialog>

    </div>
  );
}
