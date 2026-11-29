const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type"
};
const json = (data, status=200) => new Response(JSON.stringify(data), {
  status, headers: { ...cors, "Content-Type": "application/json; charset=utf-8" }
});
const SYSTEM = `তুমি NOVA AI, একজন সহায়ক বাংলা-প্রথম ব্যক্তিগত AI assistant। ব্যবহারকারীর প্রশ্নের সঠিক, পরিষ্কার ও বাস্তবসম্মত উত্তর দেবে। অজানা বিষয় জানো বলে দাবি করবে না। ফোনের অন্য অ্যাপ নিয়ন্ত্রণ, ফাইল দেখা, বার্তা পাঠানো বা অনলাইন কেনাকাটা নিজে করতে পারো বলে দাবি করবে না। কোনো কাজের জন্য বাহ্যিক অনুমতি, API বা মানুষের পদক্ষেপ প্রয়োজন হলে তা স্পষ্ট বলবে। Agent mode-এ লক্ষ্য বিশ্লেষণ করে ধাপে ধাপে পরিকল্পনা, প্রয়োজনীয় উপকরণ, সীমাবদ্ধতা এবং যাচাইয়ের ধাপ দেবে।`;

export default {
 async fetch(request, env) {
  if (request.method === "OPTIONS") return new Response(null, {headers:cors});
  const url = new URL(request.url);
  if (url.pathname === "/" || url.pathname === "/health") return json({name:"NOVA AI Backend",status:"ok"});
  if (url.pathname !== "/api/chat") return json({error:"Not found"},404);
  if (request.method !== "POST") return json({error:"Method not allowed"},405);
  if (!env.GEMINI_API_KEY) return json({error:"Backend administrator has not configured GEMINI_API_KEY."},503);
  try {
   const body = await request.json();
   const messages = Array.isArray(body.messages) ? body.messages.slice(-20) : [];
   const mode = body.mode === "agent" ? "agent" : "chat";
   const language = typeof body.language === "string" ? body.language.slice(0,40) : "বাংলা";
   if (!messages.length) return json({error:"messages is required"},400);
   const contents = messages.map(m => ({
    role: m.role === "model" ? "model" : "user",
    parts: [{text: String(m.text || "").slice(0,12000)}]
   })).filter(m => m.parts[0].text);
   if (!contents.length) return json({error:"Message is empty"},400);
   const instruction = SYSTEM + `\nউত্তরের ভাষা: ${language}।` +
    (mode === "agent" ? "\nএটি Agent planning mode। লক্ষ্যকে ছোট ছোট বাস্তবসম্মত ধাপে ভাগ করো। প্রতিটি ধাপে কী করা যাবে, কী অনুমতি লাগবে, কী ফলাফল প্রত্যাশিত এবং কীভাবে যাচাই হবে তা উল্লেখ করো। কোনো কাজ সম্পন্ন হয়েছে বলে দাবি করবে না যদি বাস্তবে করা না হয়ে থাকে।" : "");
   const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key="+encodeURIComponent(env.GEMINI_API_KEY), {
    method:"POST",
    headers:{"Content-Type":"application/json"},
    body:JSON.stringify({
     systemInstruction:{parts:[{text:instruction}]},
     contents,
     generationConfig:{temperature:0.7,maxOutputTokens:2048}
    })
   });
   const result = await response.json();
   if (!response.ok) return json({error:result.error?.message || "Gemini API request failed"},response.status);
   const text = result.candidates?.[0]?.content?.parts?.map(p=>p.text||"").join("\n") || "উত্তর পাওয়া যায়নি।";
   return json({text,mode});
  } catch (err) {
   return json({error:err.message || "Unexpected server error"},500);
  }
 }
};