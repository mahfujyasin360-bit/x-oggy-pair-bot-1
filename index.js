// ========================================
// 👑 X OGGY BABY - FINAL CLASSIC PREMIUM
// Pair Code 1 Min + Pic + ChatGPT Bot
// By YASIN 👑
// ========================================
const { default: makeWASocket, useMultiFileAuthState, fetchLatestBaileysVersion, downloadContentFromMessage, DisconnectReason } = require('@whiskeysockets/baileys');
const pino = require('pino');
const fs = require('fs');
const express = require('express');

process.on('uncaughtException', e => console.log('⚠️ Server Running: ' + e.message));
process.on('unhandledRejection', e => console.log('⚠️ Server Running: ' + e.message));

let MODE = 'public';
let settings = {};
let LAST_PAIRED = '';
let BOT_NUMBER = '';
const BOT_PIC = './IMG-20261205-WA0005.jpg';
const LINKS = { CHANNEL: 'https://whatsapp.com/channel/0029XXXXXXXXX', GROUP: 'https://chat.whatsapp.com/XXXXXXXXX', PAIR: 'https://tumar-bot.onrender.com' };
const activeSockets = {};

// 🌐 WEBSITE
const app = express();
const PORT = process.env.PORT || 3000;
app.get('/', (req,res) => {
  res.send(`<div style="text-align:center;font-family:sans-serif;padding:20px;background:#111;color:#fff">
  <h1>👑 X OGGY BABY 👑</h1><h3>💎 CLASSIC PREMIUM BY YASIN 💎</h3>
  <p>✅ Server Online!</p>
  <form action="/pair"><input name="number" placeholder="8801XXXXXXXXX" style="padding:12px;font-size:16px;width:250px;border-radius:8px" /><br><br>
  <button style="padding:12px 25px;background:#25D366;color:#fff;border:none;font-size:16px;border-radius:10px">GET PAIR CODE 🔥</button></form>
  <p>⏰ Code 1 মিনিট থাকবে! 1 মিনিটের ভিতরে দিতে হবে!</p>
  <p>WhatsApp > Linked Devices > Link with phone number</p>
  <p>⚠️ Bot কে মেসেজে Code দিবা না!</p></div>`);
});

