import Link from 'next/link';
import { auth } from '@clerk/nextjs/server';
import BeforeAfterSlider from '@/components/landing/BeforeAfterSlider';
import HeroUpload from '@/components/landing/HeroUpload';
import { 
  Sparkles, Zap, Shield, Image as ImageIcon, Heart, 
  ArrowRight, Layers, FileImage, MousePointerClick, 
  HelpCircle, ChevronRight, Check
} from 'lucide-react';

export default async function Home() {
  const { userId } = await auth();

  return (
    <div className="relative min-h-screen bg-black text-zinc-100 overflow-hidden font-sans selection:bg-blue-600 selection:text-white">
      
      {/* Subtle Apple-style background radial ambient glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[550px] bg-gradient-to-b from-blue-500/5 via-transparent to-transparent blur-3xl pointer-events-none -z-10" />

      {/* Header */}
      <header className="sticky top-0 z-40 w-full border-b border-zinc-900 bg-black/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto flex h-14 items-center justify-between px-4 sm:px-6 lg:px-8">
          
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
              <Sparkles className="h-4 w-4" />
            </div>
            <span className="text-base font-bold tracking-tight text-white">
              BGremover
            </span>
          </div>

          {/* Links */}
          <nav className="hidden md:flex gap-8 text-xs font-semibold text-zinc-400">
            <a href="#features" className="hover:text-zinc-100 transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-zinc-100 transition-colors">How it Works</a>
            <a href="#demo" className="hover:text-zinc-100 transition-colors">Demo</a>
            <a href="#pricing" className="hover:text-zinc-100 transition-colors">Pricing</a>
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-4">
            {userId ? (
              <Link
                href="/dashboard"
                className="flex items-center gap-1.5 rounded-full bg-blue-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-blue-500 transition-colors active:scale-95"
              >
                Go to Dashboard
                <ArrowRight className="h-3 w-3" />
              </Link>
            ) : (
              <>
                <Link
                  href="/sign-in"
                  className="text-xs font-semibold text-zinc-400 hover:text-zinc-100 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  href="/sign-up"
                  className="rounded-full bg-white px-4 py-1.5 text-xs font-bold text-black hover:bg-zinc-200 transition-colors active:scale-95"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        
        {/* Hero Section */}
        <section className="flex flex-col lg:flex-row items-center gap-12 lg:gap-16 mb-28 scroll-mt-24">
          {/* Left Text Column */}
          <div className="flex-1 text-center lg:text-left space-y-6 max-w-xl mx-auto lg:mx-0">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/20 bg-blue-500/5 px-3 py-1 text-xs font-semibold text-blue-400">
              <Sparkles className="h-3.5 w-3.5" />
              Minimalist Background Removal
            </div>
            
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight">
              Remove Backgrounds <br className="hidden sm:inline" />
              in Seconds with AI
            </h1>
            
            <p className="text-sm sm:text-base text-zinc-400 max-w-lg leading-relaxed">
              Upload any image and instantly get a clean transparent PNG. Fast, accurate, and effortless.
            </p>
            
            <div className="flex flex-col sm:flex-row justify-center lg:justify-start gap-3 pt-2">
              <a
                href="#upload-box"
                className="rounded-full bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white px-6 py-3 transition-colors text-center shadow-lg shadow-blue-500/10 active:scale-95"
              >
                Remove Background
              </a>
              <a
                href="#pricing"
                className="rounded-full border border-zinc-800 hover:border-zinc-700 bg-zinc-900/50 text-xs font-bold text-zinc-300 hover:text-white px-6 py-3 transition-colors text-center active:scale-95"
              >
                View Pricing
              </a>
            </div>
          </div>

          {/* Right Upload Area Column */}
          <div id="upload-box" className="flex-1 w-full max-w-lg mx-auto scroll-mt-24">
            <HeroUpload />
          </div>
        </section>

        {/* Trusted By Section */}
        <section className="mb-28 border-t border-zinc-900 pt-10">
          <p className="text-center text-[10px] font-bold uppercase tracking-widest text-zinc-600 mb-6">
            Loved by creators, designers, and developers
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-12 gap-y-6 grayscale opacity-40">
            <span className="text-xs font-black tracking-tight text-zinc-200">Shopify</span>
            <span className="text-xs font-black tracking-tight text-zinc-200">Figma</span>
            <span className="text-xs font-black tracking-tight text-zinc-200">Sketch</span>
            <span className="text-xs font-black tracking-tight text-zinc-200">Webflow</span>
            <span className="text-xs font-black tracking-tight text-zinc-200">Vercel</span>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="mb-28 scroll-mt-20">
          <div className="text-center max-w-xl mx-auto mb-16">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Designed for Pixel-Perfect Isolation
            </h2>
            <p className="text-xs sm:text-sm text-zinc-500 mt-2">
              Advanced computer vision tailored for sharp details, clean hair paths, and transparent exports.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="rounded-2xl border border-zinc-900 bg-zinc-950/40 p-6 flex flex-col gap-4">
              <div className="h-8 w-8 rounded-lg bg-blue-600/10 border border-blue-500/20 flex items-center justify-center text-blue-500">
                <Zap className="h-4.5 w-4.5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-zinc-200">Instant Processing</h3>
                <p className="text-xs text-zinc-500 mt-1.5 leading-relaxed">
                  Get your isolated subject PNG within 5 seconds. Powered by accelerated neural processors.
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-zinc-900 bg-zinc-950/40 p-6 flex flex-col gap-4">
              <div className="h-8 w-8 rounded-lg bg-blue-600/10 border border-blue-500/20 flex items-center justify-center text-blue-500">
                <Layers className="h-4.5 w-4.5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-zinc-200">Hair-level Contours</h3>
                <p className="text-xs text-zinc-500 mt-1.5 leading-relaxed">
                  Captures hair strands, fur, fabric folds, and product contours with studio isolation quality.
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-zinc-900 bg-zinc-950/40 p-6 flex flex-col gap-4">
              <div className="h-8 w-8 rounded-lg bg-blue-600/10 border border-blue-500/20 flex items-center justify-center text-blue-500">
                <Shield className="h-4.5 w-4.5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-zinc-200">Privacy Safeguards</h3>
                <p className="text-xs text-zinc-500 mt-1.5 leading-relaxed">
                  Your source uploads are never shared. Safe, authenticated cloud object pipelines on Supabase.
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-zinc-900 bg-zinc-950/40 p-6 flex flex-col gap-4">
              <div className="h-8 w-8 rounded-lg bg-blue-600/10 border border-blue-500/20 flex items-center justify-center text-blue-500">
                <ImageIcon className="h-4.5 w-4.5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-zinc-200">No Quality Loss</h3>
                <p className="text-xs text-zinc-500 mt-1.5 leading-relaxed">
                  Maintain the high-definition resolution of original portraits and product images.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section id="how-it-works" className="mb-28 scroll-mt-20 border-t border-zinc-900 pt-16">
          <div className="text-center max-w-xl mx-auto mb-16">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Simple, 3-Step Cutouts
            </h2>
            <p className="text-xs sm:text-sm text-zinc-500 mt-2">
              No photoshop tools required. Let our models do the heavy lifting.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {/* Step 1 */}
            <div className="flex flex-col items-center text-center gap-3">
              <div className="h-10 w-10 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-xs font-bold text-zinc-300">
                1
              </div>
              <h3 className="text-sm font-bold text-zinc-200 mt-2">Select Image</h3>
              <p className="text-xs text-zinc-500 leading-relaxed max-w-xs">
                Drag any JPG, PNG, or WEBP file into the upload zone or choose a sample to start.
              </p>
            </div>

            {/* Step 2 */}
            <div className="flex flex-col items-center text-center gap-3">
              <div className="h-10 w-10 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-xs font-bold text-zinc-300">
                2
              </div>
              <h3 className="text-sm font-bold text-zinc-200 mt-2">AI Extraction</h3>
              <p className="text-xs text-zinc-500 leading-relaxed max-w-xs">
                Our vision network isolates the foreground subject and replaces the background in milliseconds.
              </p>
            </div>

            {/* Step 3 */}
            <div className="flex flex-col items-center text-center gap-3">
              <div className="h-10 w-10 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-xs font-bold text-zinc-300">
                3
              </div>
              <h3 className="text-sm font-bold text-zinc-200 mt-2">Download PNG</h3>
              <p className="text-xs text-zinc-500 leading-relaxed max-w-xs">
                Get a transparent cutout PNG with lifetime validity. 5 credits are added free instantly.
              </p>
            </div>
          </div>
        </section>

        {/* Demo/Slider Section */}
        <section id="demo" className="mb-28 scroll-mt-20 border-t border-zinc-900 pt-16">
          <div className="text-center max-w-xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Compare the Detail
            </h2>
            <p className="text-xs sm:text-sm text-zinc-500 mt-2">
              Slide to review original details versus background removal isolation.
            </p>
          </div>
          <div className="max-w-3xl mx-auto">
            <BeforeAfterSlider />
          </div>
        </section>

        {/* Pricing Section */}
        <section id="pricing" className="mb-28 scroll-mt-20 border-t border-zinc-900 pt-16">
          <div className="text-center max-w-xl mx-auto mb-16">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Pay-As-You-Go Credits
            </h2>
            <p className="text-xs sm:text-sm text-zinc-500 mt-2">
              No credit card required to start. Register and receive 5 free credits.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {/* Pack 1 */}
            <div className="rounded-2xl border border-zinc-900 bg-zinc-950/40 p-6 flex flex-col justify-between hover:border-zinc-800 transition-colors">
              <div>
                <h3 className="text-sm font-bold text-zinc-400">Starter Pack</h3>
                <div className="flex items-baseline gap-1 mt-3">
                  <span className="text-3xl font-extrabold text-white">₹99</span>
                  <span className="text-[10px] text-zinc-500 uppercase font-semibold">one-time</span>
                </div>
                <div className="mt-6 border-t border-zinc-900 pt-4 space-y-2.5 text-xs text-zinc-400">
                  <div className="flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 text-blue-500" />
                    <span>10 HD Cutouts</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 text-blue-500" />
                    <span>Lifetime validity</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 text-blue-500" />
                    <span>API Standard Access</span>
                  </div>
                </div>
              </div>
              <Link
                href="/dashboard"
                className="mt-8 block w-full text-center rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-bold text-zinc-200 py-3 transition-colors active:scale-95"
              >
                Get Started
              </Link>
            </div>

            {/* Pack 2 */}
            <div className="relative rounded-2xl border-2 border-blue-600 bg-zinc-950 p-6 flex flex-col justify-between shadow-xl shadow-blue-500/5">
              <span className="absolute -top-3 left-6 rounded-full bg-blue-600 px-2.5 py-0.5 text-[9px] font-bold text-white tracking-wider uppercase">
                Most Popular
              </span>
              <div>
                <h3 className="text-sm font-bold text-blue-400">Pro Pack</h3>
                <div className="flex items-baseline gap-1 mt-3">
                  <span className="text-3xl font-extrabold text-white">₹299</span>
                  <span className="text-[10px] text-zinc-500 uppercase font-semibold">one-time</span>
                </div>
                <div className="mt-6 border-t border-zinc-900/50 pt-4 space-y-2.5 text-xs text-zinc-300">
                  <div className="flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 text-blue-500" />
                    <span>50 HD Cutouts</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 text-blue-500" />
                    <span>Priority Queue Speed</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 text-blue-500" />
                    <span>API Standard Access</span>
                  </div>
                </div>
              </div>
              <Link
                href="/dashboard"
                className="mt-8 block w-full text-center rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white py-3 transition-colors active:scale-95 shadow-md shadow-blue-500/10"
              >
                Buy Pack
              </Link>
            </div>

            {/* Pack 3 */}
            <div className="rounded-2xl border border-zinc-900 bg-zinc-950/40 p-6 flex flex-col justify-between hover:border-zinc-800 transition-colors">
              <div>
                <h3 className="text-sm font-bold text-zinc-400">Enterprise Pack</h3>
                <div className="flex items-baseline gap-1 mt-3">
                  <span className="text-3xl font-extrabold text-white">₹799</span>
                  <span className="text-[10px] text-zinc-500 uppercase font-semibold">one-time</span>
                </div>
                <div className="mt-6 border-t border-zinc-900 pt-4 space-y-2.5 text-xs text-zinc-400">
                  <div className="flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 text-blue-500" />
                    <span>150 HD Cutouts</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 text-blue-500" />
                    <span>Dedicated Processing Engine</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 text-blue-500" />
                    <span>Developer Support</span>
                  </div>
                </div>
              </div>
              <Link
                href="/dashboard"
                className="mt-8 block w-full text-center rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-bold text-zinc-200 py-3 transition-colors active:scale-95"
              >
                Get Started
              </Link>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section id="faq" className="mb-20 scroll-mt-20 border-t border-zinc-900 pt-16">
          <div className="text-center max-w-xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Frequently Asked Questions
            </h2>
            <p className="text-xs sm:text-sm text-zinc-500 mt-2">
              Everything you need to know about credits and image downloads.
            </p>
          </div>

          <div className="max-w-2xl mx-auto space-y-4">
            <details className="group border border-zinc-900 bg-zinc-950/40 rounded-xl overflow-hidden [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex items-center justify-between p-4 cursor-pointer text-xs sm:text-sm font-bold text-zinc-200 select-none">
                <span>How do BGremover credits work?</span>
                <ChevronRight className="h-4 w-4 text-zinc-500 transition-transform group-open:rotate-90" />
              </summary>
              <div className="px-4 pb-4 border-t border-zinc-900 pt-3 text-xs text-zinc-500 leading-relaxed">
                Each background removal operation uses exactly 1 credit. When you create an account, you get 5 credits for free. You can buy top-up credits starting from ₹99. Credits have lifetime validity.
              </div>
            </details>

            <details className="group border border-zinc-900 bg-zinc-950/40 rounded-xl overflow-hidden [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex items-center justify-between p-4 cursor-pointer text-xs sm:text-sm font-bold text-zinc-200 select-none">
                <span>What file formats are supported?</span>
                <ChevronRight className="h-4 w-4 text-zinc-500 transition-transform group-open:rotate-90" />
              </summary>
              <div className="px-4 pb-4 border-t border-zinc-900 pt-3 text-xs text-zinc-500 leading-relaxed">
                We support JPEG, PNG, and WEBP image files up to 5MB in size. Cutouts are returned as clean, isolated transparent PNG files.
              </div>
            </details>

            <details className="group border border-zinc-900 bg-zinc-950/40 rounded-xl overflow-hidden [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex items-center justify-between p-4 cursor-pointer text-xs sm:text-sm font-bold text-zinc-200 select-none">
                <span>How accurate is the background removal?</span>
                <ChevronRight className="h-4 w-4 text-zinc-500 transition-transform group-open:rotate-90" />
              </summary>
              <div className="px-4 pb-4 border-t border-zinc-900 pt-3 text-xs text-zinc-500 leading-relaxed">
                Our model utilizes advanced computer vision neural structures that achieve high precision, isolating detailed hair paths, product edges, and shadow contours with minimal feathering artifacts.
              </div>
            </details>

            <details className="group border border-zinc-900 bg-zinc-950/40 rounded-xl overflow-hidden [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex items-center justify-between p-4 cursor-pointer text-xs sm:text-sm font-bold text-zinc-200 select-none">
                <span>Is there a refund policy?</span>
                <ChevronRight className="h-4 w-4 text-zinc-500 transition-transform group-open:rotate-90" />
              </summary>
              <div className="px-4 pb-4 border-t border-zinc-900 pt-3 text-xs text-zinc-500 leading-relaxed">
                If the processing engine fails to isolate your subject or errors out, credits are not deducted from your account. If you purchase credits and do not use them, you can contact support for refunds.
              </div>
            </details>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-900 bg-black py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-zinc-600">
            <span>© {new Date().getFullYear()} BGremover. All rights reserved.</span>
          </div>
          <div className="flex gap-4 text-xs text-zinc-500">
            <a href="#" className="hover:text-blue-500 transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-blue-500 transition-colors">Privacy Policy</a>
            <span className="flex items-center gap-1 text-[11px] text-zinc-600">
              Made with <Heart className="h-3 w-3 text-red-600 fill-current" /> by darsh
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
