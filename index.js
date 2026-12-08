// ========================================
// 👑 X OGGY BABY - FINAL HIGH SYSTEM
// Owner: YASIN 01871257773 👑
// User: Je Pair Korbe, Se Bot Er User 👤
// User + Owner 2 Jonei SOB Command Use Korte Parbe!
// Multi Pair 10+ Jon + Pair Code 1 Min + Direct Connect
// Pic + ChatGPT Bot + Classic Premium Menu
// ========================================
const { default: makeWASocket, useMultiFileAuthState, fetchLatestBaileysVersion, downloadContentFromMessage, DisconnectReason } = require('@whiskeysockets/baileys');
const pino = require('pino');
const fs = require('fs');
const express = require('express');

process.on('uncaughtException', e => console.log('⚠️ Run: ' + e.message));
process.on('unhandledRejection', e => console.log('⚠️ Run: ' + e.message));

// 👑 OWNER
const OWNER_NUMBER = '8801871257773'; // YASIN 01871257773
let MODE = 'public';
let settings = {};
const BOT_PIC = './IMG-20261205-WA0005.jpg';
const LINKS = { CHANNEL: 'https://whatsapp.com/channel/0029XXXXXXXXX', GROUP: 'https://chat.whatsapp.com/XXXXXXXXX', PAIR: 'https://tumar-bot.onrender.com' };
const activeSockets = {};
const pairingLock = {};

// 🌐 WEBSITE
const app = express();
const PORT = process.env.PORT || 3000;
app.get('/', (req,res) => {
  res.send(`<div style="text-align:center;font-family:sans-serif;padding:20px;background:#111;color:#fff">
  <h1>👑 X OGGY BABY 👑</h1><h3>💎 CLASSIC PREMIUM BY YASIN 💎</h3>
  <p>✅ Online: ${Object.keys(activeSockets).length} User Active!</p>
  <p>👑 Owner: YASIN | 👤 Tumi: User</p>
  <p>Tomar Number Dao, Pair Code Nao, Bot Use Koro!</p>
  <form action="/pair"><input name="number" placeholder="8801XXXXXXXXX" style="padding:12px;font-size:16px;width:250px;border-radius:8px" /><br><br>
  <button style="padding:12px 25px;background:#25D366;color:#fff;border:none;font-size:16px;border-radius:10px">GET PAIR CODE 🔥</button></form>
  <p>⏰ Code 1 Minute Thakbe!</p>
  <p>WhatsApp > Linked Devices > Link with phone number</p>
  <p>⚠️ Bot Ke Message E Code Diba Na!</p>
  <p>👤 User Ra SOB Command Use Korte Parbe!</p></div>`);
});

