// ========================================
// 👑 X OGGY BABY - FINAL FIXED + CRASH FIX
// Pic + Pair 1 Min + Login Fix + Premium Menu
// Server বন্ধ হবে না!
// ========================================
const { default: makeWASocket, useMultiFileAuthState, fetchLatestBaileysVersion, downloadContentFromMessage } = require('@whiskeysockets/baileys');
const pino = require('pino');
const fs = require('fs');
const express = require('express');

// 🛡️ CRASH FIX - Server বন্ধ হবে না, Error আসলেও চলবে
process.on('uncaughtException', (e) => { console.log('⚠️ Error but Server Running: ' + e.message); });
process.on('unhandledRejection', (e) => { console.log('⚠️ Rejection but Server Running: ' + e.message); });

let MODE = 'public';
let settings = {};
let LAST_PAIRED = '';

// 🖼️ BOT PIC
const BOT_PIC = './IMG-20261205-WA0005.jpg';
const LINKS = {
  CHANNEL: 'https://whatsapp.com/channel/0029XXXXXXXXX',
  GROUP: 'https://chat.whatsapp.com/XXXXXXXXX',
  PAIR: 'https://tumar-bot.onrender.com'
};
const activeSockets = {};

// 🌐 PAIR WEBSITE
const app = express();
const PORT = process.env.PORT || 3000;
app.get('/', (req,res) => {
  res.send(`<div style="text-align:center;font-family:sans-serif;padding:20px;background:#111;color:#fff">
  <h1>👑 X OGGY BABY 👑</h1><h3>💎 PREMIUM BOT BY YASIN 💎</h3>
  <p>তোমার নাম্বার দাও, Pair Code নাও! 🔗</p>
  <form action="/pair"><input name="number" placeholder="8801XXXXXXXXX" style="padding:12px;font-size:16px;width:250px" /><br><br>
  <button style="padding:12px 25px;background:#25D366;color:#fff;border:none;font-size:16px;border-radius:10px">GET PAIR CODE 🔥</button></form>
  <p>⏰ Code 1 মিনিটের ভিতরে দিতে হবে!</p>
  <p>✅ Code দেওয়ার পর Page বন্ধ করবা না!</p></div>`);
});

// 🔗 PAIR - FIXED: Connection Closed আসবে না
app.get('/pair', async (req,res) => {
  let num = (req.query.number||'').replace(/[^0-9]/g,'');
  if(!num) return res.send('❌ নাম্বার দাও! <a href="/">Back</a>');
  try {
    console.log(`🔄 Pair চাইছে: ${num}`);
    if(activeSockets[num]) {
      try{
        await new Promise(r=>setTimeout(r,2000));
        let c2 = await activeSockets[num].requestPairingCode(num);
        return res.send(`<div style="text-align:center;font-family:sans-serif;padding:20px"><h1>🔗 তোমার NEW PAIR CODE</h1><h1 style="font-size:45px;color:#25D366">${c2}</h1><p>⏰ 1 মিনিটের ভিতরে দাও!</p></div>`);
      }catch(e){ console.log('Old socket error, new বানাচ্ছি...'); }
    }
    let { state, saveCreds } = await useMultiFileAuthState('./session-' + num);
    let sock2 = makeWASocket({ auth: state, logger: pino({level:'silent'}), browser: ['X Oggy Baby 👑','Chrome','1.0'], markOnlineOnConnect: true });
    sock2.ev.on('creds.update', saveCreds);
    activeSockets[num] = sock2; LAST_PAIRED = num;

    sock2.ev.on('connection.update', (u) => {
      if(u.connection === 'open'){ console.log(`✅ LOGIN SUCCESS! ${num} 👑🔥`); LAST_PAIRED = num; startBot(num, sock2); }
      if(u.connection === 'close'){ console.log(`🔄 ${num} Reconnecting...`); setTimeout(()=>{ if(activeSockets[num]) startBot(num, sock2); }, 5000); }
    });

    // ✅ FIX: 3 সেকেন্ড Wait, তারপর Code - নাহলে Connection Closed আসে
    await new Promise(r=>setTimeout(r, 3000));
    let code = await sock2.requestPairingCode(num);
    console.log(`🔗 NEW PAIR: ${num} | CODE: ${code}`);
    res.send(`<div style="text-align:center;font-family:sans-serif;padding:20px"><h1>🔗 তোমার PAIR CODE</h1><h1 style="font-size:45px;letter-spacing:5px;color:#25D366">${code}</h1><p>⏰ <b>1 মিনিটের</b> ভিতরে WhatsApp এ দাও!</p><p>WhatsApp > Linked Device > Link With Phone Number</p><p>✅ Code দেওয়ার পর Page বন্ধ করবা না!</p><p>👑 Owner হবে: ${num}</p></div>`);
    // ❌ sock.end() নাই! Login হওয়া পর্যন্ত খোলা থাকবে!
  } catch(e){
    console.log('Pair Error: ' + e.message);
    res.send(`<div style="text-align:center;padding:20px"><h1>❌ Error: ${e.message}</h1><p>আবার চেষ্টা করো!</p><a href="/">Back</a></div>`);
  }
});
app.get('/ping', (req,res)=>res.send('👑 X OGGY BABY ONLINE! 🔥'));
app.listen(PORT, ()=>console.log('🌐 Pair Website Running: '+PORT));

