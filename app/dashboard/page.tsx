'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { User } from '@supabase/supabase-js';
import { LogOut, History, Sparkles } from 'lucide-react';
import Link from 'next/link';

export default function Dashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [history, setHistory] = useState<any[]>([]);
  const supabase = createClient();

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
      setLoading(false);

      if (user) {
        // Fetch real history from Supabase
        const { data } = await supabase
          .from('repurposes')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(10);
        
        if (data) setHistory(data);
      }
    };
    getUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    window.location.href = '/';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-violet-500"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="text-center">
          <p className="text-xl mb-4">You need to be logged in to access the dashboard.</p>
          <Link href="/" className="text-violet-400 hover:underline">Go back home</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950">
      {/* Navbar */}
      <nav className="border-b border-zinc-800 bg-zinc-950/90">
        <div className="max-w-6xl mx-auto px-6 flex justify-between items-center h-16">
          <div className="flex items-center gap-x-3">
            <Link href="/" className="flex items-center gap-x-3">
              <div className="w-8 h-8 saas-gradient rounded-2xl flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <span className="font-display text-xl font-semibold">RepurposeAI</span>
            </Link>
          </div>

          <div className="flex items-center gap-x-4">
            <span className="text-sm text-zinc-400">{user.email}</span>
            <button 
              onClick={handleSignOut}
              className="flex items-center gap-x-2 px-4 py-2 text-sm border border-zinc-700 hover:bg-zinc-900 rounded-3xl transition-all"
            >
              <LogOut className="w-4 h-4" /> Sign out
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-6 py-12">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h1 className="text-4xl font-semibold tracking-tight">Dashboard</h1>
            <p className="text-zinc-400 mt-1">Welcome back! Here's your content history.</p>
          </div>
          <Link 
            href="/#demo" 
            className="px-5 py-2.5 saas-gradient hover:brightness-105 rounded-3xl text-sm font-semibold flex items-center gap-x-2"
          >
            <Sparkles className="w-4 h-4" /> New Repurpose
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6">
            <div className="text-sm text-zinc-400">This Month</div>
            <div className="text-4xl font-semibold mt-2">24</div>
            <div className="text-emerald-400 text-sm mt-1">↑ 8 from last month</div>
          </div>
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6">
            <div className="text-sm text-zinc-400">Total Repurposes</div>
            <div className="text-4xl font-semibold mt-2">187</div>
          </div>
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6">
            <div className="text-sm text-zinc-400">Current Plan</div>
            <div className="text-2xl font-semibold mt-2 flex items-center gap-x-2">
              Pro <span className="text-xs px-2 py-0.5 bg-violet-500/20 text-violet-400 rounded">Active</span>
            </div>
          </div>
        </div>

        {/* History */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8">
          <div className="flex items-center gap-x-3 mb-6">
            <History className="w-5 h-5 text-violet-400" />
            <h2 className="text-xl font-semibold">Recent Repurposes</h2>
          </div>

          <div className="space-y-4">
            {history.length > 0 ? (
              history.map((item, index) => (
                <div key={index} className="flex justify-between items-center p-4 bg-zinc-950 border border-zinc-800 rounded-2xl hover:border-zinc-700 transition-colors">
                  <div>
                    <div className="font-medium line-clamp-1">{item.original_content.substring(0, 80)}...</div>
                    <div className="text-sm text-zinc-400">
                      {new Date(item.created_at).toLocaleDateString()} • {item.platforms?.length || 0} platforms
                    </div>
                  </div>
                  <button 
                    onClick={() => alert('Full view coming soon!')}
                    className="text-sm px-4 py-1.5 border border-zinc-700 hover:bg-zinc-900 rounded-2xl"
                  >
                    View
                  </button>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-zinc-400">
                No history yet. Start creating content on the homepage!
              </div>
            )}
          </div>

          <p className="text-center text-xs text-zinc-500 mt-8">
            History is saved automatically when you're logged in. Full history coming in next update.
          </p>
        </div>
      </div>
    </div>
  );
}
