'use client';

import React, { useState, useRef } from 'react';
import Image from 'next/image';
import { useCredits } from './CreditsProvider';
import { removeImageBackgroundAction } from '@/app/actions/imageActions';
import { toast } from 'sonner';
import { 
  UploadCloud, ImageIcon, RefreshCw, Download, 
  Trash2, Sparkles, Loader2, Maximize2 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

// Quick samples to let users test instantly
const SAMPLE_IMAGES = [
  {
    name: 'Portrait',
    url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80',
    type: 'image/jpeg',
  },
  {
    name: 'Sneaker',
    url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&auto=format&fit=crop&q=80',
    type: 'image/jpeg',
  },
  {
    name: 'Tech Gadget',
    url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop&q=80',
    type: 'image/jpeg',
  }
];

export default function UploadWorkspace() {
  const { credits, refreshCredits, deductCredit } = useCredits();
  
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  
  const [processing, setProcessing] = useState<boolean>(false);
  const [loadingStep, setLoadingStep] = useState<string>('');
  
  const [result, setResult] = useState<{
    originalUrl: string;
    processedUrl: string;
    jobId: string;
  } | null>(null);

  const [dragActive, setDragActive] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // File Handlers
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setupFile(e.target.files[0]);
    }
  };

  const setupFile = (file: File) => {
    // Limits: JPG, PNG, WEBP, <= 5MB
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
      toast.error('Unsupported file format. Please upload JPG, PNG, or WEBP.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size exceeds 5MB limit.');
      return;
    }

    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setResult(null);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setupFile(e.dataTransfer.files[0]);
    }
  };

  // Run Sample image
  const handleSampleSelect = async (sample: typeof SAMPLE_IMAGES[0]) => {
    try {
      setLoadingStep('Fetching sample...');
      setProcessing(true);
      const res = await fetch(sample.url);
      const blob = await res.blob();
      const file = new File([blob], `${sample.name.toLowerCase()}.jpg`, { type: sample.type });
      setupFile(file);
      setProcessing(false);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load sample image.');
      setProcessing(false);
    }
  };

  // Background Removal Trigger
  const processImage = async () => {
    if (!selectedFile) return;
    if (credits < 1) {
      toast.error('You do not have enough credits. Please purchase top-ups.');
      return;
    }

    setProcessing(true);
    setLoadingStep('Uploading original image...');
    
    const formData = new FormData();
    formData.append('image', selectedFile);

    try {
      setLoadingStep('AI background removal in progress...');
      const res = await removeImageBackgroundAction(formData);

      if (res.success && res.data) {
        setResult(res.data);
        deductCredit();
        await refreshCredits();
        toast.success('Background removed successfully! 1 credit used.');
      } else {
        toast.error(res.error || 'Something went wrong during processing.');
      }
    } catch (err: any) {
      console.error(err);
      toast.error('Internal server error occurred.');
    } finally {
      setProcessing(false);
      setLoadingStep('');
    }
  };

  const triggerSelect = () => {
    fileInputRef.current?.click();
  };

  const resetWorkspace = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setResult(null);
  };

  const handleDownload = async () => {
    if (!result?.processedUrl) return;
    try {
      const response = await fetch(result.processedUrl);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `bgremoved_${selectedFile?.name.split('.')[0] || 'image'}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch (err) {
      toast.error('Failed to download image. Please try saving it manually.');
    }
  };

  return (
    <Card className="border-slate-800 bg-slate-900/30 backdrop-blur rounded-2xl shadow-xl">
      <CardContent className="p-6">
        
        {/* Workspace views */}
        <AnimatePresence mode="wait">
          {!previewUrl && (
            <motion.div
              key="uploader"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex flex-col gap-6"
            >
              {/* Drag/Drop Zone */}
              <div
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                onClick={triggerSelect}
                className={`relative border-2 border-dashed rounded-2xl p-12 text-center flex flex-col items-center justify-center cursor-pointer transition-all duration-200 min-h-[300px] group ${
                  dragActive 
                    ? 'border-indigo-500 bg-indigo-500/5' 
                    : 'border-slate-800 bg-slate-950/30 hover:border-slate-700 hover:bg-slate-950/50'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={handleFileChange}
                />

                <div className="h-14 w-14 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center mb-4 text-slate-400 group-hover:scale-110 transition-transform group-hover:text-indigo-400">
                  <UploadCloud className="h-7 w-7" />
                </div>
                
                <h3 className="text-base font-bold text-slate-200">
                  Drag & drop image here
                </h3>
                <p className="text-xs text-slate-500 mt-1.5">
                  or click to select file from device
                </p>
                <p className="text-[10px] text-slate-600 mt-4">
                  Supports JPG, PNG, WEBP. Max size 5MB.
                </p>
              </div>

              {/* Samples Section */}
              <div className="flex flex-col gap-3">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Or try one of these samples:
                </span>
                <div className="grid grid-cols-3 gap-4">
                  {SAMPLE_IMAGES.map((sample, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSampleSelect(sample)}
                      disabled={processing}
                      className="relative aspect-video rounded-xl overflow-hidden border border-slate-800 hover:border-indigo-500/50 bg-slate-950 text-left transition-all active:scale-95 group"
                    >
                      <Image
                        src={sample.url}
                        alt={sample.name}
                        fill
                        sizes="(max-width: 768px) 45vw, 20vw"
                        className="object-cover object-center group-hover:scale-105 transition-transform"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent flex items-end p-2.5">
                        <span className="text-xs font-bold text-slate-200">
                          {sample.name}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {previewUrl && (
            <motion.div
              key="workspace"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col gap-6"
            >
              {/* Preview panels */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                {/* original */}
                <div className="flex flex-col gap-2">
                  <span className="text-xs font-bold text-slate-400">Original Image</span>
                  <div className="relative aspect-square rounded-xl overflow-hidden border border-slate-800 bg-slate-950">
                    <Image
                      src={previewUrl}
                      alt="Original image"
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-contain"
                    />
                  </div>
                </div>

                {/* output */}
                <div className="flex flex-col gap-2">
                  <span className="text-xs font-bold text-slate-400">Result</span>
                  
                  <div className="relative aspect-square rounded-xl overflow-hidden border border-slate-800 bg-checkerboard flex items-center justify-center">
                    {processing ? (
                      <div className="flex flex-col items-center gap-3 text-slate-400">
                        <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
                        <span className="text-xs font-medium animate-pulse">
                          {loadingStep}
                        </span>
                      </div>
                    ) : result ? (
                      <Image
                        src={result.processedUrl}
                        alt="Transparent result"
                        fill
                        sizes="(max-width: 768px) 100vw, 50vw"
                        className="object-contain"
                      />
                    ) : (
                      <div className="flex flex-col items-center gap-2 text-slate-500">
                        <Sparkles className="h-6 w-6" />
                        <span className="text-xs">Click "Remove Background" to see results</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Workspace Action Buttons */}
              <div className="flex items-center justify-between border-t border-slate-800 pt-6">
                <Button
                  onClick={resetWorkspace}
                  variant="ghost"
                  disabled={processing}
                  className="rounded-xl border border-slate-800 text-slate-400 hover:text-white"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Clear Workspace
                </Button>

                <div className="flex items-center gap-3">
                  {!result ? (
                    <Button
                      onClick={processImage}
                      disabled={processing || credits < 1}
                      className="rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold hover:from-indigo-500 hover:to-purple-500 shadow-lg shadow-indigo-500/20 active:scale-95"
                    >
                      {processing ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Processing...
                        </>
                      ) : (
                        <>
                          <Sparkles className="mr-2 h-4 w-4" />
                          Remove Background (1 Credit)
                        </>
                      )}
                    </Button>
                  ) : (
                    <Button
                      onClick={handleDownload}
                      className="rounded-xl bg-indigo-600 text-white hover:bg-indigo-500 font-bold active:scale-95 shadow-lg shadow-indigo-500/25"
                    >
                      <Download className="mr-2 h-4 w-4" />
                      Download PNG
                    </Button>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </CardContent>
    </Card>
  );
}
