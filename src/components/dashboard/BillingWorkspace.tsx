'use client';

import React, { useState } from 'react';
import { useCredits } from './CreditsProvider';
import { createRazorpayOrderAction, verifyRazorpayPaymentAction } from '@/app/actions/paymentActions';
import { CREDIT_PACKS } from '@/lib/paymentConfig';
import { toast } from 'sonner';
import { Sparkles, Coins, Zap, ShieldCheck, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import confetti from 'canvas-confetti';

export default function BillingWorkspace() {
  const { credits, refreshCredits } = useCredits();
  const [buyingPackId, setBuyingPackId] = useState<string | null>(null);
  
  // Sandbox Mock Modal State
  const [showMockModal, setShowMockModal] = useState<boolean>(false);
  const [mockPaymentDetails, setMockPaymentDetails] = useState<{
    orderId: string;
    packId: string;
    amount: number;
  } | null>(null);
  const [verifyingMock, setVerifyingMock] = useState<boolean>(false);

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      // If script is already loaded
      if ((window as any).Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleBuyCredits = async (packId: string) => {
    setBuyingPackId(packId);
    try {
      const orderRes = await createRazorpayOrderAction(packId);
      if (!orderRes.success || !orderRes.data) {
        toast.error(orderRes.error || 'Failed to create billing session');
        return;
      }

      const orderData = orderRes.data;

      // Handle Sandbox Mock Checkout
      if (orderData.isMock) {
        setMockPaymentDetails({
          orderId: orderData.id,
          packId,
          amount: Number(orderData.amount) / 100,
        });
        setShowMockModal(true);
        return;
      }


      // Load SDK
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        toast.error('Failed to load payment portal. Please check your internet connection.');
        return;
      }

      const options = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'BGremover AI',
        description: `Credits Purchase - ${CREDIT_PACKS[packId].name}`,
        order_id: orderData.id,
        handler: async function (response: any) {
          const verifyToast = toast.loading('Verifying payment signature...');
          try {
            const verifyRes = await verifyRazorpayPaymentAction({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              packId,
            });

            if (verifyRes.success) {
              toast.dismiss(verifyToast);
              toast.success(`Success! Added ${CREDIT_PACKS[packId].credits} credits to your account.`);
              // Confetti!
              confetti({
                particleCount: 150,
                spread: 80,
                origin: { y: 0.6 }
              });
              await refreshCredits();
            } else {
              toast.dismiss(verifyToast);
              toast.error(verifyRes.error || 'Signature verification failed');
            }
          } catch (err) {
            toast.dismiss(verifyToast);
            toast.error('Verification failed due to error');
          }
        },
        prefill: {
          name: '',
          email: '',
        },
        theme: {
          color: '#4f46e5', // Indigo color
        },
      };

      const razorpayInstance = new (window as any).Razorpay(options);
      razorpayInstance.on('payment.failed', function (response: any) {
        toast.error(`Payment failed: ${response.error.description}`);
      });
      razorpayInstance.open();

    } catch (err: any) {
      console.error(err);
      toast.error('Payment gateway initialization failed.');
    } finally {
      setBuyingPackId(null);
    }
  };

  const handleSimulateMockPayment = async () => {
    if (!mockPaymentDetails) return;
    setVerifyingMock(true);
    
    try {
      // Simulate network request delay
      await new Promise(resolve => setTimeout(resolve, 1500));

      const res = await verifyRazorpayPaymentAction({
        razorpay_order_id: mockPaymentDetails.orderId,
        razorpay_payment_id: `pay_mock_${Date.now()}`,
        razorpay_signature: 'mock_signature',
        packId: mockPaymentDetails.packId,
        isMock: true,
      });

      if (res.success) {
        toast.success(`Mock Payment Successful! Added ${CREDIT_PACKS[mockPaymentDetails.packId].credits} credits.`);
        // Confetti!
        confetti({
          particleCount: 150,
          spread: 80,
          origin: { y: 0.6 }
        });
        await refreshCredits();
      } else {
        toast.error('Failed to verify mock payment');
      }
    } catch (err) {
      toast.error('Error simulating mock payment');
    } finally {
      setVerifyingMock(false);
      setShowMockModal(false);
      setMockPaymentDetails(null);
    }
  };

  return (
    <div className="flex flex-col gap-8">
      {/* Current Balance status */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/10 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400">
            <Coins className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold">Credit Balance</h2>
            <p className="text-xs text-slate-400">Each background removal deducts 1 credit.</p>
          </div>
        </div>
        <div className="text-3xl font-extrabold text-indigo-400 bg-indigo-500/5 px-6 py-2 rounded-xl border border-indigo-500/10">
          {credits} Credits
        </div>
      </div>

      {/* Packs Selection */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {Object.entries(CREDIT_PACKS).map(([id, pack]) => {
          const isPro = id === 'pack_50';
          const isBuying = buyingPackId === id;

          return (
            <Card
              key={id}
              className={`relative rounded-2xl overflow-hidden hover:border-slate-700 transition-all flex flex-col justify-between ${
                isPro 
                  ? 'border-indigo-600 bg-indigo-950/10 shadow-xl shadow-indigo-500/5 scale-[1.02]' 
                  : 'border-slate-800 bg-slate-900/10'
              }`}
            >
              {isPro && (
                <div className="absolute top-0 right-6 -translate-y-1/2 rounded-full bg-indigo-600 px-3 py-0.5 text-[10px] font-bold text-white tracking-wide">
                  BEST VALUE
                </div>
              )}

              <CardHeader className="pb-4">
                <CardTitle className="text-slate-200 text-lg">{pack.name}</CardTitle>
                <CardDescription className="text-xs text-slate-500">
                  One-time purchase
                </CardDescription>
                <div className="flex items-baseline gap-1 mt-4">
                  <span className="text-3xl font-black text-white">₹{pack.priceINR}</span>
                  <span className="text-xs text-slate-500 font-semibold">INR</span>
                </div>
                <span className="text-[10px] text-indigo-400/80 font-bold mt-1.5 block">
                  ₹{(pack.priceINR / pack.credits).toFixed(1)} per image credit
                </span>
              </CardHeader>

              <CardContent className="pt-0 flex flex-col gap-6">
                <div className="border-t border-slate-900 pt-4 space-y-2.5 text-xs text-slate-400">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
                    <span>{pack.credits} Credits</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Zap className="h-3.5 w-3.5 text-indigo-400" />
                    <span>Instant activation</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-3.5 w-3.5 text-indigo-400" />
                    <span>Secure processing</span>
                  </div>
                </div>

                <Button
                  onClick={() => handleBuyCredits(id)}
                  disabled={buyingPackId !== null}
                  className={`w-full rounded-xl font-bold transition-all duration-150 active:scale-95 ${
                    isPro 
                      ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/20' 
                      : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                  }`}
                >
                  {isBuying ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Loading...
                    </>
                  ) : (
                    'Purchase Pack'
                  )}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Sandboxed Razorpay Mock Modal */}
      <Dialog open={showMockModal} onOpenChange={setShowMockModal}>
        <DialogContent className="border-slate-800 bg-slate-900/90 text-slate-100 rounded-2xl max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-yellow-500">
              <ShieldCheck className="h-5 w-5" />
              Razorpay Test Sandbox
            </DialogTitle>
            <DialogDescription className="text-slate-400 text-xs mt-1">
              BGremover detected that you are running in a local development state with mock configurations.
            </DialogDescription>
          </DialogHeader>

          {mockPaymentDetails && (
            <div className="py-4 space-y-3 border-t border-b border-slate-800">
              <div className="flex justify-between text-xs">
                <span className="text-slate-500">Order ID:</span>
                <span className="font-mono text-slate-300">{mockPaymentDetails.orderId}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-500">Amount:</span>
                <span className="font-bold text-slate-200">₹{mockPaymentDetails.amount} INR</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-500">Credit Credits:</span>
                <span className="font-bold text-indigo-400">
                  +{CREDIT_PACKS[mockPaymentDetails.packId].credits} Credits
                </span>
              </div>
            </div>
          )}

          <DialogFooter className="mt-2 flex gap-2">
            <Button
              onClick={() => {
                setShowMockModal(false);
                setMockPaymentDetails(null);
                toast.error('Payment cancelled.');
              }}
              variant="ghost"
              disabled={verifyingMock}
              className="rounded-xl border border-slate-800 text-slate-400"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSimulateMockPayment}
              disabled={verifyingMock}
              className="rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold"
            >
              {verifyingMock ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Crediting...
                </>
              ) : (
                'Simulate Success'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