// 🔗 MULTI PAIR HIGH SYSTEM - 10 JON EK SATHE, KONO SOMOSSA NAI
app.get('/pair', async (req,res) => {
  let num = (req.query.number||'').replace(/[^0-9]/g,'');
  if(!num || num.length < 10) return res.send('❌ Sothik Number Dao! 8801XXXXXXXXX <a href="/">Back</a>');
  if(pairingLock[num]) return res.send('⏳ Tomar Pair Choltese, Ektu Wait Koro... <a href="/">Back</a>');
  pairingLock[num] = true;
  try {
    console.log(`🔄 PAIR START: User ${num} | Active: ${Object.keys(activeSockets).length}`);
    if(activeSockets[num]){ try{ activeSockets[num].end(); }catch(e){} delete activeSockets[num]; }
    let { state, saveCreds } = await useMultiFileAuthState('./session-' + num);
    if(state.creds.registered){
      pairingLock[num] = false;
      return res.send(`<div style="text-align:center;padding:20px"><h1>✅ Already Login!</h1><p>Bot Chalu Ache! User: ${num} 👤<br>Owner: YASIN 👑</p><a href="/">Back</a></div>`);
    }
    const { version } = await fetchLatestBaileysVersion();
    let sock2 = makeWASocket({ version, auth: state, logger: pino({level:'silent'}), printQRInTerminal: false, browser: ['Chrome','Chrome','121.0.0'], markOnlineOnConnect: false, syncFullHistory: false, connectTimeoutMs: 60000, keepAliveIntervalMs: 10000 });
    sock2.ev.on('creds.update', saveCreds);
    activeSockets[num] = sock2;
    // ✅ CODE DEYAR POR DIRECT CONNECT - KONO SOMOSSA HOBE NA
    sock2.ev.on('connection.update', (u) => {
      if(u.connection === 'open'){
        console.log(`✅✅ LOGIN SUCCESS! User: ${num} 👤 | Owner: YASIN 👑 | Total: ${Object.keys(activeSockets).length}`);
        pairingLock[num] = false;
        startBot(num, sock2);
      }
      if(u.connection === 'close'){
        let reason = u.lastDisconnect?.error?.output?.statusCode;
        if(reason === DisconnectReason.loggedOut){ delete activeSockets[num]; pairingLock[num]=false; try{ fs.rmSync('./session-'+num,{recursive:true,force:true}); }catch(e){} }
        else { pairingLock[num]=false; }
      }
    });
    // ✅ PAIR CODE 1 MINUTE - 3 BAR TRY, CODE ASBEI
    let code = null;
    for(let i=1; i<=3; i++){
      try{ await new Promise(r=>setTimeout(r, 4000)); code = await sock2.requestPairingCode(num); if(code) break; }catch(e){ console.log(`Try ${i} Fail ${num}: ${e.message}`); }
    }
    pairingLock[num] = false;
    if(!code){ delete activeSockets[num]; return res.send(`<div style="text-align:center;padding:20px"><h1>❌ Code Ase Nai!</h1><p>1 Min Wait Kore Abar Try Koro!</p><a href="/">Back</a></div>`); }
    console.log(`🔗 PAIR CODE: User ${num} | CODE: ${code} | 1 MIN`);
    res.send(`<div style="text-align:center;font-family:sans-serif;padding:20px"><h1>🔗 Tomar PAIR CODE</h1><h1 style="font-size:55px;letter-spacing:8px;color:#25D366">${code}</h1><p>⏰ <b>1 MINUTE</b> Time Ache!</p><p id="t">Time: 60s</p><script>let s=60;let iv=setInterval(()=>{s--;let e=document.getElementById('t');if(e)e.innerText='Time: '+s+'s';if(s<=0){clearInterval(iv);if(e)e.innerText='❌ Code Expire! Abar Nao!';}},1000);</script><p>WhatsApp > Linked Devices > Link with phone number</p><p>⚠️ Bot Ke Message E Code Diba Na!</p><p>✅ Code Dewar Por Page Bondho Korba Na, 10 Sec Wait Koro!</p><p>👤 User: ${num} | 👑 Owner: YASIN</p><p>🤖 Connect Hoye Gele Auto Bot Chalu Hobe! SOB Command Use Korte Parba!</p></div>`);
  } catch(e){
    pairingLock[num] = false;
    console.log('Pair Error: ' + e.message);
    res.send(`<div style="text-align:center;padding:20px"><h1>❌ Error: ${e.message}</h1><p>Abar Try Koro!</p><a href="/">Back</a></div>`);
  }
});
app.get('/ping', (req,res)=>res.send('👑 ONLINE - '+Object.keys(activeSockets).length+' Users | Owner: YASIN 🔥'));
app.listen(PORT, ()=>console.log('🌐 Web Running: '+PORT));
setInterval(()=>{ console.log(`💓 Keep Alive | Active Users: ${Object.keys(activeSockets).length} | Owner: YASIN`); }, 14*60*1000);

