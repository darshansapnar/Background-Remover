import BillingWorkspace from '@/components/dashboard/BillingWorkspace';

export const metadata = {
  title: 'Pricing & Billing - BGremover',
  description: 'Top up your account with background removal credits.',
};

export default function BillingPage() {
  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
          Buy Credits
        </h1>
        <p className="text-sm text-slate-400">
          Purchase pay-as-you-go credits to remove backgrounds from your images. No subscriptions, pay only for what you use.
        </p>
      </div>

      <BillingWorkspace />
    </div>
  );
}
