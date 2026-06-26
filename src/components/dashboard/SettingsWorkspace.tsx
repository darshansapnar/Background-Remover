'use client';

import React, { useState } from 'react';
import { UserProfile } from '@clerk/nextjs';
import { useCredits } from './CreditsProvider';
import { toast } from 'sonner';
import { 
  User, Key, ShieldCheck, Mail, ToggleLeft, 
  Copy, RefreshCw, Eye, EyeOff 
} from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';

export default function SettingsWorkspace() {
  const { credits } = useCredits();
  const [apiKey, setApiKey] = useState('bgrem_live_7a3d90f2b3e819cd44e21a');
  const [showKey, setShowKey] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const [emailAlerts, setEmailAlerts] = useState(true);

  const handleCopyKey = () => {
    navigator.clipboard.writeText(apiKey);
    toast.success('API Key copied to clipboard!');
  };

  const handleRegenerateKey = () => {
    setRegenerating(true);
    setTimeout(() => {
      const newKey = `bgrem_live_${Math.random().toString(16).slice(2, 10)}${Math.random().toString(16).slice(2, 10)}`;
      setApiKey(newKey);
      setRegenerating(false);
      toast.success('Successfully generated new API Key. Make sure to update your integrations.');
    }, 1200);
  };

  return (
    <Tabs defaultValue="profile" className="w-full flex flex-col md:flex-row gap-6 items-start">
      {/* Sidebar selection tabs */}
      <TabsList className="flex flex-row md:flex-col w-full md:w-48 bg-slate-100 dark:bg-slate-900/50 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-800/80 justify-start gap-1">
        <TabsTrigger
          value="profile"
          className="flex items-center gap-2 justify-start px-3 py-2 w-full text-left text-xs font-semibold rounded-xl data-[state=active]:bg-white dark:data-[state=active]:bg-slate-850 dark:data-[state=active]:text-white transition-all text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
        >
          <User className="h-4 w-4" />
          <span>Profile Details</span>
        </TabsTrigger>
        <TabsTrigger
          value="developer"
          className="flex items-center gap-2 justify-start px-3 py-2 w-full text-left text-xs font-semibold rounded-xl data-[state=active]:bg-white dark:data-[state=active]:bg-slate-850 dark:data-[state=active]:text-white transition-all text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
        >
          <Key className="h-4 w-4" />
          <span>API Access</span>
        </TabsTrigger>
      </TabsList>

      {/* Profile Details Content */}
      <div className="flex-1 w-full">
        <TabsContent value="profile" className="mt-0 focus-visible:outline-none">
          <Card className="border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/10 backdrop-blur rounded-2xl">
            <CardHeader>
              <CardTitle className="text-lg">Account Profile</CardTitle>
              <CardDescription className="text-xs">
                Manage your credentials, login methods, and profile avatar.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex justify-center md:justify-start">
              {/* Clerk UserProfile rendered inside settings */}
              <UserProfile
                routing="hash"
                appearance={{
                  variables: {
                    colorPrimary: "#4f46e5",
                  },
                  elements: {
                    card: "border-0 shadow-none bg-transparent p-0 w-full max-w-full",
                    navbar: "hidden", // Hide navigation menu inside layout
                    pageScrollBox: "p-0 w-full",
                    scrollBox: "shadow-none w-full border-0 bg-transparent",
                    profileSectionTitleText: "text-slate-800 dark:text-slate-100 font-bold",
                    profilePage: "p-0 bg-transparent w-full",
                    headerTitle: "hidden",
                    headerSubtitle: "hidden",
                    breadcrumbs: "hidden",
                  }
                }}
              />
            </CardContent>
          </Card>
        </TabsContent>

        {/* Developer Tab Content */}
        <TabsContent value="developer" className="mt-0 focus-visible:outline-none">
          <Card className="border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/10 backdrop-blur rounded-2xl">
            <CardHeader>
              <CardTitle className="text-lg">Developer API Key</CardTitle>
              <CardDescription className="text-xs">
                Integrate background removal into your Python/Node apps or automated pipelines.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              
              {/* API input card block */}
              <div className="space-y-2">
                <Label className="text-xs font-semibold text-slate-500">Active API Token</Label>
                <div className="flex items-center gap-2">
                  <div className="flex-1 relative">
                    <input
                      type={showKey ? 'text' : 'password'}
                      value={apiKey}
                      readOnly
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-2.5 pr-10 text-sm font-mono text-slate-700 dark:text-slate-300 focus:outline-none focus:border-indigo-500"
                    />
                    <button
                      onClick={() => setShowKey(!showKey)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    >
                      {showKey ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
                    </button>
                  </div>
                  
                  <Button
                    onClick={handleCopyKey}
                    variant="outline"
                    className="rounded-xl border-slate-200 dark:border-slate-800 active:scale-95 h-10 w-10 p-0"
                    title="Copy Key"
                  >
                    <Copy className="h-4 w-4" />
                  </Button>

                  <Button
                    onClick={handleRegenerateKey}
                    disabled={regenerating}
                    variant="outline"
                    className="rounded-xl border-slate-200 dark:border-slate-800 active:scale-95 h-10 w-10 p-0"
                    title="Regenerate Key"
                  >
                    {regenerating ? (
                      <RefreshCw className="h-4 w-4 animate-spin text-slate-400" />
                    ) : (
                      <RefreshCw className="h-4 w-4" />
                    )}
                  </Button>
                </div>
                <p className="text-[10px] text-slate-500">
                  Keep this key secret. Never expose this key in client-side applications.
                </p>
              </div>

              {/* Developer stats mock */}
              <div className="border-t border-slate-200 dark:border-slate-800 pt-6 space-y-4">
                <h4 className="text-sm font-bold flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-emerald-500" />
                  Integration Details
                </h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="rounded-xl bg-slate-50 dark:bg-slate-950 p-4 border border-slate-200 dark:border-slate-800">
                    <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                      Quota Limit
                    </span>
                    <div className="mt-1 flex items-baseline gap-1">
                      <span className="text-xl font-extrabold text-slate-700 dark:text-slate-200">
                        {credits}
                      </span>
                      <span className="text-xs text-slate-400">credits left</span>
                    </div>
                  </div>

                  <div className="rounded-xl bg-slate-50 dark:bg-slate-950 p-4 border border-slate-200 dark:border-slate-800">
                    <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                      API Status
                    </span>
                    <div className="mt-1 flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-emerald-500" />
                      <span className="text-sm font-bold text-slate-700 dark:text-slate-200">
                        Active / Operational
                      </span>
                    </div>
                  </div>
                </div>
              </div>

            </CardContent>
          </Card>
        </TabsContent>
      </div>
    </Tabs>
  );
}
