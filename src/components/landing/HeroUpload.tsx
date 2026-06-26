'use client';

import React, { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Upload, FileImage, Sparkles, ArrowRight, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function HeroUpload() {
  const router = useRouter();
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'scanning' | 'ready'>('idle');
  const fileInputRef = useRef<HTMLInputElement>(null);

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
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = (selectedFile: File) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(selectedFile.type)) {
      alert('Please upload a JPG, PNG, or WEBP image.');
      return;
    }
    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
    setStatus('scanning');

    // Simulate AI scanning animation
    setTimeout(() => {
      setStatus('ready');
    }, 2800);
  };

  const handleCTAClick = () => {
    router.push('/sign-up');
  };

  const resetUploader = (e: React.MouseEvent) => {
    e.stopPropagation();
    setFile(null);
    setPreview(null);
    setStatus('idle');
  };

  return (
    <div className="w-full max-w-xl mx-auto">
      <div 
        className={`relative rounded-3xl overflow-hidden border transition-all duration-300 ${
          dragActive 
            ? 'border-blue-600 bg-blue-50/5 shadow-lg shadow-blue-500/5' 
            : 'border-zinc-800 bg-zinc-950/50 backdrop-blur-xl hover:border-zinc-700'
        }`}
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={() => status === 'idle' && fileInputRef.current?.click()}
      >
        <input 
          ref={fileInputRef}
          type="file" 
          className="hidden" 
          accept="image/jpeg,image/png,image/webp"
          onChange={handleChange}
        />

        <AnimatePresence mode="wait">
          {status === 'idle' && (
            <motion.div 
              key="idle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="p-10 text-center flex flex-col items-center justify-center cursor-pointer min-h-[260px] group"
            >
              <div className="h-12 w-12 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-400 group-hover:text-blue-500 group-hover:border-blue-500/50 transition-all duration-300 mb-4">
                <Upload className="h-5 w-5" />
              </div>
              <h3 className="text-sm font-semibold text-zinc-200">
                Drag and drop your image here
              </h3>
              <p className="text-xs text-zinc-500 mt-1">
                or click to browse from your device
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-2 text-[10px] text-zinc-500">
                <span className="bg-zinc-900 px-2 py-1 rounded-md border border-zinc-800">JPG</span>
                <span className="bg-zinc-900 px-2 py-1 rounded-md border border-zinc-800">PNG</span>
                <span className="bg-zinc-900 px-2 py-1 rounded-md border border-zinc-800">WEBP</span>
                <span className="bg-zinc-900 px-2 py-1 rounded-md border border-zinc-800">Up to 5MB</span>
              </div>
            </motion.div>
          )}

          {status === 'scanning' && preview && (
            <motion.div 
              key="scanning"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="relative p-6 flex flex-col items-center justify-center min-h-[260px]"
            >
              <div className="relative w-full max-w-[280px] aspect-square rounded-2xl overflow-hidden border border-zinc-800">
                <img 
                  src={preview} 
                  alt="Scanning" 
                  className="w-full h-full object-cover filter brightness-75"
                />
                {/* Blue scan laser line */}
                <motion.div 
                  initial={{ top: '0%' }}
                  animate={{ top: '100%' }}
                  transition={{ 
                    repeat: Infinity, 
                    duration: 1.4, 
                    ease: "easeInOut" 
                  }}
                  className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-blue-500 to-transparent shadow-[0_0_8px_#2563eb]"
                />
              </div>
              <div className="mt-4 flex flex-col items-center gap-1.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-blue-400">
                  <span className="h-2 w-2 rounded-full bg-blue-500 animate-ping" />
                  Analyzing image contours...
                </div>
                <span className="text-[10px] text-zinc-500">AI subject detection engine active</span>
              </div>
            </motion.div>
          )}

          {status === 'ready' && preview && (
            <motion.div 
              key="ready"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="p-6 flex flex-col sm:flex-row gap-6 items-center min-h-[260px]"
            >
              {/* Image Preview with overlay */}
              <div className="relative w-44 h-44 rounded-2xl overflow-hidden border border-zinc-800 bg-zinc-950 flex-shrink-0">
                <img 
                  src={preview} 
                  alt="Ready preview" 
                  className="w-full h-full object-cover"
                />
                
                {/* Simulating a smart bounding detector path */}
                <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100">
                  <motion.rect 
                    x="15" y="15" width="70" height="70" 
                    rx="8"
                    fill="none" 
                    stroke="#2563eb" 
                    strokeWidth="1.5"
                    strokeDasharray="4 3"
                    initial={{ strokeDashoffset: 0 }}
                    animate={{ strokeDashoffset: 10 }}
                    transition={{ repeat: Infinity, ease: "linear", duration: 4 }}
                  />
                </svg>

                <div className="absolute top-2 left-2 bg-blue-600/90 text-[9px] font-bold text-white px-2 py-0.5 rounded-full border border-blue-500 flex items-center gap-1">
                  <CheckCircle2 className="h-2.5 w-2.5" />
                  Subject Detected
                </div>
              </div>

              {/* Action content */}
              <div className="flex-1 flex flex-col items-center sm:items-start text-center sm:text-left gap-4">
                <div>
                  <h4 className="text-sm font-bold text-zinc-100 flex items-center justify-center sm:justify-start gap-1.5">
                    <Sparkles className="h-4 w-4 text-blue-400" />
                    AI HD Cutout Isolated
                  </h4>
                  <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                    The background can be removed instantly. Log in or create a free account to download the transparent file.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row w-full gap-2 mt-2">
                  <button
                    onClick={handleCTAClick}
                    className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white py-3 transition-colors active:scale-95 shadow-lg shadow-blue-500/20"
                  >
                    Remove Background Free
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={resetUploader}
                    className="rounded-xl border border-zinc-800 hover:border-zinc-700 bg-zinc-900 text-xs font-bold text-zinc-400 hover:text-zinc-200 px-4 py-3 transition-colors active:scale-95"
                  >
                    Reset
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
