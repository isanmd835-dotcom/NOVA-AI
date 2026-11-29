# NOVA AI — Starter App

বাংলা-প্রথম Personal AI Assistant-এর একটি PWA + Cloudflare Worker starter project।

## এই সংস্করণে যা আছে
- Responsive chat UI
- Gemini API-ভিত্তিক chat backend
- Agent planning mode (পরিকল্পনা তৈরি করে; ফোনের অ্যাপ নিয়ন্ত্রণ করে না)
- Browser speech recognition থাকলে voice input
- Local chat history ও task list
- Settings-এ backend URL
- PWA manifest ও service worker

## ১. GitHub-এ প্রকাশ
1. GitHub-এ `NOVA-AI` নামে repository তৈরি করো।
2. ZIP extract করে সব ফাইল repository-তে upload করো।
3. `config.js`-এ `API_BASE_URL`-এর জায়গায় Worker URL বসাও।
4. Repository Settings → Pages → Deploy from a branch → `main` এবং `/ (root)` নির্বাচন করো।
5. প্রকাশিত GitHub Pages URL খুলে Settings-এ Worker URL সংরক্ষণ করো।

## ২. Cloudflare Worker তৈরি
1. Cloudflare account খুলে Workers & Pages → Create → Worker নির্বাচন করো।
2. `backend/worker.js`-এর সম্পূর্ণ কোড Worker editor-এ paste করে Deploy করো।
3. Worker → Settings → Variables and Secrets-এ `GEMINI_API_KEY` নামে Secret তৈরি করো।
4. Google AI Studio থেকে পাওয়া API key Secret value হিসেবে দাও। Key কখনো frontend-এ রাখবে না।
5. Worker URL কপি করে `config.js`-এ বসাও।

## ৩. Gemini API
Google AI Studio-তে API key তৈরি করো। ফ্রি ব্যবহারে quota ও model availability পরিবর্তিত হতে পারে। API key গোপন রাখবে; এই starter project key-টি শুধু Cloudflare Worker-এ ব্যবহার করে।

## নিরাপত্তা ও সীমাবদ্ধতা
- এই PWA Android-এর অন্য অ্যাপ নিয়ন্ত্রণ করতে পারে না।
- Agent mode বর্তমানে AI-ভিত্তিক পরিকল্পনা তৈরি করে, বাস্তব জগতের কাজ execute করে না।
- Voice input browser-এর SpeechRecognition support-এর ওপর নির্ভরশীল।
- Chat history ও task list এই ডিভাইসের localStorage-এ থাকে; browser data মুছলে হারাতে পারে।
- Production ব্যবহারের আগে authentication, rate limiting, abuse protection, stricter CORS, privacy policy এবং server-side logging controls যোগ করতে হবে।
- API key, password বা ব্যক্তিগত তথ্য কাউকে পাঠাবে না।

## Local test
Static server দিয়ে root folder serve করো। `file://` থেকে PWA/service worker নির্ভরযোগ্যভাবে কাজ করবে না।
