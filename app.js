(() => {
"use strict";
const $ = id => document.getElementById(id);
const STORE = { chats:"nova_chats_v1", tasks:"nova_tasks_v1", settings:"nova_settings_v1" };
let chats = JSON.parse(localStorage.getItem(STORE.chats) || "[]");
let tasks = JSON.parse(localStorage.getItem(STORE.tasks) || "[]");
let currentChat = null;
let busy = false;
const cfg = window.NOVA_CONFIG || {};
const defaults = { apiBase: cfg.API_BASE_URL || "", language:"বাংলা" };
let settings = {...defaults, ...JSON.parse(localStorage.getItem(STORE.settings) || "{}")};

function saveChats(){localStorage.setItem(STORE.chats,JSON.stringify(chats))}
function saveTasks(){localStorage.setItem(STORE.tasks,JSON.stringify(tasks))}
function toast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2400)}
function newChat(){currentChat={id:Date.now(),title:"নতুন কথোপকথন",messages:[],updated:Date.now()};chats.unshift(currentChat);saveChats();renderMessages();$("welcome").classList.remove("hidden");showView("chat")}
function ensureChat(){if(!currentChat){currentChat={id:Date.now(),title:"নতুন কথোপকথন",messages:[],updated:Date.now()};chats.unshift(currentChat)}}
function addMessage(role,text){ensureChat();currentChat.messages.push({role,text});currentChat.updated=Date.now();if(currentChat.title==="নতুন কথোপকথন"&&role==="user")currentChat.title=text.slice(0,35);saveChats();renderMessages()}
function renderMessages(){const box=$("messages");box.innerHTML="";if(!currentChat)return;currentChat.messages.forEach(m=>{const row=document.createElement("div");row.className="message "+m.role;const av=document.createElement("div");av.className="avatar";av.textContent=m.role==="user"?"তুমি":"N";const b=document.createElement("div");b.className="bubble";b.textContent=m.text;row.append(av,b);box.append(row)});box.scrollTop=box.scrollHeight}
function showView(name){document.querySelectorAll(".view").forEach(v=>v.classList.remove("active"));$(name+"View").classList.add("active");document.querySelectorAll(".side-link").forEach(b=>b.classList.toggle("active",b.dataset.view===name));const titles={chat:"AI Assistant",agent:"Autonomous Agent",tasks:"আমার কাজ",history:"চ্যাট ইতিহাস",settings:"সেটিংস"};$("pageTitle").textContent=titles[name]||"NOVA AI";$("sidebar").classList.remove("open");if(name==="tasks")renderTasks();if(name==="history")renderHistory();if(name==="settings")loadSettings()}
async function askAI(messages,mode="chat"){
 const base=(settings.apiBase||"").replace(/\/+$/,"");
 if(!base||base.includes("YOUR-WORKER"))throw new Error("প্রথমে Settings থেকে Cloudflare Worker URL সেট করো।");
 const res=await fetch(base+"/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages,mode,language:settings.language})});
 const data=await res.json().catch(()=>({}));
 if(!res.ok)throw new Error(data.error||"Backend error: "+res.status);
 return data.text||"কোনো উত্তর পাওয়া যায়নি।";
}
async function send(text){
 text=(text||"").trim();if(!text||busy)return;
 $("welcome").classList.add("hidden");$("promptInput").value="";addMessage("user",text);busy=true;$("sendBtn").disabled=true;
 const wait=document.createElement("div");wait.className="message assistant";wait.id="typing";wait.innerHTML='<div class="avatar">N</div><div class="bubble">NOVA ভাবছে...</div>';$("messages").append(wait);
 try{const reply=await askAI(currentChat.messages.map(m=>({role:m.role==="assistant"?"model":"user",text:m.text})),"chat");$("typing")?.remove();addMessage("assistant",reply)}
 catch(e){$("typing")?.remove();addMessage("assistant","দুঃখিত, সংযোগ করা যায়নি। "+e.message)}
 finally{busy=false;$("sendBtn").disabled=false;$("messages").scrollTop=$("messages").scrollHeight}
}
function renderTasks(){const box=$("taskList");box.innerHTML="";if(!tasks.length){box.innerHTML='<p class="muted">এখনো কোনো কাজ যোগ করা হয়নি।</p>';return}tasks.forEach(t=>{const row=document.createElement("div");row.className="task-item"+(t.done?" done":"");const label=document.createElement("label"),cb=document.createElement("input"),span=document.createElement("span"),del=document.createElement("button");cb.type="checkbox";cb.checked=t.done;cb.onchange=()=>{t.done=cb.checked;saveTasks();renderTasks()};span.textContent=t.text;label.append(cb,span);del.className="danger-btn";del.textContent="মুছুন";del.onclick=()=>{tasks=tasks.filter(x=>x.id!==t.id);saveTasks();renderTasks()};row.append(label,del);box.append(row)})}
function renderHistory(){const box=$("historyList");box.innerHTML="";if(!chats.length){box.innerHTML='<p class="muted">কোনো চ্যাট নেই।</p>';return}chats.forEach(c=>{const row=document.createElement("div");row.className="history-item";const title=document.createElement("span");title.textContent=c.title;const count=document.createElement("small");count.textContent=c.messages.length+" messages";row.append(title,count);row.onclick=()=>{currentChat=c;$("welcome").classList.toggle("hidden",!!c.messages.length);renderMessages();showView("chat")};box.append(row)})}
function loadSettings(){$("backendUrl").value=settings.apiBase||"";$("language").value=settings.language||"বাংলা"}
function saveSettings(){settings.apiBase=$("backendUrl").value.trim();settings.language=$("language").value;localStorage.setItem(STORE.settings,JSON.stringify(settings));$("settingsSaved").textContent="সংরক্ষণ হয়েছে";setTimeout(()=>$("settingsSaved").textContent="",2000)}
function runAgent(){const goal=$("agentGoal").value.trim();if(!goal){toast("আগে কাজের নির্দেশ লিখো");return}const out=$("agentResult");out.classList.remove("hidden");out.textContent="Agent পরিকল্পনা তৈরি করছে...";askAI([{role:"user",text:goal}],"agent").then(text=>{out.textContent=text;const add=document.createElement("button");add.className="secondary-btn";add.textContent="চ্যাটে খুলুন";add.onclick=()=>{newChat();send("এই Agent পরিকল্পনাটি নিয়ে কাজ চালিয়ে যাও:\n"+text)};out.append(document.createElement("br"),add)}).catch(e=>out.textContent="Agent চালু করা যায়নি: "+e.message)}
function voiceInput(){const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){toast("এই ব্রাউজারে Voice Input সমর্থিত নয়");return}const rec=new SR();rec.lang="bn-BD";rec.interimResults=false;rec.onstart=()=>toast("শুনছি...");rec.onerror=()=>toast("ভয়েস নেওয়া যায়নি");rec.onresult=e=>{$("promptInput").value=e.results[0][0].transcript};rec.start()}
$("sendBtn").onclick=()=>send($("promptInput").value);
$("promptInput").addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();send($("promptInput").value)}});
$("voiceBtn").onclick=voiceInput;$("newChat").onclick=newChat;$("runAgent").onclick=runAgent;$("clearAgent").onclick=()=>{$("agentGoal").value="";$("agentResult").classList.add("hidden")};
$("addTask").onclick=()=>{const v=$("taskInput").value.trim();if(!v)return;tasks.unshift({id:Date.now(),text:v,done:false});$("taskInput").value="";saveTasks();renderTasks()};
$("saveSettings").onclick=saveSettings;$("clearHistory").onclick=()=>{if(confirm("সব চ্যাট মুছে ফেলবে?")){chats=[];currentChat=null;saveChats();renderHistory();renderMessages();toast("চ্যাট মুছে ফেলা হয়েছে")}};
$("themeBtn").onclick=()=>{document.body.classList.toggle("light");localStorage.setItem("nova_light",document.body.classList.contains("light")?"1":"0")};
$("menuBtn").onclick=()=>$("sidebar").classList.toggle("open");
document.querySelectorAll("[data-view]").forEach(b=>b.onclick=()=>showView(b.dataset.view));
document.querySelectorAll("[data-prompt]").forEach(b=>b.onclick=()=>{showView("chat");send(b.dataset.prompt)});
if(localStorage.getItem("nova_light")==="1")document.body.classList.add("light");
if(chats.length){currentChat=chats[0];$("welcome").classList.toggle("hidden",!!currentChat.messages.length);renderMessages()}else newChat();
if("serviceWorker" in navigator && location.protocol.startsWith("http"))navigator.serviceWorker.register("./service-worker.js").catch(()=>{});
})();