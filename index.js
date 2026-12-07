const { default: makeWASocket, useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion } = require('@whiskeysockets/baileys');
const express = require('express');
const pino = require('pino');
const fs = require('fs');

const BOT_NAME = "X Oggy Baby";
const OWNER_NAME = "YASIN";
const OWNER = "8801871257773";
const app = express();
let sock;
let isConnected = false;
let settings = {};

function getSet(id){
  if(!settings[id]) settings[id] = { antilink:false, antisticker:false, antispam:false, antigroupstatus:false, welcome:false };
  return settings[id];
}

async function askAI(question){
  try{
    let prompt = encodeURIComponent(`Tumi X Oggy Baby, Yasin er bot. Bangla + English mix e cute vabe answer dao. Question: ${question}`);
    let res = await fetch(`https://text.pollinations.ai/${prompt}`);
    let data = await res.text();
    return data;
  }catch(e){ return "Sorry babe, ektu net problem, abar bolo"; }
}

async function startBot(){
  const { state, saveCreds } = await useMultiFileAuthState('./auth');
  const { version } = await fetchLatestBaileysVersion();
  // Browser Ubuntu deya - jate 1 ta code 1 minute thake
  sock = makeWASocket({ version, logger: pino({level:'silent'}), printQRInTerminal:false, auth: state, browser:['Ubuntu','Chrome','20.0.04'], syncFullHistory:false });
  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('connection.update', async (u)=>{
    if(u.connection==='open'){ isConnected=true; console.log('✅ Bot Connected!'); }
    if(u.connection==='close'){
      isConnected=false;
      let reason = u.lastDisconnect?.error?.output?.statusCode;
      if(reason !== DisconnectReason.loggedOut) setTimeout(startBot, 3000);
      else { try{ fs.rmSync('./auth',{recursive:true,force:true}); }catch(e){} setTimeout(startBot,2000); }
    }
  });

  sock.ev.on('group-participants.update', async (an)=>{
    try{
      let s = getSet(an.id);
      if(!s.welcome) return;
      if(an.action==='add') await sock.sendMessage(an.id,{text:`Welcome @${an.participants[0].split('@')[0]} to the group! 🎉`, mentions: an.participants});
      if(an.action==='remove') await sock.sendMessage(an.id,{text:`Allah Hafez, chole gelo 😢`});
    }catch(e){}
  });

  sock.ev.on('messages.upsert', async ({messages})=>{
    try{
      let m = messages[0];
      if(!m.message || m.key.fromMe) return;
      let from = m.key.remoteJid;
      let isGroup = from.endsWith('@g.us');
      let sender = m.key.participant || from;
      let body = m.message.conversation || m.message.extendedTextMessage?.text || m.message.imageMessage?.caption || '';
      if(!body.startsWith('.')) return;
      let parts = body.slice(1).trim().split(' ');
      let cmd = '.' + parts[0].toLowerCase();
      let args = parts.slice(1).join(' ');
      let s = getSet(from);

      if(s.antilink && body.includes('https://')) return sock.sendMessage(from,{text:'❌ Link not allowed!'});
      if(s.antisticker && m.message.stickerMessage) return sock.sendMessage(from,{delete: m.key});

      // --- AGER SOB COMMAND THIK ASE ---
      if(cmd==='.menu'){
        let menu = `*🤖 ${BOT_NAME} MENU*\n\n*👑 Owner:* ${OWNER_NAME}\n\n*.ping* - Bot alive check\n*.owner* - Owner info\n*.ai* [question] - ChatGPT AI\n*.ginfo* - Group info\n*.tagall* - Sobai ke tag\n*.hidetag* [msg] - Hide tag\n*.antilink* on/off\n*.antisticker* on/off\n*.antispam* on/off\n*.antigroupstatus* on/off\n*.welcome* on/off\n*.mute* / *.unmute*\n*.grouplink* / *.revoke*\n*.waifu* - Random waifu\n\n*🐱 Powered By X OGGY BABY*\n*👑 Owner : YASIN*\n*💜 Thanks For Using Me!*`;
        return sock.sendMessage(from,{text:menu});
      }
      if(cmd==='.ping') return sock.sendMessage(from,{text:'🏓 Pong! X Oggy Baby Online ✅'});
      if(cmd==='.owner') return sock.sendMessage(from,{text:`*👑 Owner: ${OWNER_NAME}*\n*Number:* +${OWNER}\n*Bot:* ${BOT_NAME}`});
      if(cmd==='.ai'){
        if(!args) return sock.sendMessage(from,{text:'Babe, kichu likho. Ex: .ai tumi ke?'});
        let ans = await askAI(args);
        return sock.sendMessage(from,{text:`*🤖 X OGGY BABY AI*\n\n${ans}`});
      }
      if(cmd==='.ginfo' && isGroup){
        let g = await sock.groupMetadata(from);
        return sock.sendMessage(from,{text:`Group: ${g.subject}\nMembers: ${g.participants.length}\nDesc: ${g.desc || 'No desc'}`});
      }
      if(cmd==='.tagall' && isGroup){
        let g = await sock.groupMetadata(from);
        let mem = g.participants.map(p=>p.id);
        return sock.sendMessage(from,{text:`Tag All by ${BOT_NAME}\n` + mem.map(x=>`@${x.split('@')[0]}`).join(' '), mentions: mem});
      }
      if(cmd==='.hidetag' && isGroup){
        let g = await sock.groupMetadata(from);
        let mem = g.participants.map(p=>p.id);
        return sock.sendMessage(from,{text: args || 'Hi', mentions: mem});
      }
      if(cmd==='.antilink'){ s.antilink = args==='on'; return sock.sendMessage(from,{text:`Antilink ${s.antilink?'ON ✅':'OFF ❌'}`}); }
      if(cmd==='.antisticker'){ s.antisticker = args==='on'; return sock.sendMessage(from,{text:`Antisticker ${s.antisticker?'ON ✅':'OFF ❌'}`}); }
      if(cmd==='.antispam'){ s.antispam = args==='on'; return sock.sendMessage(from,{text:`Antispam ${s.antispam?'ON ✅':'OFF ❌'}`}); }
      if(cmd==='.antigroupstatus'){ s.antigroupstatus = args==='on'; return sock.sendMessage(from,{text:`Antigroupstatus ${s.antigroupstatus?'ON ✅':'OFF ❌'}`}); }
      if(cmd==='.welcome'){ s.welcome = args==='on'; return sock.sendMessage(from,{text:`Welcome ${s.welcome?'ON ✅':'OFF ❌'}`}); }
      if(cmd==='.mute' && isGroup){ await sock.groupSettingUpdate(from,'announcement'); return sock.sendMessage(from,{text:'Group Muted 🔇'}); }
      if(cmd==='.unmute' && isGroup){ await sock.groupSettingUpdate(from,'not_announcement'); return sock.sendMessage(from,{text:'Group Unmuted 🔊'}); }
      if(cmd==='.grouplink' && isGroup){ let code = await sock.groupInviteCode(from); return sock.sendMessage(from,{text:`https://chat.whatsapp.com/${code}`}); }
      if(cmd==='.revoke' && isGroup){ await sock.groupRevokeInvite(from); return sock.sendMessage(from,{text:'Old link revoked ✅ New link nao .grouplink diye'}); }
      if(cmd==='.waifu'){ return sock.sendMessage(from,{image:{url:'https://api.waifu.pics/sfw/waifu'}, caption:'Your Waifu 😍'}); }

    }catch(e){ console.log(e); }
  });
}
startBot();

