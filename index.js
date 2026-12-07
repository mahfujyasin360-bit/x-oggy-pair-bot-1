const { default: makeWASocket, useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion } = require('@whiskeysockets/baileys');
const express = require('express');
const pino = require('pino');
const fs = require('fs');

const BOT_NAME = "X Oggy Baby";
const OWNER_NAME = "YASIN";
const OWNER = "8801871257773";
const app = express();
let sock; let isConnected = false;
let settings = {}; let warns = {}; let notes = {}; let levels = {}; let chats = {}; let botMode = 'public';

function getSet(id){
  if(!settings[id]) settings[id] = { antilink:false, antisticker:false, antispam:false, antigroupstatus:false, antigcstatusmention:false, antibot:false, antimedia:false, welcome:false, nightmood:false, warnLimit:3, rules:'1. Galagali korba na\n2. Link diba na\n3. Sobai ke respect korba' };
  return settings[id];
}
async function chatGPT(userId, q){
  try{
    if(!chats[userId]) chats[userId] = [];
    chats[userId].push(`User: ${q}`);
    if(chats[userId].length > 10) chats[userId] = chats[userId].slice(-10);
    let history = chats[userId].join('\n');
    let prompt = `Tumi X Oggy Baby, Yasin er cute smart bot. Tumi ChatGPT er moto smart, Bangla + English mix e funny + cute vabe answer dao. Ager kotha mone rakho.\nHistory:\n${history}\nBot:`;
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
    try{ let s=getSet(an.id); if(!s.welcome) return; if(an.action==='add') await sock.sendMessage(an.id,{text:`Welcome @${an.participants[0].split('@')[0]} 🎉`, mentions: an.participants}); }catch(e){}
  });
  sock.ev.on('messages.upsert', async ({messages})=>{
    try{
      let m = messages[0]; if(!m.message) return;
      let from = m.key.remoteJid; let isGroup = from.endsWith('@g.us');
      let sender = m.key.participant || from;
      let raw = m.message.conversation || m.message.extendedTextMessage?.text || m.message.imageMessage?.caption || m.message.videoMessage?.caption || '';
      let s = getSet(from);
      if(!levels[sender]) levels[sender] = { xp:0, level:1 };
      levels[sender].xp += 5;
      let need = levels[sender].level * 100;
      if(levels[sender].xp >= need){ levels[sender].level += 1; levels[sender].xp = 0; await sock.sendMessage(from,{text:`🎉 LEVEL UP! @${sender.split('@')[0]} ekhon Level ${levels[sender].level} 🔥`, mentions:[sender]}); }
      if(isGroup){
        if(s.antilink && raw.includes('https://')) return sock.sendMessage(from,{text:'❌ Link not allowed!'});
        if(s.antisticker && m.message.stickerMessage) return sock.sendMessage(from,{delete:m.key});
        if(s.antimedia && (m.message.imageMessage || m.message.videoMessage)) return sock.sendMessage(from,{delete:m.key});
        if(s.antibot && m.key.id.startsWith('BAE5')) return sock.sendMessage(from,{text:'❌ Bot not allowed!'});
      }
      if(!raw) return;
      let text = raw.trim(); if(text.startsWith('.')) text=text.slice(1);
      let parts = text.trim().split(' '); let cmd='.'+parts[0].toLowerCase(); let args=parts.slice(1).join(' ');
      let quoted = m.message.extendedTextMessage?.contextInfo?.quotedMessage;
      let mentioned = m.message.extendedTextMessage?.contextInfo?.mentionedJid || [];
      if(cmd==='.menu' || cmd==='.bot'){
        if(cmd==='.bot') return sock.sendMessage(from,{text:`*🤖 ${BOT_NAME}*\n*Owner:* ${OWNER_NAME}\n*Version:* 3.0 Final`});
        return sock.sendMessage(from,{text:`*🤖 ${BOT_NAME} MENU 💜*\n\n*🔥 MAIN*\n.menu .bot .alive .ping .owner .pair\n\n*🧠 AI - ChatGPT*\n.ai [question]\n\n*🏆 LEVEL*\n.level .rank\n\n*🎮 FUN*\n.play [song] .weather [city]\n.waifu .oggyboom .oggykiss\n\n*👥 GROUP*\n.ginfo .tagall .hidetag\n.fullgcpp .grouplink .revoke\n.add [num] .kick [tag]\n.approve .invite [num]\n.mute .unmute\n.warn [tag] .setwarn [num]\n.rules .welcome .nightmood\n\n*🛡️ ANTI*\n.antilink .antisticker .antispam\n.antigroupstatus .antigcstatusmention\n.antibot .antimedia .mode\n\n*📝 OTHER*\n.note [lekho] .oggydelete .vv\n\n*👑 Owner: YASIN*`});
      }
      if(cmd==='.ping') return sock.sendMessage(from,{text:'🏓 Pong! Online ✅'});
      if(cmd==='.alive') return sock.sendMessage(from,{text:`*💜 ${BOT_NAME} ALIVE ✅*\n*Owner:* ${OWNER_NAME}\n*Mode:* ${botMode}`});
      if(cmd==='.owner') return sock.sendMessage(from,{text:`*👑 Owner: ${OWNER_NAME}*\n*Number:* +${OWNER}`});
      if(cmd==='.pair') return sock.sendMessage(from,{text:'Pair korar jonno Render link khulo ❤️'});
      if(cmd==='.ai'){ if(!args) return sock.sendMessage(from,{text:'Babe, kichu likho. Ex: .ai tumi ke?'}); await sock.sendMessage(from,{text:'🤔 Vabtesi...'}); let ans = await chatGPT(sender, args); return sock.sendMessage(from,{text:`*🤖 ${BOT_NAME} AI*\n\n${ans}\n\n_Ar kichu jigges koro ❤️_`}); }
      if(cmd==='.level'){ let u = levels[sender]; let need2 = u.level * 100; let bar = '▓'.repeat(Math.floor(u.xp/need2*10)) + '░'.repeat(10-Math.floor(u.xp/need2*10)); return sock.sendMessage(from,{text:`*🏆 YOUR LEVEL*\n\n@${sender.split('@')[0]}\nLevel: ${u.level} 🔥\nXP: ${u.xp}/${need2}\n[${bar}] ${Math.floor(u.xp/need2*100)}%`, mentions:[sender]}); }
      if(cmd==='.rank'){ let top = Object.entries(levels).sort((a,b)=> b[1].level*100+b[1].xp - (a[1].level*100+a[1].xp)).slice(0,5); let txt = `*🏆 TOP 5*\n\n` + top.map((x,i)=>`${i+1}. @${x[0].split('@')[0]} - Level ${x[1].level}`).join('\n'); return sock.sendMessage(from,{text:txt, mentions: top.map(x=>x[0])}); }
      if(cmd==='.play'){ if(!args) return sock.sendMessage(from,{text:'Ex: .play Arijit Singh'}); return sock.sendMessage(from,{text:`🎵 ${args}\nhttps://www.youtube.com/results?search_query=${encodeURIComponent(args)}`}); }
      if(cmd==='.weather'){ if(!args) return sock.sendMessage(from,{text:'Ex: .weather Dhaka'}); return sock.sendMessage(from,{text:`🌦️ ${await weather(args)}`}); }
      if(cmd==='.note'){ if(args){ notes[from]=args; return sock.sendMessage(from,{text:'Note save ✅'});} return sock.sendMessage(from,{text:`Note: ${notes[from]||'Nai'}`}); }
      if(cmd==='.rules') return sock.sendMessage(from,{text:`*📜 RULES*\n${s.rules}`});
      if(cmd==='.oggyboom') return sock.sendMessage(from,{text:'💥💥 OGGY BOOM! 💥💥'});
      if(cmd==='.oggykiss'){ let t=mentioned[0]||sender; return sock.sendMessage(from,{text:`😘 @${sender.split('@')[0]} kissed @${t.split('@')[0]} 💋`, mentions:[sender,t]}); }
      if(cmd==='.mode'){ if(args) botMode=args.toLowerCase(); return sock.sendMessage(from,{text:`Mode: ${botMode}`}); }
      if(cmd==='.fullgcpp' && isGroup){ try{ let pp=await sock.profilePictureUrl(from,'image'); return sock.sendMessage(from,{image:{url:pp}, caption:'Full Group DP 💜'}); }catch(e){ return sock.sendMessage(from,{text:'DP nai'}); } }
      if(cmd==='.oggydelete'){ if(quoted){ let qid=m.message.extendedTextMessage.contextInfo.stanzaId; return sock.sendMessage(from,{delete:{remoteJid:from, fromMe:false, id:qid, participant:m.message.extendedTextMessage.contextInfo.participant}}); } return sock.sendMessage(from,{text:'Reply diye .oggydelete'}); }
      if(cmd==='.vv'){ if(quoted?.viewOnceMessageV2) return sock.sendMessage(from,{text:'Vv paisi 👀'}); return sock.sendMessage(from,{text:'View Once e reply diye .vv'}); }
      if(cmd==='.ginfo' && isGroup){ let g=await sock.groupMetadata(from); return sock.sendMessage(from,{text:`Group: ${g.subject}\nMembers: ${g.participants.length}`}); }
      if(cmd==='.tagall' && isGroup){ let g=await sock.groupMetadata(from); let mem=g.participants.map(p=>p.id); return sock.sendMessage(from,{text:'Tag All\n'+mem.map(x=>`@${x.split('@')[0]}`).join(' '), mentions:mem}); }
      if(cmd==='.hidetag' && isGroup){ let g=await sock.groupMetadata(from); let mem=g.participants.map(p=>p.id); return sock.sendMessage(from,{text:args||'Hi', mentions:mem}); }
      if(cmd==='.add' && isGroup){ await sock.groupParticipantsUpdate(from,[args.replace(/[^0-9]/g,'')+'@s.whatsapp.net'],'add'); return sock.sendMessage(from,{text:'Add ✅'}); }
      if(cmd==='.kick' && isGroup){ let t=mentioned[0]; if(!t) return sock.sendMessage(from,{text:'Tag kore .kick'}); await sock.groupParticipantsUpdate(from,[t],'remove'); return sock.sendMessage(from,{text:'Kick ✅'}); }
      if(cmd==='.approve' && isGroup){ try{ let req=await sock.groupRequestParticipantsList(from); for(let r of req) await sock.groupRequestParticipantsUpdate(from,[r.jid],'approve'); return sock.sendMessage(from,{text:`${req.length} jon approve ✅`}); }catch(e){ return sock.sendMessage(from,{text:'Keu nai'}); } }
      if(cmd==='.invite' && isGroup){ let code=await sock.groupInviteCode(from); await sock.sendMessage(args.replace(/[^0-9]/g,'')+'@s.whatsapp.net',{text:`Invite: https://chat.whatsapp.com/${code}`}); return sock.sendMessage(from,{text:'Invite ✅'}); }
      if(cmd==='.grouplink' && isGroup){ let c=await sock.groupInviteCode(from); return sock.sendMessage(from,{text:`https://chat.whatsapp.com/${c}`}); }
      if(cmd==='.revoke' || cmd==='.rebok'){ if(isGroup){ await sock.groupRevokeInvite(from); return sock.sendMessage(from,{text:'Revoke ✅'}); } }
      if(cmd==='.warn' && isGroup){ let t=mentioned[0]||sender; warns[t]=(warns[t]||0)+1; if(warns[t]>=s.warnLimit){ await sock.groupParticipantsUpdate(from,[t],'remove'); warns[t]=0; return sock.sendMessage(from,{text:'Kick ✅'}); } return sock.sendMessage(from,{text:`⚠️ Warn ${warns[t]}/${s.warnLimit}`, mentions:[t]}); }
      if(cmd==='.setwarn'){ s.warnLimit=parseInt(args)||3; return sock.sendMessage(from,{text:`Warn limit ${s.warnLimit}`}); }
      if(cmd==='.mute' && isGroup){ await sock.groupSettingUpdate(from,'announcement'); return sock.sendMessage(from,{text:'Muted 🔇'}); }
      if(cmd==='.unmute' && isGroup){ await sock.groupSettingUpdate(from,'not_announcement'); return sock.sendMessage(from,{text:'Unmuted 🔊'}); }
      if(cmd==='.waifu') return sock.sendMessage(from,{image:{url:'https://api.waifu.pics/sfw/waifu'}, caption:'Your Waifu 😍'});
      if(cmd==='.antilink'){ s.antilink=args==='on'; return sock.sendMessage(from,{text:`Antilink ${s.antilink?'ON ✅':'OFF ❌'}`}); }
      if(cmd==='.antisticker'){ s.antisticker=args==='on'; return sock.sendMessage(from,{text:`Antisticker ${s.antisticker?'ON ✅':'OFF ❌'}`}); }
      if(cmd==='.antispam'){ s.antispam=args==='on'; return sock.sendMessage(from,{text:`Antispam ${s.antispam?'ON ✅':'OFF ❌'}`}); }
      if(cmd==='.antigroupstatus'){ s.antigroupstatus=args==='on'; return sock.sendMessage(from,{text:`Antigroupstatus ${s.antigroupstatus?'ON ✅':'OFF ❌'}`}); }
      if(cmd==='.antigcstatusmention'){ s.antigcstatusmention=args==='on'; return sock.sendMessage(from,{text:`Antigcstatusmention ${s.antigcstatusmention?'ON ✅':'OFF ❌'}`}); }
      if(cmd==='.antibot'){ s.antibot=args==='on'; return sock.sendMessage(from,{text:`Antibot ${s.antibot?'ON ✅':'OFF ❌'}`}); }
      if(cmd==='.antimedia'){ s.antimedia=args==='on'; return sock.sendMessage(from,{text:`Antimedia ${s.antimedia?'ON ✅':'OFF ❌'}`}); }
      if(cmd==='.welcome'){ s.welcome=args==='on'; return sock.sendMessage(from,{text:`Welcome ${s.welcome?'ON ✅':'OFF ❌'}`}); }
      if(cmd==='.nightmood'){ s.nightmood=args==='on'; return sock.sendMessage(from,{text:`Nightmood ${s.nightmood?'ON 🌙':'OFF ☀️'}`}); }
      if(raw.startsWith('.')) return sock.sendMessage(from,{text:`${cmd} chini na, .menu likho ❤️`});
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
