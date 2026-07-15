'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  ArrowRight, Check, Copy, Loader2, LogIn, Sparkles, Users, Zap 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase/client';

interface Platform {
  id: string;
  name: string;
  icon: React.ReactNode;
}

interface GeneratedPost {
  platform: string;
  content: string;
  chars: number;
}

const platforms: Platform[] = [
  { id: 'linkedin', name: 'LinkedIn', icon: <span className="text-[#0A66C2]">in</span> },
  { id: 'x', name: 'X / Twitter', icon: <span>𝕏</span> },
  { id: 'instagram', name: 'Instagram', icon: <span className="text-[#E1306C]">📷</span> },
  { id: 'tiktok', name: 'TikTok', icon: <span>♪</span> },
  { id: 'email', name: 'Email', icon: <span>✉️</span> },
];

const sampleContents = [
  `In today's creator economy, consistency is everything. But most creators burn out trying to post on every platform manually. The secret isn't working harder — it's working smarter with systems. Over the last 18 months, I've built a content engine that lets me publish high-quality content across 5 platforms in under an hour per week. The key? Repurposing intelligently instead of creating from scratch every time.`,
  
  `Hey everyone, welcome back to the channel. Today I want to talk about something that completely changed how I approach content creation. For months I was stuck in this cycle of creating new videos, new threads, new newsletters from scratch every single week. It was exhausting. Then I started experimenting with repurposing my long-form content into shorter clips and posts. The results were insane.`,
];