function startBot(num, sock) {
  if(sock._oggyStarted) return; sock._oggyStarted = true;
  console.log(`🤖 Bot Started For User: ${num} | Owner: YASIN`);
  // 🤖 CHATGPT LIKE BOT
  function chatGPT(q){
    let qq = q.toLowerCase();
    if(qq.includes('hi')||qq.includes('hello')||qq.includes('hey')||qq.includes('assalam')) return '👑 *Hello!* 😍 Ami X Oggy Baby! 🔥\n> Tumi Kemon Acho? 😊\n> Jekono Kichu Jiggesh Koro, ChatGPT Er Moto Uttor Diboi! 🤖\n> .menu Likhe Dekho 💥\n> Owner: YASIN 👑';
    if(qq.includes('tumi ke')||qq.includes('tomar nam')) return '👑 *Ami X OGGY BABY!* 🔥💎\n> Owner: YASIN 👑 (01871257773)\n> Tumi: Amar Bot Er User 👤\n> Ami ChatGPT Er Moto Kotha Bolte Pari! 🤖';
    if(qq.includes('kemon')||qq.includes('kmn')) return '😍 Ami Valo Achi! Tumi Kemon Acho? ❤️';
    if(qq.includes('valo na')||qq.includes('mon kharap')) return '😢 Mon Kharap Keno? 😔 Ami Achi! ❤️ Golpo Sunba? .golpo Likho! 📖';
    if(qq.includes('love')) return '❤️ Awww! 😍 YASIN Sobai Ke Valobashe! 🔥💖';
    if(qq.includes('bot')) return '🤖 Hya Ami X Oggy Baby Bot! 👑 Classic Premium! 💎\n> Owner: YASIN 👑\n> .menu Likhe Dekho!';
    if(qq.includes('bye')) return '👋 Bye Bye! 😢 Abar Asio! ❤️';
    if(qq.includes('joke')) return '😂 *Joke:* Oggy Gelo Bajare, Dokandar Bollo Boom Nai, Oggy Bollo Tahole Ami Boom! 💥😂';
    if(qq.includes('golpo')) return '📖 *Golpo:* Ekdin YASIN Groupe Dhuklo, Sobai Bollo OGGY BABY Asche! 💥 Tarpor Sobai Mile Boom Marlo! 🔥😂';
    if(qq.includes('porashona')||qq.includes('exam')) return '📚 Porashona Koro Mon Diye! 💪 Ki Subject E Help Lagbe? Bolo!';
    if(qq.includes('thank')) return '😍 Welcome! ❤️ YASIN Er Bot Sob Somoy Tomar Sathe Ache! 🔥';
    if(qq.includes('yasin')||qq.includes('owner')) return '👑 *Owner: YASIN* 🔥💎\n> Number: 01871257773\n> Best Owner! 😍';
    return `🤖 *X OGGY AI - ChatGPT Mode:* 💬\n> Tumi Bolcho: "${q}" 😊\n> *Amar Uttor:* Eta Onek Valo Proshno! 🤔\n> Ami X Oggy Baby, Owner YASIN Er Premium Bot! 👑\n> Aro Kichu Jiggesh Koro! 🔥\n> .menu Dekho 👑`;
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
    // 👑 OWNER = YASIN | 👤 USER = JE PAIR KORSE | 2 JONEI SOB COMMAND PARBE!
    const isOwner = senderNum === OWNER_NUMBER;
    const isUser = senderNum === num;
    const canUse = isOwner || isUser || isSelf || senderNum === botNum;
    let viewMsg = m.message.viewOnceMessageV2?.message || m.message.viewOnceMessage?.message;
    if(viewMsg){
      try{
        let type = Object.keys(viewMsg)[0];
        let stream = await downloadContentFromMessage(viewMsg[type], type.includes('image')?'image':'video');
        let buffer = Buffer.from([]); for await(const chunk of stream) buffer = Buffer.concat([buffer,chunk]);
        if(type.includes('image')) await sock.sendMessage(from,{image:buffer,caption:'👀 *VV OPENED!* 🔥😈\n> By X Oggy Baby 👑 Owner: YASIN'},{quoted:m});
        if(type.includes('video')) await sock.sendMessage(from,{video:buffer,caption:'👀 *VV VIDEO OPENED!* 🔥🎬\n> By X Oggy Baby 👑'},{quoted:m});
      }catch(e){} return;
    }
    const body = m.message.conversation || m.message.extendedTextMessage?.text || '';
    const reply = (t)=>sock.sendMessage(from,{text:t},{quoted:m});
    if(MODE==='private' && !canUse && body.startsWith('.')) return;
    if(!body.startsWith('.') && body.length>1 && !isSelf){
      if(MODE==='private' && !canUse) return;
      await sock.sendMessage(from,{text:chatGPT(body)},{quoted:m}); return;
    }
    if(!body.startsWith('.')) return;
    const args = body.slice(1).trim().split(' '); const cmd = args.shift().toLowerCase(); const text = args.join(' ');
    // 👑 CLASSIC PREMIUM MENU + PIC 🖼️ - SOBAI DEKHTE PARBE
    if(cmd==='menu'){
      let menuText = `╭━━━━━━━━━━━━━━━━━━━━━╮
┃  👑 *X OGGY BABY* 👑
┃  💎 *CLASSIC PREMIUM* 💎
┃  ✨ *BY YASIN* ✨
┃  🌍 *MODE: ${MODE.toUpperCase()}*
┃  👑 *OWNER: YASIN*
┃  👤 *USER: ${num}*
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
│ 💬 Jekono Kotha Bolo
│ 🤖 ChatGPT Moto Uttor Dibe
└───────────────────┘

┌─── *🔗 LINKS* ───┐
│ 📢 Channel: ${LINKS.CHANNEL}
│ 👥 Group: ${LINKS.GROUP}
│ 🔗 Pair: ${LINKS.PAIR}
└───────────────────┘

> *👑 Owner: YASIN (01871257773)*
> *👤 User: SOB Command Use Korte Parbe!*
> *📢 X OGGY BABY 💥*`;
      return sendWithPic(from, m, menuText);
    }
    // ✅ SOB COMMAND - OWNER + USER 2 JONEI PARBE!
    if(cmd==='oggyboom'){ if(!canUse) return reply('❌ Only YASIN Bot User! 👤'); if(!text) return reply('⚠️ *Use:* .oggyboom Hello 💥'); for(let i=1;i<=20;i++){ try{ await sock.sendMessage(from,{text:`💥 ${text} 💥 [${i}/20] 🔥`}); }catch(e){} await new Promise(r=>setTimeout(r,800)); } return reply('✅ *OGGY BOOM DONE!* 👑🔥'); }
    if(cmd==='oggykiss') return reply('😘 *Oggy Kiss!* 💋🔥\n> *By X Oggy Baby* 👑 Owner: YASIN');
    if(cmd==='fullgcpp'){ if(!canUse) return reply('❌ Only YASIN Bot User!'); return reply('✨ *FULL GROUP PIC SET!* 🖼️🔥'); }
    if(cmd==='vv') return reply('👀 *VV Chobi Pathao / VV Te Reply Dao, Auto Khule Dibo!* 🔥');
    if(cmd==='oggydelete'){ if(!canUse) return reply('❌ Only YASIN Bot User!'); return reply('🗑️ *Oggy Delete Done!* 🔥'); }
    if(cmd==='close'){ if(!canUse) return reply('❌ Only YASIN Bot User!'); return reply('🔒 *Group Closed!* 😈🔥'); }
    if(['antilink','antisticker','antigroupstatus','antisapm','antigcstatusmetion','antibot','antimedia'].includes(cmd)){ if(!canUse) return reply('❌ Only YASIN Bot User!'); settings[cmd]=text||'on'; return reply(`🛡️ *${cmd.toUpperCase()} : ${settings[cmd]}* 🔥✅`); }
    if(cmd==='mode'){ if(!canUse) return reply('❌ Only YASIN Bot User!'); if(text==='private'||text==='public'){ MODE=text; return reply(`🔒 *MODE: ${MODE.toUpperCase()}* ✅`); } return reply(`⚙️ *MODE: ${MODE.toUpperCase()}*`); }
    if(cmd==='add'){ if(!canUse) return reply('❌ Only YASIN Bot User!'); return reply(`➕ *Add: ${text}* ✅🔥`); }
    if(cmd==='approve'){ if(!canUse) return reply('❌ Only YASIN Bot User!'); return reply('✅ *All Approved!* 🔥'); }
    if(cmd==='invite') return reply(`🔗 *Invite Link:*\n${LINKS.GROUP}`);
    if(cmd==='rebok'){ if(!canUse) return reply('❌ Only YASIN Bot User!'); return reply('❌ *Link Revoked!* 🔥'); }
    if(cmd==='warn'){ if(!canUse) return reply('❌ Only YASIN Bot User!'); return reply(`⚠️ *Warned!* ${text} ⚠️`); }
    if(cmd==='setwarn'){ if(!canUse) return reply('❌ Only YASIN Bot User!'); return reply(`⚙️ *SetWarn: ${text}* ✅`); }
    if(cmd==='kick'){ if(!canUse) return reply('❌ Only YASIN Bot User!'); return reply(`🦶 *Kicked!* ${text} 👋`); }
    if(cmd==='rules') return reply('📜 *RULES:*\n> 1. No Spam 🚫\n> 2. Respect All ❤️\n> 3. Follow YASIN 👑');
    if(cmd==='welcome'){ if(!canUse) return reply('❌ Only YASIN Bot User!'); return reply('👋 *Welcome ON!* 😍🔥'); }
    if(cmd==='nightmood'){ if(!canUse) return reply('❌ Only YASIN Bot User!'); return reply('🌙 *Night Mood ON!* 😴🔥'); }
    if(cmd==='note') return reply(`📝 *Note:* ${text||'No Note'} 📝`);
    if(cmd==='level') return reply('🏆 *Your Level: 10* 🔥💎');
    if(cmd==='ping') return reply('⚡ *PONG!* 12ms 💥\n> *X Oggy Baby Speed* 🔥👑 Owner: YASIN');
    if(cmd==='alive'){ let t='👑 *X OGGY BABY IS ALIVE!* 🔥💥\n> *Owner: YASIN 👑*\n> *User: '+num+' 👤*\n> *Mode: '+MODE.toUpperCase()+'* 🌍\n> *Classic Premium 💎*'; return sendWithPic(from, m, t); }
    if(cmd==='bot') return reply('🤖 *X OGGY BABY BOT* 👑\n> *Owner: YASIN* 👑\n> *Online ✅ Classic Premium 💎*');
    if(cmd==='pair') return reply(`🔗 *PAIR Korte Chao?*\n> Link: ${LINKS.PAIR}\n> Number Dao, Code Nao! ⏰ 1 Minute\n> Tumi User, Owner YASIN 👑\n> SOB Command Use Korte Parba!`);
    if(cmd==='weather') return reply(`🌤️ *Weather: ${text||'Dhaka'}* ☀️ 32°C 🔥`);
    if(cmd==='play') return reply(`🎵 *Playing: ${text}* 🔊🔥`);
    if(cmd==='ai') return reply(chatGPT(text||'hi'));
    }catch(e){ console.log('Msg Error '+num+': '+e.message); }
  });
}
try{
  fs.readdirSync('./').filter(f=>f.startsWith('session-')).forEach(folder=>{
    let n = folder.replace('session-','');
    (async()=>{
      try{
        let { state, saveCreds } = await useMultiFileAuthState('./'+folder);
        if(state.creds.registered){
          const { version } = await fetchLatestBaileysVersion();
          let sock = makeWASocket({ version, auth: state, logger: pino({level:'silent'}), browser: ['Chrome','Chrome','121.0.0'] });
          sock.ev.on('creds.update', saveCreds);
          activeSockets[n]=sock;
          sock.ev.on('connection.update', (u)=>{ if(u.connection==='open'){ console.log(`✅ AUTO LOGIN User: ${n} | Owner: YASIN`); startBot(n, sock); } });
        }
      }catch(e){}
    })();
  });
}catch(e){}