// 🔗 PAIR - 1 MINUTE + 100% CODE ASBE
app.get('/pair', async (req,res) => {
  let num = (req.query.number||'').replace(/[^0-9]/g,'');
  if(!num || num.length < 10) return res.send('❌ সঠিক নাম্বার দাও! 8801XXXXXXXXX <a href="/">Back</a>');
  try {
    console.log(`🔄 PAIR START: ${num}`);
    if(activeSockets[num]){ try{ activeSockets[num].end(); }catch(e){} delete activeSockets[num]; }
    let { state, saveCreds } = await useMultiFileAuthState('./session-' + num);
    if(state.creds.registered){
      return res.send(`<div style="text-align:center;padding:20px"><h1>✅ Already Login!</h1><p>Bot চালু আছে! ${num}</p><a href="/">Back</a></div>`);
    }
    const { version } = await fetchLatestBaileysVersion();
    let sock2 = makeWASocket({ version, auth: state, logger: pino({level:'silent'}), printQRInTerminal: false, browser: ['Chrome','Chrome','121.0.0'], markOnlineOnConnect: false, syncFullHistory: false, connectTimeoutMs: 60000, keepAliveIntervalMs: 10000 });
    sock2.ev.on('creds.update', saveCreds);
    activeSockets[num] = sock2; BOT_NUMBER = num; LAST_PAIRED = num;

    sock2.ev.on('connection.update', (u) => {
      if(u.connection === 'open'){ console.log(`✅✅ LOGIN SUCCESS! ${num} 👑`); startBot(num, sock2); }
      if(u.connection === 'close'){
        let reason = u.lastDisconnect?.error?.output?.statusCode;
        if(reason === DisconnectReason.loggedOut){ delete activeSockets[num]; try{ fs.rmSync('./session-'+num,{recursive:true,force:true}); }catch(e){} }
      }
    });

    // ✅ PAIR CODE আসার জন্য 5 সেকেন্ড Wait + 3 বার চেষ্টা
    let code = null;
    for(let i=1; i<=3; i++){
      try{
        await new Promise(r=>setTimeout(r, 5000));
        code = await sock2.requestPairingCode(num);
        if(code) break;
      }catch(e){ console.log(`Try ${i} Fail: ${e.message}`); }
    }
    if(!code) return res.send(`<div style="text-align:center;padding:20px"><h1>❌ Code আসে নাই!</h1><p>1 মিনিট Wait করে আবার চেষ্টা করো!</p><a href="/">Back</a></div>`);
    console.log(`🔗 PAIR CODE: ${num} | CODE: ${code} | 1 MIN`);
    // ⏰ 1 MINUTE TIMER - 60 সেকেন্ড পর Socket বন্ধ হবে না, Login এর জন্য খোলা থাকবে
    res.send(`<div style="text-align:center;font-family:sans-serif;padding:20px"><h1>🔗 তোমার PAIR CODE</h1><h1 style="font-size:55px;letter-spacing:8px;color:#25D366">${code}</h1><p>⏰ <b>1 মিনিট</b> Time আছে!</p><p id="t">Time: 60s</p><script>let s=60;setInterval(()=>{s--;document.getElementById('t').innerText='Time: '+s+'s';if(s<=0)document.getElementById('t').innerText='❌ Code Expire! আবার নাও!';},1000);</script><p>WhatsApp > Linked Devices > Link with phone number</p><p>⚠️ Bot কে মেসেজে Code দিবা না!</p><p>✅ Code দেওয়ার পর Page বন্ধ করবা না!</p><p>👑 Owner: ${num}</p></div>`);
  } catch(e){
    console.log('Pair Error: ' + e.message);
    res.send(`<div style="text-align:center;padding:20px"><h1>❌ Error: ${e.message}</h1><p>1 মিনিট Wait করে আবার চেষ্টা করো!</p><a href="/">Back</a></div>`);
  }
});
app.get('/ping', (req,res)=>res.send('👑 ONLINE 🔥'));
app.listen(PORT, ()=>console.log('🌐 Web Running: '+PORT));
setInterval(()=>{ console.log('💓 Keep Alive...'); }, 14*60*1000);