export default function RepurposeAI() {
  const [inputText, setInputText] = useState(sampleContents[0]);
  const [brandVoice, setBrandVoice] = useState(
    "Conversational but insightful. I use short paragraphs, occasional emojis, and focus on actionable advice for creators and indie hackers."
  );
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>(['linkedin', 'x', 'instagram']);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedPosts, setGeneratedPosts] = useState<GeneratedPost[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [usesLeft, setUsesLeft] = useState(5);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [user, setUser] = useState<any>(null);

  const supabase = createClient();

  // Load usage + auth state
  useEffect(() => {
    const isPro = localStorage.getItem('repurposeai_is_pro') === 'true';
    if (isPro) {
      setUsesLeft(999);
    } else {
      const savedUses = localStorage.getItem('repurposeai_uses_left');
      if (savedUses !== null) {
        setUsesLeft(parseInt(savedUses));
      }
    }

    // Get current user
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const togglePlatform = (id: string) => {
    if (selectedPlatforms.includes(id)) {
      if (selectedPlatforms.length > 1) {
        setSelectedPlatforms(selectedPlatforms.filter(p => p !== id));
      }
    } else {
      setSelectedPlatforms([...selectedPlatforms, id]);
    }
  };

  const loadSample = (index: number) => {
    setInputText(sampleContents[index]);
    setGeneratedPosts([]);
    setShowResults(false);
    toast.success("Sample loaded");
  };

  const generateContent = async () => {
    if (!inputText.trim()) {
      toast.error("Please enter some content");
      return;
    }
    if (selectedPlatforms.length === 0) {
      toast.error("Select at least one platform");
      return;
    }

    // Check usage limit (Pro users have unlimited)
    const isProUser = localStorage.getItem('repurposeai_is_pro') === 'true';
    if (!isProUser && usesLeft <= 0) {
      setShowUpgradeModal(true);
      return;
    }

    setIsGenerating(true);
    setShowResults(false);

    try {
      const response = await fetch('/api/repurpose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: inputText,
          platforms: selectedPlatforms,
          brandVoice: brandVoice || undefined,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to generate content');
      }

      const data = await response.json();
      setGeneratedPosts(data.posts);
      setShowResults(true);
      
      // Decrement usage (only for free users)
      const isProUser = localStorage.getItem('repurposeai_is_pro') === 'true';
      if (!isProUser) {
        const newUses = Math.max(0, usesLeft - 1);
        setUsesLeft(newUses);
        localStorage.setItem('repurposeai_uses_left', newUses.toString());
      }
      
      // Save to Supabase if user is logged in
      if (user) {
        try {
          await supabase.from('repurposes').insert({
            user_id: user.id,
            original_content: inputText,
            brand_voice: brandVoice || null,
            platforms: selectedPlatforms,
            generated_posts: data.posts,
          });
        } catch (dbError) {
          console.error('Failed to save to history:', dbError);
        }
      }
      
      toast.success(`Generated ${data.posts.length} platform-optimized posts!`);
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || "Something went wrong. Check your OpenAI key in .env");
      
      // Fallback to demo mode
      setGeneratedPosts(createDemoPosts(inputText, selectedPlatforms));
      setShowResults(true);
    } finally {
      setIsGenerating(false);
    }
  };

  // Fallback demo generator (used if API fails)
  const createDemoPosts = (text: string, plats: string[]): GeneratedPost[] => {
    const hook = text.split(/[.!?]/)[0].trim();
    return plats.map(platform => {
      let content = '';
      let chars = 0;

      if (platform === 'linkedin') {
        content = `${hook}.\n\nThis is the kind of insight that separates creators who struggle from those who build sustainable businesses.\n\nKey takeaway: Stop creating everything from scratch. Start repurposing with intention.\n\nWhat's one piece of content you're going to repurpose this week? 👇\n\n#CreatorEconomy #ContentStrategy`;
        chars = 312;
      } else if (platform === 'x') {
        content = `🧵 1/ ${hook}\n\nI've been testing this exact approach for months.\n\nThe results? 3x more output with half the effort.\n\nHere's how I do it:\n\n2/ Extract core hook + 3 key insights\n3/ Adapt tone for each platform\n4/ Add platform-native hooks & CTAs\n\nTry it this week.`;
        chars = 287;
      } else if (platform === 'instagram') {
        content = `Stop creating everything from scratch 🔥\n\nOne long piece → 8–10 perfect posts.\n\nLess burnout. Better performance.\n\nSave this for your next content session 📌`;
        chars = 148;
      } else {
        content = `${hook}\n\nThe highest-leverage system I've implemented this year.`;
        chars = 98;
      }

      return { platform, content, chars };
    });
  };

  const copyToClipboard = (content: string, platform: string) => {
    navigator.clipboard.writeText(content);
    toast.success(`Copied ${platform} post!`);
  };

  const handleSignIn = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
    });
    if (error) toast.error(error.message);
  };

  const startFreeTrial = async () => {
    try {
      const response = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          // In production, use your real Stripe Price ID for the Pro plan
          priceId: 'price_1ABC123ProMonthly', 
        }),
      });

      const data = await response.json();

      if (data.url) {
        window.location.href = data.url; // Redirect to Stripe Checkout
      } else {
        toast.error("Could not start checkout. Please try again.");
      }
    } catch (error) {
      console.error(error);
      toast.error("Stripe checkout failed. Make sure you added your Stripe keys.");
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      {/* Navbar */}
      <nav className="border-b border-zinc-800 bg-zinc-950/90 backdrop-blur-lg sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 flex justify-between items-center h-16">
          <div className="flex items-center gap-x-3">
            <div className="w-9 h-9 saas-gradient rounded-2xl flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="font-display text-2xl font-semibold tracking-tighter">RepurposeAI</span>
          </div>

          <div className="flex items-center gap-x-4 text-sm">
            <a href="#demo" className="hover:text-white transition-colors px-3">Demo</a>
            <a href="#pricing" className="hover:text-white transition-colors px-3">Pricing</a>
            <Link href="/dashboard" className="hover:text-white transition-colors px-3">Dashboard</Link>
            {localStorage.getItem('repurposeai_is_pro') === 'true' && (
              <span className="px-3 py-1 text-xs bg-emerald-500/10 text-emerald-400 rounded-2xl font-medium">Pro</span>
            )}

            {user ? (
              <div className="flex items-center gap-x-3">
                <div className="flex items-center gap-x-2 text-sm">
                  {user.user_metadata?.avatar_url && (
                    <img src={user.user_metadata.avatar_url} alt="Avatar" className="w-7 h-7 rounded-full" />
                  )}
                  <span className="hidden md:block text-zinc-300">{user.email?.split('@')[0]}</span>
                </div>
                <button 
                  onClick={async () => {
                    await supabase.auth.signOut();
                    window.location.reload();
                  }}
                  className="px-3 py-1.5 text-xs border border-zinc-700 hover:bg-zinc-900 rounded-2xl transition-all"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <button 
                onClick={handleSignIn}
                className="flex items-center gap-x-2 px-4 py-2 text-sm border border-zinc-700 hover:bg-zinc-900 rounded-3xl transition-all"
              >
                <LogIn className="w-4 h-4" /> Sign in with Google
              </button>
            )}

            <button 
              onClick={startFreeTrial}
              className="px-5 py-2 saas-gradient hover:brightness-105 rounded-3xl text-sm font-semibold transition-all"
            >
              Start free trial
            </button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <div className="max-w-5xl mx-auto px-6 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-x-2 bg-zinc-900 border border-zinc-800 rounded-3xl px-4 py-1 mb-6 text-sm">
          <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
          Now with real AI + brand voice
        </div>

        <h1 className="section-header max-w-4xl mx-auto tracking-tighter">
          Turn <span className="bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">one piece</span> of content<br />into 10 perfect posts
        </h1>
        
        <p className="mt-6 max-w-xl mx-auto text-xl text-zinc-400">
          AI that understands your brand voice and every platform's algorithm.<br />Save 5–10 hours every week.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center mt-10">
          <button 
            onClick={() => document.getElementById('demo')?.scrollIntoView({ behavior: 'smooth' })}
            className="px-8 py-4 text-lg font-semibold saas-gradient hover:brightness-105 rounded-3xl flex items-center justify-center gap-x-3 shadow-xl shadow-violet-500/30"
          >
            Try the live demo <ArrowRight className="w-5 h-5" />
          </button>
          <button onClick={startFreeTrial} className="px-8 py-4 text-lg font-semibold border border-zinc-700 hover:bg-zinc-900 rounded-3xl">
            Start 14-day free trial
          </button>
        </div>
      </div>

      {/* DEMO SECTION */}
      <div id="demo" className="max-w-6xl mx-auto px-6 pb-20">
        <div className="text-center mb-8">
          <div className="inline-block px-4 py-1.5 rounded-3xl bg-zinc-900 border border-zinc-800 text-xs font-medium tracking-widest mb-3">LIVE • REAL AI</div>
          <h2 className="text-4xl font-semibold tracking-tight">Try it right now</h2>
          <p className="text-zinc-400 mt-2">Add your OpenAI key in <code className="bg-zinc-900 px-1.5 py-0.5 rounded">.env.local</code> for real AI results</p>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-2 shadow-2xl">
          <div className="grid lg:grid-cols-5 gap-2">
            
            {/* INPUT */}
            <div className="lg:col-span-2 bg-zinc-950 border border-zinc-800 rounded-3xl p-6 flex flex-col">
              <div className="flex justify-between items-center mb-4">
                <div className="font-semibold flex items-center gap-x-2">
                  <Sparkles className="w-4 h-4 text-violet-400" /> Your Content
                </div>
              </div>

              <div className="flex gap-2 mb-4">
                <button onClick={() => loadSample(0)} className="text-xs px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 rounded-2xl">Blog Post</button>
                <button onClick={() => loadSample(1)} className="text-xs px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 rounded-2xl">YouTube</button>
              </div>

              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                className="flex-1 bg-zinc-900 border border-zinc-700 focus:border-violet-500 rounded-2xl p-4 text-sm resize-y min-h-[160px]"
                placeholder="Paste your long-form content here..."
              />

              <div className="mt-4">
                <div className="text-xs font-medium mb-1.5 px-1 flex justify-between">
                  <span>Brand Voice (optional)</span>
                  <span className="text-violet-400 text-[10px]">PRO</span>
                </div>
                <textarea
                  value={brandVoice}
                  onChange={(e) => setBrandVoice(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-700 focus:border-violet-500 rounded-2xl p-3 text-xs h-16 resize-y"
                  placeholder="Describe your writing style..."
                />
              </div>

              {/* Platforms */}
              <div className="mt-5">
                <div className="text-xs font-medium mb-2 px-1">Platforms</div>
                <div className="flex flex-wrap gap-2">
                  {platforms.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => togglePlatform(p.id)}
                      className={`platform-chip flex items-center gap-x-2 px-3.5 py-1.5 text-sm border rounded-3xl transition-all ${selectedPlatforms.includes(p.id) ? 'active border-violet-500 bg-violet-500/10' : 'border-zinc-700 hover:border-zinc-500'}`}
                    >
                      {p.icon}
                      <span className="text-xs font-medium">{p.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Usage indicator */}
              <div className="mt-4 flex items-center justify-between text-xs px-1">
                <div className="text-zinc-400">
                  {localStorage.getItem('repurposeai_is_pro') === 'true' ? 'Pro Plan' : 'Free uses left this month:'}
                </div>
                <div className={`font-mono font-semibold ${usesLeft === 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                  {localStorage.getItem('repurposeai_is_pro') === 'true' ? 'Unlimited' : `${usesLeft} / 5`}
                </div>
              </div>

              <button
                onClick={generateContent}
                disabled={isGenerating}
                className="mt-3 w-full py-4 saas-gradient hover:brightness-105 disabled:opacity-70 rounded-3xl font-semibold flex items-center justify-center gap-x-3 text-lg disabled:cursor-not-allowed"
              >
                {isGenerating ? (
                  <> <Loader2 className="w-5 h-5 animate-spin" /> Generating with AI... </>
                ) : (
                  <> <Sparkles className="w-5 h-5" /> Repurpose with AI </>
                )}
              </button>
            </div>

            {/* OUTPUT */}
            <div className="lg:col-span-3 bg-zinc-950 border border-zinc-800 rounded-3xl p-6 min-h-[520px] flex flex-col">
              <div className="flex justify-between mb-4">
                <div className="font-semibold flex items-center gap-x-2">
                  <Sparkles className="w-4 h-4 text-violet-400" /> AI Generated Posts
                </div>
                {showResults && (
                  <div className="text-xs px-3 py-1 bg-emerald-500/10 text-emerald-400 rounded-2xl flex items-center gap-x-1">
                    <Check className="w-3 h-3" /> {generatedPosts.length} posts ready
                  </div>
                )}
              </div>

              {!showResults && !isGenerating && (
                <div className="flex-1 flex flex-col items-center justify-center text-center">
                  <div className="w-16 h-16 bg-zinc-900 rounded-3xl flex items-center justify-center mb-4 border border-zinc-700">
                    <Sparkles className="w-8 h-8 text-zinc-600" />
                  </div>
                  <p className="text-lg font-medium">Your repurposed posts will appear here</p>
                  <p className="text-sm text-zinc-400 mt-2 max-w-xs">Click the button on the left to generate platform-perfect content.</p>
                </div>
              )}

              {isGenerating && (
                <div className="flex-1 flex flex-col items-center justify-center">
                  <Loader2 className="w-10 h-10 animate-spin text-violet-400 mb-4" />
                  <p className="font-medium">Crafting perfect posts for each platform...</p>
                  <p className="text-xs text-zinc-500 mt-1">This usually takes 8–15 seconds</p>
                </div>
              )}

              <AnimatePresence>
                {showResults && generatedPosts.length > 0 && (
                  <div className="flex-1 space-y-4 overflow-auto custom-scroll pr-1">
                    {generatedPosts.map((post, index) => (
                      <motion.div 
                        key={index}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="content-card bg-zinc-900 border border-zinc-700 rounded-3xl p-5"
                      >
                        <div className="flex justify-between items-start mb-3">
                          <div className="font-semibold flex items-center gap-x-2">
                            {platforms.find(p => p.id === post.platform)?.icon}
                            {platforms.find(p => p.id === post.platform)?.name}
                          </div>
                          <button 
                            onClick={() => copyToClipboard(post.content, post.platform)}
                            className="flex items-center gap-x-1.5 px-3 py-1 text-xs border border-zinc-600 hover:bg-zinc-800 rounded-2xl transition-all"
                          >
                            <Copy className="w-3.5 h-3.5" /> Copy
                          </button>
                        </div>
                        <div className="post-text whitespace-pre-line bg-zinc-950 border border-zinc-800 p-4 rounded-2xl text-sm leading-relaxed">
                          {post.content}
                        </div>
                        <div className="text-[10px] text-zinc-500 mt-3 px-1 flex justify-between">
                          <span>{post.chars} characters</span>
                          <span>Optimized for {post.platform}</span>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      {/* Upgrade Modal */}
      <AnimatePresence>
        {showUpgradeModal && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-zinc-900 border border-zinc-700 rounded-3xl max-w-md w-full p-8 text-center"
            >
              <div className="mx-auto w-16 h-16 bg-violet-500/10 rounded-full flex items-center justify-center mb-6">
                <Sparkles className="w-8 h-8 text-violet-400" />
              </div>
              
              <h3 className="text-2xl font-semibold mb-3">You've reached your free limit</h3>
              <p className="text-zinc-300 mb-8">
                You've used all 5 free repurposes this month. Upgrade to Pro for unlimited generations + brand voice training.
              </p>

              <div className="space-y-3">
                <button 
                  onClick={() => {
                    setShowUpgradeModal(false);
                    startFreeTrial();
                  }}
                  className="w-full py-4 saas-gradient hover:brightness-105 rounded-3xl font-semibold text-lg transition-all"
                >
                  Upgrade to Pro — $19/mo
                </button>
                
                <button 
                  onClick={() => setShowUpgradeModal(false)}
                  className="w-full py-3 text-sm text-zinc-400 hover:text-white transition-colors"
                >
                  Maybe later
                </button>
              </div>

              <p className="text-[10px] text-zinc-500 mt-6">
                Cancel anytime. 14-day free trial included.
              </p>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Pricing */}
      <div id="pricing" className="max-w-5xl mx-auto px-6 py-16 border-t border-zinc-800">
        <div className="text-center mb-10">
          <h2 className="text-4xl font-semibold tracking-tight">Simple pricing</h2>
          <p className="text-zinc-400 mt-2">Start free. Upgrade when you love it.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Free */}
          <div className="bg-zinc-900 border border-zinc-700 rounded-3xl p-7">
            <div className="font-semibold">Free</div>
            <div className="mt-6 text-5xl font-semibold">$0</div>
            <ul className="mt-8 space-y-3 text-sm">
              <li className="flex gap-x-3"><Check className="text-emerald-400 mt-0.5" /> 5 repurposes / month</li>
              <li className="flex gap-x-3"><Check className="text-emerald-400 mt-0.5" /> All platforms</li>
            </ul>
            <button onClick={startFreeTrial} className="mt-8 w-full py-3 border border-zinc-600 rounded-3xl font-semibold hover:bg-zinc-800 transition-all">Get started</button>
          </div>

          {/* Pro */}
          <div className="bg-zinc-900 border-2 border-violet-500 rounded-3xl p-7 relative">
            <div className="absolute -top-3 right-7 text-xs font-semibold bg-violet-500 px-4 py-0.5 rounded-3xl">MOST POPULAR</div>
            <div className="font-semibold">Pro</div>
            <div className="mt-6">
              <span className="text-5xl font-semibold">$19</span>
              <span className="text-zinc-400">/mo</span>
            </div>
            <ul className="mt-8 space-y-3 text-sm">
              <li className="flex gap-x-3"><Check className="text-emerald-400 mt-0.5" /> <strong>Unlimited</strong> repurposes</li>
              <li className="flex gap-x-3"><Check className="text-emerald-400 mt-0.5" /> Brand voice training</li>
              <li className="flex gap-x-3"><Check className="text-emerald-400 mt-0.5" /> History & exports</li>
              <li className="flex gap-x-3"><Check className="text-emerald-400 mt-0.5" /> Priority AI</li>
            </ul>
            <button onClick={startFreeTrial} className="mt-8 w-full py-3.5 saas-gradient hover:brightness-105 rounded-3xl font-semibold transition-all">Start 14-day free trial</button>
          </div>

          <div className="bg-zinc-900 border border-zinc-700 rounded-3xl p-7">
            <div className="font-semibold">Team</div>
            <div className="mt-6 text-5xl font-semibold">$49</div>
            <ul className="mt-8 space-y-3 text-sm">
              <li className="flex gap-x-3"><Check className="text-emerald-400 mt-0.5" /> Everything in Pro</li>
              <li className="flex gap-x-3"><Check className="text-emerald-400 mt-0.5" /> Up to 5 team members</li>
            </ul>
            <button className="mt-8 w-full py-3 border border-zinc-600 rounded-3xl font-semibold">Contact sales</button>
          </div>
        </div>
      </div>

      <footer className="border-t border-zinc-800 py-8 text-xs text-zinc-500 text-center">
        Built with ❤️ in Ontario, Canada • RepurposeAI 2026
      </footer>
    </div>
  );
}
