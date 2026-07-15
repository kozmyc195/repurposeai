'use client';

import { useEffect } from 'react';
import { CheckCircle, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function SuccessPage() {
  useEffect(() => {
    // Mark user as Pro after successful payment (demo mode)
    localStorage.setItem('repurposeai_is_pro', 'true');
    localStorage.setItem('repurposeai_uses_left', '999'); // Unlimited
  }, []);

  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center px-6">
      <div className="max-w-md text-center">
        <div className="mx-auto w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center mb-8">
          <CheckCircle className="w-12 h-12 text-emerald-400" />
        </div>

        <h1 className="text-4xl font-semibold tracking-tight mb-4">Welcome to Pro!</h1>
        <p className="text-xl text-zinc-300 mb-8">
          Your subscription is now active. You have unlimited repurposes and full access to all features.
        </p>

        <div className="space-y-4">
          <Link 
            href="/dashboard" 
            className="w-full flex items-center justify-center gap-x-2 px-8 py-4 saas-gradient hover:brightness-105 rounded-3xl font-semibold text-lg transition-all"
          >
            Go to Dashboard <ArrowRight className="w-5 h-5" />
          </Link>
          
          <Link 
            href="/#demo" 
            className="block text-sm text-zinc-400 hover:text-white transition-colors"
          >
            Start creating content →
          </Link>
        </div>

        <p className="text-xs text-zinc-500 mt-12">
          A receipt has been sent to your email. You can manage your subscription anytime from the dashboard.
        </p>
      </div>
    </div>
  );
}
