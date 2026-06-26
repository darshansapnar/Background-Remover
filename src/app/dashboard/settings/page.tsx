import SettingsWorkspace from '@/components/dashboard/SettingsWorkspace';

export const metadata = {
  title: 'Settings - BGremover',
  description: 'Manage your profile and developer configurations.',
};

export default function SettingsPage() {
  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
          Settings
        </h1>
        <p className="text-sm text-slate-400">
          Manage your account configurations, profile credentials, and developer API settings.
        </p>
      </div>

      <SettingsWorkspace />
    </div>
  );
}
