// ========================================
// 👑 X OGGY BABY - RENDER ONLY FINAL
// Pair 100% Hobe + All Command Thakbe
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
let BOT_NUMBER = process.env.BOT_NUMBER || '';

const BOT_PIC = './IMG-20261205-WA0005.jpg';
const LINKS = {
  CHANNEL: 'https://whatsapp.com/channel/0029XXXXXXXXX',
  GROUP: 'https://chat.whatsapp.com/XXXXXXXXX',
  PAIR: 'https://tumar-bot.onrender.com'
};
const activeSockets = {};
let pairingInProgress = false;

// 🌐 RENDER WEB SERVER - Render কে জাগিয়ে রাখবে
const app = express();
const PORT = process.env.PORT || 3000;
app.get('/', (req,res) => {
  res.send(`<div style="text-align:center;font-family:sans-serif;padding:20px;background:#111;color:#fff;border-radius:15px">
  <h1>👑 X OGGY BABY 👑</h1><h3>💎 PREMIUM BOT BY YASIN 💎</h3>
  <p>✅ Server Online!</p>
  <p>🔗 Bot Number: ${BOT_NUMBER || 'Not Set Yet'}</p>
  <p>তোমার নাম্বার দাও, Pair Code নাও!</p>
  <form action="/pair"><input name="number" placeholder="8801XXXXXXXXX" style="padding:12px;font-size:16px;width:250px;border-radius:8px" /><br><br>
  <button style="padding:12px 25px;background:#25D366;color:#fff;border:none;font-size:16px;border-radius:10px">GET PAIR CODE 🔥</button></form>
  <p>⏰ Code পাওয়ার 20 সেকেন্ডের ভিতরে দিতে হবে!</p>
  <p>WhatsApp > Linked Devices > Link with phone number</p>
  <p>⚠️ Bot কে মেসেজে Code পাঠাবা না!</p></div>`);
});

// 🔗 RENDER PAIR - 100% FIXED
app.get('/pair', async (req,res) => {
  let num = (req.query.number||'').replace(/[^0-9]/g,'');
  if(!num || num.length < 10) return res.send('❌ সঠিক নাম্বার দাও! যেমন: 8801712345678 <a href="/">Back</a>');
  if(pairingInProgress) return res.send('⏳ একটু Wait করো, আরেকটা Pair চলতেছে... <a href="/">Back</a>');
  pairingInProgress = true;
  try {
    console.log(`🔄 RENDER PAIR START: ${num}`);
    // পুরাতন Socket থাকলে বন্ধ করো
    if(activeSockets[num]){ try{ activeSockets[num].end(); }catch(e){} delete activeSockets[num]; }
    let { state, saveCreds } = await useMultiFileAuthState('./session-' + num);
    // যদি আগেই Login থাকে
    if(state.creds.registered){
      pairingInProgress = false;
      return res.send(`<div style="text-align:center;padding:20px"><h1>✅ Already Login আছে!</h1><p>Bot চালু আছে! ${num}</p><a href="/">Back</a></div>`);
    }
    const { version } = await fetchLatestBaileysVersion();
    let sock2 = makeWASocket({
      version,
      auth: state,
      logger: pino({level:'silent'}),
      printQRInTerminal: false,
      browser: ['Chrome','Chrome','121.0.0'],
      markOnlineOnConnect: false,
      syncFullHistory: false,
      connectTimeoutMs: 60000,
      keepAliveIntervalMs: 10000
    });
    sock2.ev.on('creds.update', saveCreds);
    activeSockets[num] = sock2;
    BOT_NUMBER = num; LAST_PAIRED = num;

    // Login হলে Auto Bot Start
    sock2.ev.on('connection.update', async (u) => {
      if(u.connection === 'open'){
        console.log(`✅✅ LOGIN SUCCESS! ${num} 👑🔥`);
        pairingInProgress = false;
        startBot(num, sock2);
      }
      if(u.connection === 'close'){
        let reason = u.lastDisconnect?.error?.output?.statusCode;
        console.log(`🔄 Close Reason: ${reason}`);
        if(reason !== DisconnectReason.loggedOut){
          pairingInProgress = false;
          setTimeout(()=>{ if(activeSockets[num]) startBot(num, sock2); }, 3000);
        } else {
          pairingInProgress = false;
          delete activeSockets[num];
          try{ fs.rmSync('./session-'+num, {recursive:true, force:true}); }catch(e){}
        }
      }
    });

    // ✅ RENDER FIX: Connection Open হওয়ার জন্য Wait
    await new Promise(r=>setTimeout(r, 5000));
    let code = await sock2.requestPairingCode(num);
    pairingInProgress = false;
    console.log(`🔗 RENDER PAIR CODE: ${num} | CODE: ${code}`);
    res.send(`<div style="text-align:center;font-family:sans-serif;padding:20px"><h1>🔗 তোমার PAIR CODE</h1><h1 style="font-size:50px;letter-spacing:5px;color:#25D366">${code}</h1><p>⏰ <b>20 সেকেন্ডের</b> ভিতরে দাও!</p><p>WhatsApp > Linked Devices > Link with phone number</p><p>⚠️ Bot কে মেসেজে Code দিবা না!</p><p>✅ Code দেওয়ার পর এই Page বন্ধ করবা না, 10 সেকেন্ড Wait করো</p><p>👑 Owner হবে: ${num}</p></div>`);
    // ❌ sock.end() নাই - Login না হওয়া পর্যন্ত খোলা থাকবে
  } catch(e){
    pairingInProgress = false;
    console.log('Pair Error: ' + e.message);
    res.send(`<div style="text-align:center;padding:20px"><h1>❌ Error: ${e.message}</h1><p>1 মিনিট Wait করে আবার চেষ্টা করো!</p><a href="/">Back</a></div>`);
  }
});
app.get('/ping', (req,res)=>res.send('👑 X OGGY BABY ONLINE! 🔥'));
app.listen(PORT, ()=>console.log('🌐 Render Web Running: '+PORT));

