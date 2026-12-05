# বিয়ের আমন্ত্রণ ওয়েবসাইট (v0.3 — ড্যাশবোর্ড + গান)

React + Vite সাইট। কনটেন্ট, ছবি, গান আর অতিথির উত্তর — সবকিছু `/admin` ড্যাশবোর্ড থেকে চালানো যায়।
ডেটা থাকে **Supabase**-এ (ফ্রি প্ল্যানেই চলে)। সাইট চলে Vercel-এ, কোড GitHub-এ।

## নতুন কী আছে
- `/admin` — লগইন করে সব লেখা, তারিখ, অনুষ্ঠান, কর্মসূচি, যোগাযোগ বদলানো; ছবি আপলোড; গান আপলোড
- অতিথির RSVP ফর্মের উত্তর দেখা, খোঁজা, ফিল্টার করা, Excel/CSV নামানো
- শুভেচ্ছা বার্তা আপনি অনুমোদন দিলে তবেই সাইটে দেখায়
- ডানদিকে নিচে স্পিকার বাটন (মিউট / আনমিউট)। **খাম খোলার পর** থেকে গান শুরু হয়
- Supabase না জুড়লেও সাইট আগের মতোই চলে (নমুনা কনটেন্ট দেখায়)

## একবারের সেটআপ (প্রায় ১৫ মিনিট)

### ১. Supabase প্রজেক্ট
1. https://supabase.com → New project (নাম যা খুশি, একটি পাসওয়ার্ড দিন, Region: Singapore)
2. বাঁ মেনু **SQL Editor → New query** → `supabase/schema.sql` ফাইলের সবটুকু পেস্ট করে **Run**
3. **Authentication → Users → Add user → Create new user**: আপনার ইমেইল ও পাসওয়ার্ড দিন (এটাই ড্যাশবোর্ডের লগইন)
4. **Authentication → Sign In / Providers** (বা Settings) এ গিয়ে **"Allow new users to sign up" বন্ধ করুন** — নাহলে অন্য কেউ একাউন্ট খুলে ড্যাশবোর্ডে ঢুকতে পারবে
5. **Project Settings → API** থেকে `Project URL` ও `anon public` key কপি করুন

### ২. Vercel-এ দুটি মান যোগ
Vercel → আপনার Project → **Settings → Environment Variables**:

| Name | Value |
|---|---|
| `VITE_SUPABASE_URL` | Project URL |
| `VITE_SUPABASE_ANON_KEY` | anon public key |

তারপর **Deployments → ⋯ → Redeploy**।

### ৩. কোড GitHub-এ তুলুন
এই ফোল্ডারের ফাইলগুলো আপনার রিপোজিটরিতে আগের ফাইলের জায়গায় বসান (`.env` ফাইল কখনো GitHub-এ দেবেন না), commit ও push করুন। Vercel নিজে থেকে deploy করবে।

### ৪. ব্যবহার
`https://আপনার-সাইট.vercel.app/admin` → লগইন → কনটেন্ট বদলান → **পরিবর্তন সংরক্ষণ করুন**।

## নিজের কম্পিউটারে চালাতে
```
npm install
cp .env.example .env     # তারপর .env-এ Supabase মান বসান
npm run dev
```

## গান সম্পর্কে
- ড্যাশবোর্ড → **গান** থেকে MP3 আপলোড করুন (২৪ MB পর্যন্ত; ৩–৫ MB হলে সবচেয়ে ভালো)।
- ফোনে ব্রাউজার গান নিজে থেকে চালাতে দেয় না; তাই অতিথি খামের বোতামে চাপ দিলেই (সেই চাপ থেকেই) গান "আনলক" হয় এবং খাম খোলা শেষ হলে ০:০০ থেকে বাজতে শুরু করে।
- ডানদিকের নিচের বাটন: চালু থাকলে স্পিকারে তরঙ্গ, মিউট করলে ✕ চিহ্ন।

## নিরাপত্তা
- অতিথিরা শুধু উত্তর **পাঠাতে** পারে, অন্য কারও উত্তর পড়তে পারে না।
- সব সম্পাদনা শুধু লগইন করা অ্যাডমিন করতে পারে (Supabase Row Level Security)।
- `anon` key সাইটের কোডে থাকাই নিয়ম — এটা গোপন নয়, ওপরের নিয়মগুলোই সুরক্ষা দেয়। `service_role` key কখনো ব্যবহার করবেন না।

## Auto-scroll, car and couple animation (v4)
- 4 s after the envelope opens the groom boards the car, then the page scrolls by itself (flowers fall).
- Visitor scrolling pauses it; 2 s after they stop it continues. A small pause button sits above the music button.
- At the very end the gate opens, the bride walks out, the groom steps out of the car and they hold hands.
- Dashboard → স্ক্রল: turn auto-scroll on/off and set the speed (px per second).

## Wedding journey redesign

The guest-facing invitation now uses a ribbon-tied envelope intro with staged envelope folds, followed by a modern wedding-car journey. The animated scene includes the groom in a grey suit and bride in a white gown, a continuously moving road, looping rickshaw/traffic, flying birds, and scenery that changes as guests scroll through the invitation. The existing invitation content, admin route, Supabase integration, RSVP, wishes, gallery, music, and auto-scroll code have been retained.

Install dependencies with `npm install`, then run `npm run dev` or `npm run build` as usual.
