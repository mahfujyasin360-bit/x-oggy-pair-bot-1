const { default: makeWASocket, useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion } = require('@whiskeysockets/baileys');
const express = require('express');
const pino = require('pino');
const fs = require('fs');

const BOT_NAME = "X Oggy Baby";
const OWNER_NAME = "YASIN";
const BOT_PIC = "https://raw.githubusercontent.com/mahfujyasin360-bit/x-oggy-pair-bot-1/main/IMG-20261205-WA0005.jpg";
const app = express();
let sock; let isConnected = false;
let settings = {}; let warns = {}; let notes = {}; let levels = {}; let chats = {}; let botMode = 'public';

function getSet(id){
  if(!settings[id]) settings[id] = { antilink:false, antisticker:false, antispam:false, antigroupstatus:false, antigcstatusmention:false, antibot:false, antimedia:false, welcome:false, nightmood:false, warnLimit:3, rules:'1. Galagali korba na\n2. Link diba na\n3. Sobai ke respect korba' };
  return settings[id];
}
function toggle(s, key, arg){
  let a = (arg||'').toLowerCase().trim();
  if(a==='on'||a==='on✅'||a==='1') s[key]=true;
  else if(a==='off'||a==='off❌'||a==='0') s[key]=false;
  else s[key]=!s[key];
  return s[key];
}
function box(title, body){ return `╭━─━─━─━─━─╮\n┃ ${title}\n╰━─━─━─━─━─╯\n\n${body}\n\n> 💜 ${BOT_NAME}`; }
async function chatGPT(userId, q){
  try{
    if(!chats[userId]) chats[userId] = [];
    chats[userId].push(`User: ${q}`);
    if(chats[userId].length > 10) chats[userId] = chats[userId].slice(-10);
    let prompt = `Tumi X Oggy Baby, Yasin er cute smart bot. ChatGPT er moto smart, Bangla + English mix e funny + cute vabe answer dao.\nHistory: ${chats[userId].join('\n')}\nBot:`;
    let r = await fetch(`https://text.pollinations.ai/${encodeURIComponent(prompt)}`);
    let ans = await r.text();
    chats[userId].push(`Bot: ${ans}`);
    return ans;
  }catch(e){ return "Sorry babe, net slow, abar bolo ❤️"; }
}
async function weather(city){
  try{ let r = await fetch(`https://wttr.in/${city}?format=3`); return await r.text(); }catch(e){ return "Weather pawa jay nai"; }
}
async function startBot(){
  const { state, saveCreds } = await useMultiFileAuthState('./auth');
  const { version } = await fetchLatestBaileysVersion();
  sock = makeWASocket({ version, logger: pino({level:'silent'}), printQRInTerminal:false, auth: state, browser:['Ubuntu','Chrome','20.0.04'], syncFullHistory:false });
  sock.ev.on('creds.update', saveCreds);
  sock.ev.on('connection.update', async (u)=>{
    if(u.connection==='open'){ isConnected=true; console.log('✅ Connected'); }
    if(u.connection==='close'){ isConnected=false; let c=u.lastDisconnect?.error?.output?.statusCode; if(c!==DisconnectReason.loggedOut) setTimeout(startBot,3000); else { try{fs.rmSync('./auth',{recursive:true,force:true});}catch(e){} setTimeout(startBot,2000); } }
  });
  sock.ev.on('group-participants.update', async (an)=>{
    try{ let s=getSet(an.id); if(!s.welcome) return; if(an.action==='add') await sock.sendMessage(an.id,{text:`╭─🎉 WELCOME ─╮\n│ Welcome @${an.participants[0].split('@')[0]}\n│ Group e asar jonno thanks 💜\n╰─────────╯`, mentions: an.participants}); }catch(e){}
  });
  sock.ev.on('messages.upsert', async ({messages})=>{
    try{
      let m = messages[0]; if(!m.message) return;
      if(m.key.fromMe) return;
      let from = m.key.remoteJid; let isGroup = from.endsWith('@g.us');
      let sender = m.key.participant || from;
      if(sender === sock.user?.id) return;
      let raw = m.message.conversation || m.message.extendedTextMessage?.text || m.message.imageMessage?.caption || m.message.videoMessage?.caption || '';
      let s = getSet(from);
      if(!levels[sender]) levels[sender] = { xp:0, level:1 };
      levels[sender].xp += 5;
      let need = levels[sender].level * 100;
      if(levels[sender].xp >= need){ levels[sender].level += 1; levels[sender].xp = 0; await sock.sendMessage(from,{text: box('🎉 LEVEL UP!', `Congratulations @${sender.split('@')[0]} 🥳\n\n✨ Ekhon tumi Level ${levels[sender].level} e!`), mentions:[sender]}); }
      if(isGroup && s.antilink && (raw.includes('https://')||raw.includes('http://')||raw.includes('www.')||raw.includes('chat.whatsapp.com'))){
        try{ await sock.sendMessage(from,{delete:m.key}); }catch(e){}
        return sock.sendMessage(from,{text: box('🛡️ ANTILINK', `❌ @${sender.split('@')[0]} Link deya nisedh!`), mentions:[sender]});
      }
      if(isGroup){
        if(s.antisticker && m.message.stickerMessage){ try{ await sock.sendMessage(from,{delete:m.key}); }catch(e){} return; }
        if(s.antimedia && (m.message.imageMessage||m.message.videoMessage)){ try{ await sock.sendMessage(from,{delete:m.key}); }catch(e){} return; }
      }
      if(!raw) return;
      let text = raw.trim(); if(text.startsWith('.')) text=text.slice(1);
      let parts = text.trim().split(' '); let cmd='.'+parts[0].toLowerCase(); let args=parts.slice(1).join(' ').trim();
      let argLow = args.toLowerCase();
      let quoted = m.message.extendedTextMessage?.contextInfo?.quotedMessage;
      let mentioned = m.message.extendedTextMessage?.contextInfo?.mentionedJid || [];

      // ===== MENU - PIC + SUNDOR DESIGN =====
      if(cmd==='.menu'){
        let menuText = 
`✦ ━━━━ 💜 𝗫 𝗢𝗚𝗚𝗬 𝗕𝗔𝗕𝗬 💜 ━━━━ ✦
   👑 𝗢𝘄𝗻𝗲𝗿 : 𝗬𝗔𝗦𝗜𝗡
   ⚡ 𝗦𝘁𝗮𝘁𝘂𝘀 : 𝗢𝗡𝗟𝗜𝗡𝗘 ✅
   📦 𝗩𝗲𝗿𝘀𝗶𝗼𝗻 : 𝟲.𝟬 𝗣𝗥𝗘𝗠𝗜𝗨𝗠
✦ ━━━━━━━━━━━━━━━━━━━ ✦

╭─🌸 𝗠𝗔𝗜𝗡 𝗠𝗘𝗡𝗨 ─╮
│  ✦ .menu  ✦ .bot
│  ✦ .alive ✦ .ping
│  ✦ .owner ✦ .pair
╰──────────────╯

╭─🧠 𝗔𝗜 𝗖𝗛𝗔𝗧𝗚𝗣𝗧 ─╮
│  ✦ .ai [question]
│  Ex : .ai tumi ke?
╰──────────────╯

╭─🏆 𝗟𝗘𝗩𝗘𝗟 𝗦𝗬𝗦𝗧𝗘𝗠 ─╮
│  ✦ .level - Tomar Level
│  ✦ .rank - Top 5
╰──────────────╯

╭─🎮 𝗙𝗨𝗡 𝗭𝗢𝗡𝗘 ─╮
│  ✦ .play  ✦ .weather
│  ✦ .waifu ✦ .oggyboom
│  ✦ .oggykiss
╰──────────────╯

╭─👥 𝗚𝗥𝗢𝗨𝗣 𝗖𝗢𝗡𝗧𝗥𝗢𝗟 ─╮
│  ✦ .ginfo .tagall .hidetag
│  ✦ .fullgcpp .grouplink
│  ✦ .add .kick .approve
│  ✦ .invite .mute .unmute
│  ✦ .warn .setwarn .rules
│  ✦ .welcome .nightmood
╰──────────────╯

╭─🛡️ 𝗔𝗡𝗧𝗜 𝗦𝗬𝗦𝗧𝗘𝗠 ─╮
│  ✦ .antilink on / off
│  ✦ .antisticker on / off
│  ✦ .antispam on / off
│  ✦ .antigroupstatus on / off
│  ✦ .antigcstatusmention on / off
│  ✦ .antibot on / off
│  ✦ .antimedia on / off
╰──────────────╯

╭─📝 𝗢𝗧𝗛𝗘𝗥 ─╮
│  ✦ .note ✦ .oggydelete
│  ✦ .vv ✦ .mode
╰──────────────╯

✦ ━━━━━━━━━━━━━━━━━━━ ✦
  💜 𝗠𝗮𝗱𝗲 𝗪𝗶𝘁𝗵 𝗟𝗼𝘃𝗲 𝗕𝘆 𝗬𝗔𝗦𝗜𝗡 💜
✦ ━━━━━━━━━━━━━━━━━━━ ✦`;
        try{
          // Pic soho menu - pic na asle sudhu lekha asbe
          return await sock.sendMessage(from,{image:{url:BOT_PIC}, caption: menuText});
        }catch(e){
          return sock.sendMessage(from,{text: menuText});
        }
      }
      if(cmd==='.bot'){
        try{ return await sock.sendMessage(from,{image:{url:BOT_PIC}, caption: box('🤖 BOT INFO', `✦ Name : ${BOT_NAME}\n✦ Owner : ${OWNER_NAME}\n✦ Version : 6.0 Premium\n✦ Mode : ${botMode}\n✦ Status : ONLINE ✅`)}); }catch(e){ return sock.sendMessage(from,{text: box('🤖 BOT INFO', `Name : ${BOT_NAME}\nOwner : ${OWNER_NAME}`)}); }
      }
      if(cmd==='.alive') return sock.sendMessage(from,{text: box('💜 ALIVE', `✦ ${BOT_NAME} ALIVE ✅\n✦ Owner : ${OWNER_NAME}\n✦ Mode : ${botMode}\n✦ Antilink : ${s.antilink?'ON ✅':'OFF ❌'}`)});
      if(cmd==='.ping') return sock.sendMessage(from,{text: box('🏓 PING', `✦ Pong! Online ✅\n✦ Speed : Fast ⚡`)});

      // ===== BOT PIC FIX - .fullgcpp + .botpic =====
      if(cmd==='.fullgcpp' && isGroup){
        try{
          let pp = await sock.profilePictureUrl(from,'image');
          return await sock.sendMessage(from,{image:{url:pp}, caption: box('🖼️ GROUP DP', `Full Group DP 💜\nGroup : ${(await sock.groupMetadata(from)).subject}`)});
        }catch(e){
          return sock.sendMessage(from,{text: box('🖼️ GROUP DP', `Group DP nai 😢\nGroup e kono DP deya nai, age DP dao.`)});
        }
      }
      if(cmd==='.botpic' || cmd==='.pp'){
        try{
          let myId = sock.user.id;
          let pp = await sock.profilePictureUrl(myId,'image');
          return await sock.sendMessage(from,{image:{url:pp}, caption: box('🤖 BOT PIC', `Ei ta amar Profile Pic 💜`)});
        }catch(e){
          return sock.sendMessage(from,{text: box('🤖 BOT PIC', `Amar profile e kono pic nai 😢\nBot number er WhatsApp e giye DP dao.`)});
        }
      }
      if(cmd==='.owner') return sock.sendMessage(from,{text: box('👑 OWNER', `✦ Name : ${OWNER_NAME}\n✦ Number : +8801871257773\n✦ Bot : ${BOT_NAME} 💜`)});
      if(cmd==='.pair') return sock.sendMessage(from,{text: box('🔗 PAIR', `Pair korar jonno Render link khulo ❤️`)});
      if(cmd==='.ai'){ if(!args) return sock.sendMessage(from,{text: box('🧠 AI', `Babe, kichu likho 🥺\nEx: .ai tumi ke?`)}); await sock.sendMessage(from,{text:'🤔 Vabtesi...'}); let ans = await chatGPT(sender, args); return sock.sendMessage(from,{text: box('🧠 AI - CHATGPT', ans)}); }
      if(cmd==='.level'){ let u = levels[sender]; let need2 = u.level * 100; let pct = Math.floor(u.xp/need2*10); let bar = '█'.repeat(pct) + '░'.repeat(10-pct); return sock.sendMessage(from,{text: box('🏆 YOUR LEVEL', `👤 @${sender.split('@')[0]}\n\n⭐ Level : ${u.level}\n✨ XP : ${u.xp} / ${need2}\n📊 [${bar}] ${Math.floor(u.xp/need2*100)}%`), mentions:[sender]}); }
      if(cmd==='.rank'){ let top = Object.entries(levels).sort((a,b)=> b[1].level*100+b[1].xp - (a[1].level*100+a[1].xp)).slice(0,5); let txt = top.map((x,i)=>`${i+1}. @${x[0].split('@')[0]} - Level ${x[1].level} ⭐`).join('\n') || 'Keu nai ekhono'; return sock.sendMessage(from,{text: box('🏆 TOP 5 LEVEL', txt), mentions: top.map(x=>x[0])}); }
      if(cmd==='.play'){ if(!args) return sock.sendMessage(from,{text: box('🎵 PLAY', `Ex: .play Arijit Singh`)}); return sock.sendMessage(from,{text: box('🎵 NOW PLAYING', `🎶 Song : ${args}\n🔗 https://www.youtube.com/results?search_query=${encodeURIComponent(args)}`)}); }
      if(cmd==='.weather'){ if(!args) return sock.sendMessage(from,{text: box('🌦️ WEATHER', `Ex: .weather Dhaka`)}); return sock.sendMessage(from,{text: box('🌦️ WEATHER', await weather(args))}); }
      if(cmd==='.note'){ if(args){ notes[from]=args; return sock.sendMessage(from,{text: box('📝 NOTE', `✅ Save Hoise!\n📌 ${args}`)});} return sock.sendMessage(from,{text: box('📝 NOTE', `📌 ${notes[from]||'Kono note nai'}`)}); }
      if(cmd==='.rules') return sock.sendMessage(from,{text: box('📜 GROUP RULES', s.rules)});
      if(cmd==='.oggyboom') return sock.sendMessage(from,{text: box('💥 OGGY BOOM!', `💥💥💥 BOOM BOOM 💥💥💥\n😹 Oggy Baby Boom Korse!`)});
      if(cmd==='.oggykiss'){ let t=mentioned[0]||sender; return sock.sendMessage(from,{text: box('😘 OGGY KISS', `@${sender.split('@')[0]} kissed @${t.split('@')[0]} 💋❤️`), mentions:[sender,t]}); }
      if(cmd==='.mode'){ if(args) botMode=argLow; return sock.sendMessage(from,{text: box('⚙️ MODE', `Mode : ${botMode.toUpperCase()}`)}); }
      if(cmd==='.oggydelete'){ if(quoted){ let qid=m.message.extendedTextMessage.contextInfo.stanzaId; await sock.sendMessage(from,{delete:{remoteJid:from, fromMe:false, id:qid, participant:m.message.extendedTextMessage.contextInfo.participant}}); return sock.sendMessage(from,{text: box('🗑️ DELETE', `✅ Msg Delete Hoise!`)}); } return sock.sendMessage(from,{text: box('🗑️ DELETE', `Reply diye .oggydelete likho`)}); }
      if(cmd==='.vv'){ if(quoted?.viewOnceMessageV2) return sock.sendMessage(from,{text: box('👀 VIEW ONCE', `Vv msg paisi 👀`)}); return sock.sendMessage(from,{text: box('👀 VIEW ONCE', `View Once e reply diye .vv`)}); }
      if(cmd==='.ginfo' && isGroup){ let g=await sock.groupMetadata(from); return sock.sendMessage(from,{text: box('👥 GROUP INFO', `✦ Name : ${g.subject}\n✦ Members : ${g.participants.length}\n✦ Antilink : ${s.antilink?'ON ✅':'OFF ❌'}`)}); }
      if(cmd==='.tagall' && isGroup){ let g=await sock.groupMetadata(from); let mem=g.participants.map(p=>p.id); return sock.sendMessage(from,{text: box('📢 TAG ALL', mem.map(x=>`@${x.split('@')[0]}`).join(' ')), mentions:mem}); }
      if(cmd==='.hidetag' && isGroup){ let g=await sock.groupMetadata(from); let mem=g.participants.map(p=>p.id); return sock.sendMessage(from,{text: args||'Hi 💜', mentions:mem}); }
      if(cmd==='.add' && isGroup){ if(!args) return sock.sendMessage(from,{text: box('➕ ADD', `Ex: .add 88017XXXXXXXX`)}); await sock.groupParticipantsUpdate(from,[args.replace(/[^0-9]/g,'')+'@s.whatsapp.net'],'add'); return sock.sendMessage(from,{text: box('➕ ADD', `✅ Add hoise!`)}); }
      if(cmd==='.kick' && isGroup){ let t=mentioned[0]; if(!t) return sock.sendMessage(from,{text: box('👢 KICK', `Tag kore .kick`)}); await sock.groupParticipantsUpdate(from,[t],'remove'); return sock.sendMessage(from,{text: box('👢 KICK', `✅ Kick hoise!`), mentions:[t]}); }
      if(cmd==='.approve' && isGroup){ try{ let req=await sock.groupRequestParticipantsList(from); for(let r of req) await sock.groupRequestParticipantsUpdate(from,[r.jid],'approve'); return sock.sendMessage(from,{text: box('✅ APPROVE', `${req.length} jon approve!`)}); }catch(e){ return sock.sendMessage(from,{text: box('✅ APPROVE', `Keu nai`)}); } }
      if(cmd==='.invite' && isGroup){ if(!args) return sock.sendMessage(from,{text: box('📩 INVITE', `Ex: .invite 88017XXXXXXXX`)}); let code=await sock.groupInviteCode(from); await sock.sendMessage(args.replace(/[^0-9]/g,'')+'@s.whatsapp.net',{text:`Invite: https://chat.whatsapp.com/${code}`}); return sock.sendMessage(from,{text: box('📩 INVITE', `✅ Invite pathano hoise!`)}); }
      if(cmd==='.grouplink' && isGroup){ let c=await sock.groupInviteCode(from); return sock.sendMessage(from,{text: box('🔗 GROUP LINK', `https://chat.whatsapp.com/${c}`)}); }
      if(cmd==='.revoke' || cmd==='.rebok'){ if(isGroup){ await sock.groupRevokeInvite(from); return sock.sendMessage(from,{text: box('🔗 REVOKE', `✅ Link revoke hoise!`)}); } }
      if(cmd==='.warn' && isGroup){ let t=mentioned[0]||sender; warns[t]=(warns[t]||0)+1; if(warns[t]>=s.warnLimit){ await sock.groupParticipantsUpdate(from,[t],'remove'); warns[t]=0; return sock.sendMessage(from,{text: box('⚠️ WARN', `Kick!`), mentions:[t]}); } return sock.sendMessage(from,{text: box('⚠️ WARN', `⚠️ @${t.split('@')[0]}\nWarn : ${warns[t]} / ${s.warnLimit}`), mentions:[t]}); }
      if(cmd==='.setwarn'){ s.warnLimit=parseInt(args)||3; return sock.sendMessage(from,{text: box('⚠️ SET WARN', `Warn limit : ${s.warnLimit} ✅`)}); }
      if(cmd==='.mute' && isGroup){ await sock.groupSettingUpdate(from,'announcement'); return sock.sendMessage(from,{text: box('🔇 MUTE', `Group Mute Hoise 🔇`)}); }
      if(cmd==='.unmute' && isGroup){ await sock.groupSettingUpdate(from,'not_announcement'); return sock.sendMessage(from,{text: box('🔊 UNMUTE', `Group Unmute Hoise 🔊`)}); }
      if(cmd==='.waifu') return sock.sendMessage(from,{image:{url:'https://api.waifu.pics/sfw/waifu'}, caption: box('😍 WAIFU', `Tomar Waifu 💜`)});
      if(cmd==='.antilink'){ let v=toggle(s,'antilink',args); return sock.sendMessage(from,{text: box('🛡️ ANTILINK', `${v?'✅ ON - Link dile delete hobe':'❌ OFF - Link cholbe'}`)}); }
      if(cmd==='.antisticker'){ let v=toggle(s,'antisticker',args); return sock.sendMessage(from,{text: box('🛡️ ANTISTICKER', `${v?'✅ ON':'❌ OFF'}`)}); }
      if(cmd==='.antispam'){ let v=toggle(s,'antispam',args); return sock.sendMessage(from,{text: box('🛡️ ANTISPAM', `${v?'✅ ON':'❌ OFF'}`)}); }
      if(cmd==='.antigroupstatus'){ let v=toggle(s,'antigroupstatus',args); return sock.sendMessage(from,{text: box('🛡️ ANTIGROUPSTATUS', `${v?'✅ ON':'❌ OFF'}`)}); }
      if(cmd==='.antigcstatusmention'){ let v=toggle(s,'antigcstatusmention',args); return sock.sendMessage(from,{text: box('🛡️ ANTIGCSTATUSMENTION', `${v?'✅ ON':'❌ OFF'}`)}); }
      if(cmd==='.antibot'){ let v=toggle(s,'antibot',args); return sock.sendMessage(from,{text: box('🛡️ ANTIBOT', `${v?'✅ ON':'❌ OFF'}`)}); }
      if(cmd==='.antimedia'){ let v=toggle(s,'antimedia',args); return sock.sendMessage(from,{text: box('🛡️ ANTIMEDIA', `${v?'✅ ON':'❌ OFF'}`)}); }
      if(cmd==='.welcome'){ let v=toggle(s,'welcome',args); return sock.sendMessage(from,{text: box('🎉 WELCOME', `${v?'✅ ON':'❌ OFF'}`)}); }
      if(cmd==='.nightmood'){ let v=toggle(s,'nightmood',args); return sock.sendMessage(from,{text: box('🌙 NIGHTMOOD', `${v?'✅ ON 🌙':'❌ OFF ☀️'}`)}); }
      if(raw.startsWith('.')) return sock.sendMessage(from,{text: box('❓ UNKNOWN', `${cmd} chini na\n.menu likho ❤️`)});
    }catch(e){ console.log(e); }
  });
}
startBot();
app.get('/', (req,res)=>{
  res.send(`<div style="font-family:sans-serif;text-align:center;padding:40px"><h2>🤖 X Oggy Baby Pair</h2><p>Status: ${isConnected?'✅ Connected':'❌ Not Connected'}</p><input id="num" placeholder="88017XXXXXXXX" style="padding:12px;width:230px;border-radius:8px"/><br><br><button onclick="pair()" style="padding:12px 25px;background:#25D366;color:white;border:none;border-radius:8px;font-weight:bold">Get Pair Code</button><h1 id="code" style="letter-spacing:6px;font-size:34px"></h1><p id="timer" style="font-weight:bold;color:red"></p><p id="msg"></p><script>async function pair(){let num=document.getElementById('num').value.replace(/[^0-9]/g,'');if(num.length<11){document.getElementById('msg').innerText='Sothik number dao';return;}document.getElementById('msg').innerText='Wait...';let r=await fetch('/pair?num='+num);let d=await r.json();if(d.code){document.getElementById('code').innerText=d.code;document.getElementById('msg').innerText='WhatsApp > Linked Devices > Link with phone number > 1 min er vitore dao';let sec=60;clearInterval(window._t);window._t=setInterval(()=>{sec--;document.getElementById('timer').innerText='Time left: '+sec+' sec';if(sec<=0){clearInterval(window._t);document.getElementById('timer').innerText='Time sesh, abar Get Code dao';}},1000);}else document.getElementById('msg').innerText=d.error;}</script></div>`);
});
app.get('/pair', async (req,res)=>{
  let num=(req.query.num||'').replace(/[^0-9]/g,'');
  if(!num) return res.json({error:'Number dao'});
  if(isConnected) return res.json({error:'Already Connected!'});
  if(!sock) return res.json({error:'Bot starting, 10 sec pore try koro'});
  try{ let code=await sock.requestPairingCode(num); return res.json({code}); }catch(e){ return res.json({error:'Pair failed, abar try koro'}); }
});
app.listen(process.env.PORT||3000, ()=>console.log('Server running'));
