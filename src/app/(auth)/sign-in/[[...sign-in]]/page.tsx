import { SignIn } from "@clerk/nextjs";

export default function Page() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-12 sm:px-6 lg:px-8">
      <div className="relative w-full max-w-md flex flex-col items-center">
        {/* Glow decoration */}
        <div className="absolute -top-10 w-72 h-72 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none -z-10" />
        
        <SignIn
          appearance={{
            variables: {
              colorPrimary: "#4f46e5",
            },
            elements: {
              card: "border border-slate-800 bg-slate-900 shadow-2xl shadow-indigo-500/5 rounded-2xl",
              headerTitle: "text-slate-100 font-bold",
              headerSubtitle: "text-slate-400",
              socialButtonsBlockButton: "border border-slate-750 bg-slate-850 hover:bg-slate-800 text-slate-200 transition-colors",
              dividerLine: "bg-slate-850",
              dividerText: "text-slate-500",
              formFieldLabel: "text-slate-300 font-semibold",
              formButtonPrimary: "bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold transition-all shadow-lg shadow-indigo-500/20 active:scale-95",
              footerActionText: "text-slate-400",
              footerActionLink: "text-indigo-400 hover:text-indigo-300 font-bold",
            }
          }}
        />

      </div>
    </div>
  );
}