app.get('/', (req,res)=>{
  res.send(`<div style="font-family:sans-serif;text-align:center;padding:40px"><h2>🤖 X Oggy Baby Pair</h2><p>Status: ${isConnected?'✅ Connected':'❌ Not Connected'}</p><input id="num" placeholder="88017XXXXXXXX" style="padding:10px;width:220px"/><button onclick="pair()" style="padding:10px 20px">Get Code</button><h1 id="code" style="letter-spacing:5px"></h1><p id="timer" style="font-weight:bold;color:red"></p><p id="msg"></p><script>async function pair(){let num=document.getElementById('num').value.replace(/[^0-9]/g,'');document.getElementById('msg').innerText='Wait...';let r=await fetch('/pair?num='+num);let d=await r.json();if(d.code){document.getElementById('code').innerText=d.code;document.getElementById('msg').innerText='WhatsApp > Linked Devices > Link with phone number > 1 min er vitore dao';let sec=60;let t=setInterval(()=>{sec--;document.getElementById('timer').innerText='Time left: '+sec+' sec';if(sec<=0){clearInterval(t);document.getElementById('timer').innerText='Time sesh, abar Get Code dao';}},1000);}else document.getElementById('msg').innerText=d.error||'Error';}</script></div>`);
});

app.get('/pair', async (req,res)=>{
  let num = (req.query.num||'').replace(/[^0-9]/g,'');
  if(!num) return res.json({error:'Number dao'});
  if(isConnected) return res.json({error:'Already Connected!'});
  if(!sock) return res.json({error:'Bot starting, 10 sec pore try koro'});
  try{ let code = await sock.requestPairingCode(num); console.log('Pair Code:',code); return res.json({code}); }
  catch(e){ return res.json({error:'Pair failed. Render e Manual Deploy diye abar try koro.'}); }
});

app.listen(process.env.PORT || 3000, ()=>console.log('Server running'));