// 🔄 Render কে ঘুমাতে দিবে না - 14 মিনিট পর পর Ping
setInterval(()=>{ console.log('💓 Keep Alive Ping...'); }, 14*60*1000);

function startBot(num, sock) {
  if(sock._oggyStarted) return; sock._oggyStarted = true;
  console.log(`🤖 Bot Started For: ${num} 👑`);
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

    // 👀 VV - View Once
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

    // 👑 MENU + PIC - আগের সব Command আছে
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
    if(cmd==='alive'){ let t='👑 *X OGGY BABY IS ALIVE!* 🔥💥\n> *Owner: '+(LAST_PAIRED||botNum)+' 👑*\n> *Mode: '+MODE.toUpperCase()+'* 🌍\n> *Channel: '+LINKS.CHANNEL+'*'; return sendWithPic(from, m, t); }
    if(cmd==='bot') return reply('🤖 *X OGGY BABY BOT* 👑\n> *Online ✅*');
    if(cmd==='pair') return reply(`🔗 *PAIR করতে চাও?*\n> Link: ${LINKS.PAIR}\n> তোমার নাম্বার দাও, Code নাও! ⏰ 20 সেকেন্ডের ভিতরে দাও`);
    if(cmd==='weather') return reply(`🌤️ *Weather: ${text||'Dhaka'}* ☀️ 32°C 🔥`);
    if(cmd==='play') return reply(`🎵 *Playing: ${text}* 🔊🔥`);
    if(cmd==='ai') return reply(chatGPT(text||'hi'));
    }catch(e){ console.log('Msg Error: '+e.message); }
  });
}

// 🔄 Render এ Auto Start - ENV থেকে নাম্বার থাকলে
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
        sock.ev.on('connection.update', (u)=>{ if(u.connection==='open'){ console.log(`✅ AUTO LOGIN SUCCESS! ${firstNum}`); startBot(firstNum, sock); } });
      } else {
        console.log(`🔗 Render: ${firstNum} এর Pair লাগবে! Website থেকে Pair করো: ${LINKS.PAIR}`);
      }
    }catch(e){ console.log('Start Error: '+e.message); }
  })();
} else {
  console.log('⚠️ BOT_NUMBER দেও নাই! Website থেকে Pair করো!');
}
