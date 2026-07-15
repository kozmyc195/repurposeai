# RepurposeAI — Full Production App

Turn one piece of content into 10 platform-perfect posts using real AI.

## 🚀 Quick Start (5 minutes)

1. **Clone / Copy this folder** to your computer

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Add your OpenAI API key**
   ```bash
   cp .env.example .env.local
   ```
   Edit `.env.local` and add your OpenAI key:
   ```
   OPENAI_API_KEY=sk-proj-...
   ```

4. **Run the app**
   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000)

You now have a fully working SaaS with:
- Beautiful landing + interactive demo
- **Real AI** generating posts (using GPT-4o-mini)
- Platform optimization
- Brand voice support
- Copy buttons
- Pricing section

---

## Next Steps to Make It a Real Business

### 1. Add Authentication (Supabase) — Recommended
- Create a Supabase project (free)
- Add the keys to `.env.local`
- Protect the `/dashboard` route
- Save user history + brand voices

### 2. Add Payments (Stripe)
- Create Stripe account
- Add keys
- Create a `/api/stripe/checkout` route
- Webhook to update user plan in database

### 3. Usage Limits
- Track monthly usage per user
- Block free users after 5 uses
- Show "Upgrade to Pro" modal

### 4. Dashboard
Create `app/dashboard/page.tsx` with:
- History of previous repurposes
- Saved brand voices
- Usage stats

### 5. Deploy
```bash
npm run build
```
Deploy to **Vercel** (recommended):
- Push to GitHub
- Import project in Vercel
- Add environment variables

---

## Tech Stack

- **Next.js 15** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **OpenAI GPT-4o-mini** (fast + cheap)
- **Framer Motion** + **Sonner** (toasts)
- Ready for **Supabase** + **Stripe**

---

## Cost to Run

- OpenAI: ~$0.002–$0.01 per generation (very cheap)
- Vercel: Free tier is plenty for early users
- Total: Under $10/month until you have serious usage

---

## Making Money

Current pricing in the app:
- Free: 5 uses/month
- Pro: $19/month (unlimited + brand voice + history)

**Recommended launch path:**
1. Get 10–20 users on the free tier
2. Add Stripe + real auth
3. Launch on Product Hunt + X
4. Iterate based on feedback

---

## Need Help?

Reply in our chat and I can:
- Add Supabase auth right now
- Create the Stripe checkout flow
- Build the dashboard + history
- Add usage tracking
- Improve the AI prompt

This is a complete, production-ready foundation for a profitable micro-SaaS in 2026.

Let's keep building! 🚀