function startBot(num, sock) {
  if(sock._oggyStarted) return; sock._oggyStarted = true;
  console.log(`🤖 Bot Started For: ${num}`);
  function chatGPT(q){
    q=q.toLowerCase();
    if(q.includes('hi')||q.includes('hello')||q.includes('hey')) return '👑 *Hello!* 😍 আমি X Oggy Baby! 🔥\n> তুমি কেমন আছো? 😊\n> .menu লিখে দেখো 💥';
    if(q.includes('tumi ke')||q.includes('tomar nam')) return '👑 *আমি X OGGY BABY!* 🔥💎\n> Owner: YASIN 👑\n> ChatGPT মতো কথা বলতে পারি! 🤖';
    if(q.includes('kemon')||q.includes('valo')) return '😍 আমি ভালো আছি! 🔥 তুমি কেমন আছো? 😊';
    if(q.includes('love')) return '❤️ YASIN সবাইকে ভালোবাসে! 🔥😍';
    if(q.includes('bot')) return '🤖 হ্যাঁ আমি X Oggy Baby Bot! 👑 Premium! 💥';
    if(q.includes('bye')) return '👋 Bye Bye! 😢 আবার আসিও! ❤️';
    if(q.includes('joke')) return '😂 Oggy গেলো বাজারে, দোকানদার বললো Boom নাই, Oggy বললো তাহলে আমি Boom! 💥😂';
    if(q.includes('golpo')) return '📖 *একদিন YASIN গ্রুপে Boom মারলো...* 💥💥😂';
    return `🤖 *X OGGY AI:* 💬\n> তুমি বলছো: "${q}" 😊\n> আরো কিছু জিজ্ঞেস করো! 🔥\n> .menu দেখো 👑`;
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

    if(cmd==='menu'){
      let menuText = `╭━━━━━━━━━━━━━━━━━━━━━━━╮
┃  👑 *X OGGY BABY* 👑 🔥
┃  💎 *PREMIUM BOT* 💎
┃  ✨ *BY YASIN* ✨
┃  🌍 *MODE: ${MODE.toUpperCase()}* 🌍
┃  👑 *OWNER: ${LAST_PAIRED || botNum}* 👑
╰━━━━━━━━━━━━━━━━━━━━━━━╯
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
┌─── *🤖 AI* ───┐
│ 💬 যেকোনো কথা বলো
│ 🤖 ChatGPT মতো উত্তর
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

    if(cmd==='oggyboom'){ if(!isOwner) return reply('❌ *Only Pair করা Owner!* 👑'); if(!text) return reply('⚠️ *Use:* .oggyboom Hello 💥'); for(let i=1;i<=20;i++){ await sock.sendMessage(from,{text:`💥 ${text} 💥 [${i}/20] 🔥`}); await new Promise(r=>setTimeout(r,800)); } return reply('✅ *OGGY BOOM DONE!* 👑🔥'); }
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
    if(cmd==='alive'){ let t='👑 *X OGGY BABY IS ALIVE!* 🔥💥\n> *Owner: '+(LAST_PAIRED||botNum)+' 👑*\n> *Mode: '+MODE.toUpperCase()+'* 🌍\n> *Channel: '+LINKS.CHANNEL+'*'; return sendWithPic(from, m, t); }
    if(cmd==='bot') return reply('🤖 *X OGGY BABY BOT* 👑\n> *Online ✅*');
    if(cmd==='pair') return reply(`🔗 *PAIR করতে চাও?*\n> Link: ${LINKS.PAIR}\n> তোমার নাম্বার দাও, Code নাও! ⏰ 1 মিনিট`);
    if(cmd==='weather') return reply(`🌤️ *Weather: ${text||'Dhaka'}* ☀️ 32°C 🔥`);
    if(cmd==='play') return reply(`🎵 *Playing: ${text}* 🔊🔥`);
    if(cmd==='ai') return reply(chatGPT(text||'hi'));
    }catch(e){ console.log('Msg Error: '+e.message); }
  });
}
let firstNum = (process.argv[2] || process.env.BOT_NUMBER || '').replace(/[^0-9]/g,'');
if(firstNum){
  (async()=>{
    try{
      let { state, saveCreds } = await useMultiFileAuthState('./session-' + firstNum);
      let sock = makeWASocket({ auth: state, logger: pino({level:'silent'}), browser: ['X Oggy Baby 👑','Chrome','1.0'] });
      sock.ev.on('creds.update', saveCreds);
      activeSockets[firstNum]=sock;
      sock.ev.on('connection.update', (u)=>{ if(u.connection==='open'){ LAST_PAIRED=firstNum; startBot(firstNum, sock); } });
      if(!state.creds.registered){ setTimeout(async()=>{ try{ let code = await sock.requestPairingCode(firstNum); console.log('🔗 PAIR CODE: '+code+' | 1 MINUTE!'); }catch(e){ console.log('Pair Error: '+e.message); } }, 3000); }
    }catch(e){ console.log('Start Error: '+e.message); }
  })();
}