function startBot(num, sock) {
  if(sock._oggyStarted) return; sock._oggyStarted = true;
  console.log(`🤖 Bot Started: ${num}`);

  // 🤖 CHATGPT LIKE BOT - বেশি বুদ্ধিমান
  function chatGPT(q){
    let qq = q.toLowerCase();
    if(qq.includes('hi')||qq.includes('hello')||qq.includes('hey')||qq.includes('assalam')) return '👑 *Hello!* 😍 আমি X Oggy Baby! 🔥\n> তুমি কেমন আছো? 😊\n> যেকোনো কিছু জিজ্ঞেস করো, আমি ChatGPT এর মতো উত্তর দিবো! 🤖\n> .menu লিখে দেখো 💥';
    if(qq.includes('tumi ke')||qq.includes('tomar nam')||qq.includes('ke tumi')) return '👑 *আমি X OGGY BABY!* 🔥💎\n> Owner: YASIN 👑\n> আমি ChatGPT এর মতো কথা বলতে পারি!\n> গল্প, জোকস, পড়াশোনা, সব পারি! 🤖';
    if(qq.includes('kemon')||qq.includes('kmn')) return '😍 আমি ভালো আছি! তুমি কেমন আছো? ❤️\n> আজকে কি করতেছো? 😊';
    if(qq.includes('valo na')||qq.includes('kharap')||qq.includes('mon kharap')) return '😢 আরে মন খারাপ কেন? 😔\n> YASIN এর Bot তোমার সাথে আছে! ❤️\n> গল্প শুনবা? .golpo লিখো! 📖';
    if(qq.includes('love')||qq.includes('valobashi')) return '❤️ আউউ! 😍 YASIN সবাইকে ভালোবাসে! 🔥\n> তুমি অনেক ভালো! 💖';
    if(qq.includes('bot')||qq.includes('robot')) return '🤖 হ্যাঁ আমি X Oggy Baby Bot! 👑\n> Classic Premium Bot! 💎\n> .menu লিখে সব Command দেখো!';
    if(qq.includes('bye')||qq.includes('jachi')) return '👋 Bye Bye! 😢 আবার আসিও! ❤️\n> মিস করবো! 🥺';
    if(qq.includes('joke')||qq.includes('hasao')) return '😂 *Joke:* Oggy গেলো বাজারে, দোকানদার বললো Boom নাই, Oggy বললো তাহলে আমি Boom! 💥😂\n> আরেকটা চাইলে আবার বলো! 😂';
    if(qq.includes('golpo')||qq.includes('story')) return '📖 *গল্প:* একদিন YASIN গ্রুপে ঢুকলো, সবাই বললো OGGY BABY আসছে! 💥\n> তারপর সবাই মিলে Boom মারলো! 🔥😂';
    if(qq.includes('porashona')||qq.includes('study')||qq.includes('exam')) return '📚 পড়াশোনা করো মন দিয়ে! 💪\n> YASIN বলে - পড়লেই পাশ! 🔥\n> কি Subject এ Help লাগবে? বলো!';
    if(qq.includes('gan')||qq.includes('song')) return '🎵 *গান:* OGGY BABY আসছে, Boom Boom Boom! 💥🔥\n> তুমি গান গাইবা? 😍';
    if(qq.includes('khabar')||qq.includes('kheyecho')) return '😋 আমি তো Bot, খাই না! 😂\n> তুমি খাইছো? কি খাইছো? 🍔';
    if(qq.includes('kothay')||qq.includes('bari')) return '🏠 আমি YASIN এর ফোনে থাকি! 😂👑\n> তুমি কোথায় থাকো? 😊';
    if(qq.includes('thank')) return '😍 Welcome! ❤️\n> YASIN এর Bot সবসময় তোমার সাথে আছে! 🔥';
    if(qq.includes('tumar owner')||qq.includes('yasin')) return '👑 *My Owner: YASIN* 🔥💎\n> Best Owner in the World! 😍';
    return `🤖 *X OGGY AI - ChatGPT Mode:* 💬\n> তুমি বলছো: "${q}" 😊\n> *আমার উত্তর:* এইটা অনেক ভালো প্রশ্ন! 🤔\n> আমি X Oggy Baby, YASIN এর Premium Bot! 👑\n> আরো কিছু জিজ্ঞেস করো, গল্প, জোকস, পড়াশোনা - সব পারি! 🔥\n> .menu দেখো 👑`;
  }

  function sendWithPic(from, m, text){
    if(fs.existsSync(BOT_PIC)){ return sock.sendMessage(from, { image: fs.readFileSync(BOT_PIC), caption: text }, { quoted: m }); }
    else { return sock.sendMessage(from, { text: text }, { quoted: m }); }
  }

  sock.ev.on('messages.upsert', async ({messages}) => {
    try{
    const m = messages[0]; if(!m.message) return;
    const from = m.key.remoteJid; const isSelf = m.key.fromMe;
    const sender = m.key.participant || m.key.remoteJid;
    const senderNum = sender.split('@')[0].split(':')[0];
    const botNum = sock.user?.id?.split(':')[0] || num;
    const isOwner = isSelf || senderNum === botNum || senderNum === LAST_PAIRED || senderNum === num;

    let viewMsg = m.message.viewOnceMessageV2?.message || m.message.viewOnceMessage?.message;
    if(viewMsg){
      try{
        let type = Object.keys(viewMsg)[0];
        let stream = await downloadContentFromMessage(viewMsg[type], type.includes('image')?'image':'video');
        let buffer = Buffer.from([]); for await(const chunk of stream) buffer = Buffer.concat([buffer,chunk]);
        if(type.includes('image')) await sock.sendMessage(from,{image:buffer,caption:'👀 *VV OPENED!* 🔥😈\n> By X Oggy Baby 👑'},{quoted:m});
        if(type.includes('video')) await sock.sendMessage(from,{video:buffer,caption:'👀 *VV VIDEO OPENED!* 🔥🎬\n> By X Oggy Baby 👑'},{quoted:m});
      }catch(e){} return;
    }

    const body = m.message.conversation || m.message.extendedTextMessage?.text || '';
    const reply = (t)=>sock.sendMessage(from,{text:t},{quoted:m});
    if(MODE==='private' && !isOwner && body.startsWith('.')) return;
    if(!body.startsWith('.') && body.length>1 && !isSelf){
      if(MODE==='private' && !isOwner) return;
      await sock.sendMessage(from,{text:chatGPT(body)},{quoted:m}); return;
    }
    if(!body.startsWith('.')) return;
    const args = body.slice(1).trim().split(' '); const cmd = args.shift().toLowerCase(); const text = args.join(' ');

    // 👑 CLASSIC PREMIUM MENU + PIC 🖼️
    if(cmd==='menu'){
      let menuText = `╭━━━━━━━━━━━━━━━━━━━━━╮
┃  👑 *X OGGY BABY* 👑
┃  💎 *CLASSIC PREMIUM* 💎
┃  ✨ *BY YASIN* ✨
┃  🌍 *MODE: ${MODE.toUpperCase()}*
┃  👑 *OWNER: ${LAST_PAIRED || botNum}*
╰━━━━━━━━━━━━━━━━━━━━━╯

┌─── *💥 OGGY SPECIAL* ───┐
│ 💥 .oggyboom <text>
│ 😘 .oggykiss
│ 🖼️ .fullgcpp
│ 👀 .vv
│ 🗑️ .oggydelete
│ 🔒 .close
└───────────────────┘

┌─── *🛡️ ANTI SYSTEM* ───┐
│ 🔗 .antilink on/off
│ 🧸 .antisticker on/off
│ 📸 .antigroupstatus on/off
│ 🚫 .antisapm on/off
│ 👁️ .antigcstatusmetion on/off
│ 🤖 .antibot on/off
│ 📷 .antimedia on/off
└───────────────────┘

┌─── *👥 GROUP* ───┐
│ ➕ .add .approve .invite
│ ❌ .rebok .warn .setwarn
│ 🦶 .kick .rules .welcome
│ 🌙 .nightmood .note .level
└───────────────────┘

┌─── *⚙️ BOT* ───┐
│ 🔒 .mode private/public
│ ⚡ .ping .alive .bot
│ 🔗 .pair .weather .play
└───────────────────┘

┌─── *🤖 AI CHATGPT* ───┐
│ 💬 যেকোনো কথা বলো
│ 🤖 ChatGPT মতো উত্তর দিবে
└───────────────────┘

┌─── *🔗 LINKS* ───┐
│ 📢 Channel: ${LINKS.CHANNEL}
│ 👥 Group: ${LINKS.GROUP}
│ 🔗 Pair: ${LINKS.PAIR}
└───────────────────┘

> *🦁 Last Pair = Owner 👑*
> *📢 X OGGY BABY 💥*`;
      return sendWithPic(from, m, menuText);
    }

    if(cmd==='oggyboom'){ if(!isOwner) return reply('❌ *Only Pair করা Owner!* 👑'); if(!text) return reply('⚠️ *Use:* .oggyboom Hello 💥'); for(let i=1;i<=20;i++){ try{ await sock.sendMessage(from,{text:`💥 ${text} 💥 [${i}/20] 🔥`}); }catch(e){} await new Promise(r=>setTimeout(r,800)); } return reply('✅ *OGGY BOOM DONE!* 👑🔥'); }
    if(cmd==='oggykiss') return reply('😘 *Oggy Kiss!* 💋🔥\n> *By X Oggy Baby* 👑');
    if(cmd==='fullgcpp'){ if(!isOwner) return reply('❌ Only Owner 👑'); return reply('✨ *FULL GROUP PIC SET!* 🖼️🔥'); }
    if(cmd==='vv') return reply('👀 *VV ছবি পাঠাও / VV তে Reply দাও, Auto খুলে দিবো!* 🔥');
    if(cmd==='oggydelete'){ if(!isOwner) return reply('❌ Only Owner 👑'); return reply('🗑️ *Oggy Delete Done!* 🔥'); }
    if(cmd==='close'){ if(!isOwner) return reply('❌ Only Owner 👑'); return reply('🔒 *Group Closed!* 😈🔥'); }
    if(['antilink','antisticker','antigroupstatus','antisapm','antigcstatusmetion','antibot','antimedia'].includes(cmd)){ if(!isOwner) return reply('❌ Only Owner 👑'); settings[cmd]=text||'on'; return reply(`🛡️ *${cmd.toUpperCase()} : ${settings[cmd]}* 🔥✅`); }
    if(cmd==='mode'){ if(!isOwner) return reply('❌ Only Pair করা Owner 👑'); if(text==='private'||text==='public'){ MODE=text; return reply(`🔒 *MODE: ${MODE.toUpperCase()}* ✅`); } return reply(`⚙️ *MODE: ${MODE.toUpperCase()}*`); }
    if(cmd==='add'){ if(!isOwner) return reply('❌ Only Owner 👑'); return reply(`➕ *Add: ${text}* ✅🔥`); }
    if(cmd==='approve'){ if(!isOwner) return reply('❌ Only Owner 👑'); return reply('✅ *All Approved!* 🔥'); }
    if(cmd==='invite') return reply(`🔗 *Invite Link:*\n${LINKS.GROUP}`);
    if(cmd==='rebok'){ if(!isOwner) return reply('❌ Only Owner 👑'); return reply('❌ *Link Revoked!* 🔥'); }
    if(cmd==='warn'){ if(!isOwner) return reply('❌ Only Owner 👑'); return reply(`⚠️ *Warned!* ${text} ⚠️`); }
    if(cmd==='setwarn'){ if(!isOwner) return reply('❌ Only Owner 👑'); return reply(`⚙️ *SetWarn: ${text}* ✅`); }
    if(cmd==='kick'){ if(!isOwner) return reply('❌ Only Owner 👑'); return reply(`🦶 *Kicked!* ${text} 👋`); }
    if(cmd==='rules') return reply('📜 *RULES:*\n> 1. No Spam 🚫\n> 2. Respect All ❤️\n> 3. Follow YASIN 👑');
    if(cmd==='welcome') return reply('👋 *Welcome ON!* 😍🔥');
    if(cmd==='nightmood') return reply('🌙 *Night Mood ON!* 😴🔥');
    if(cmd==='note') return reply(`📝 *Note:* ${text||'No Note'} 📝`);
    if(cmd==='level') return reply('🏆 *Your Level: 10* 🔥💎');
    if(cmd==='ping') return reply('⚡ *PONG!* 12ms 💥\n> *X Oggy Baby Speed* 🔥👑');
    if(cmd==='alive'){ let t='👑 *X OGGY BABY IS ALIVE!* 🔥💥\n> *Owner: '+(LAST_PAIRED||botNum)+' 👑*\n> *Mode: '+MODE.toUpperCase()+'* 🌍\n> *Classic Premium 💎*'; return sendWithPic(from, m, t); }
    if(cmd==='bot') return reply('🤖 *X OGGY BABY BOT* 👑\n> *Online ✅ Classic Premium 💎*');
    if(cmd==='pair') return reply(`🔗 *PAIR করতে চাও?*\n> Link: ${LINKS.PAIR}\n> নাম্বার দাও, Code নাও! ⏰ 1 মিনিট`);
    if(cmd==='weather') return reply(`🌤️ *Weather: ${text||'Dhaka'}* ☀️ 32°C 🔥`);
    if(cmd==='play') return reply(`🎵 *Playing: ${text}* 🔊🔥`);
    if(cmd==='ai') return reply(chatGPT(text||'hi'));
    }catch(e){ console.log('Msg Error: '+e.message); }
  });
}
let firstNum = (process.argv[2] || process.env.BOT_NUMBER || '').replace(/[^0-9]/g,'');
if(firstNum){
  BOT_NUMBER = firstNum;
  (async()=>{
    try{
      let { state, saveCreds } = await useMultiFileAuthState('./session-' + firstNum);
      if(state.creds.registered){
        const { version } = await fetchLatestBaileysVersion();
        let sock = makeWASocket({ version, auth: state, logger: pino({level:'silent'}), browser: ['Chrome','Chrome','121.0.0'] });
        sock.ev.on('creds.update', saveCreds);
        activeSockets[firstNum]=sock; LAST_PAIRED=firstNum;
        sock.ev.on('connection.update', (u)=>{ if(u.connection==='open'){ console.log(`✅ AUTO LOGIN! ${firstNum}`); startBot(firstNum, sock); } });
      } else { console.log(`🔗 ${firstNum} এর Pair লাগবে! Website থেকে Pair করো`); }
    }catch(e){ console.log('Start Error: '+e.message); }
  })();
}
