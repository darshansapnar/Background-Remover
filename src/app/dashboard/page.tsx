import UploadWorkspace from "@/components/dashboard/UploadWorkspace";
import DashboardCreditsCard from "@/components/dashboard/DashboardCreditsCard";

export default function Page() {
  return (
    <div className="w-full max-w-6xl mx-auto flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
          AI Background Remover
        </h1>
        <p className="text-sm text-slate-400">
          Upload any portrait, product, or graphics image to isolate the subject instantly.
        </p>
      </div>
      
      {/* Responsive Grid layout showing workspace and remaining credits */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        <div className="lg:col-span-3">
          <UploadWorkspace />
        </div>
        <div className="lg:col-span-1">
          <DashboardCreditsCard />
        </div>
      </div>
    </div>
  );
}
