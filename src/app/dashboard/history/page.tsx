import JobHistory from '@/components/dashboard/JobHistory';

export const metadata = {
  title: 'History - BGremover',
  description: 'View and download your past background removal jobs.',
};

export default function HistoryPage() {
  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
          Processing History
        </h1>
        <p className="text-sm text-slate-400">
          View, download, or delete your previous background removal creations.
        </p>
      </div>

      <JobHistory />
    </div>
  );
}
