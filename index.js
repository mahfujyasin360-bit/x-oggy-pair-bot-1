const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys');
const express = require('express');
const pino = require('pino');
const fs = require('fs');

const BOT_NAME = "X Oggy Baby";
const OWNER_NAME = "YASIN";
const OWNER = "8801871257773"; // ✅ Tomar number bosano done
const app = express();
let sock;

let settings = {};
let spamTrack = {};

function getSet(id){
  if(!settings[id]) settings[id] = { antilink:false, antisticker:false, antispam:false, antigroupstatus:false, welcome:false };
  return settings[id];
}

// --- CHATGPT STYLE AI ---
async function askAI(question){
  try{
    let prompt = encodeURIComponent(`Tumi X Oggy Baby, ekjon funny + smart Bangla friend. Owner YASIN. User er kothar answer Bangla te dao, short ar moja kore, ChatGPT er moto smart vabe. User: ${question}`);
    let res = await fetch(`https://text.pollinations.ai/${prompt}`);
    let data = await res.text();
    return data;
  }catch(e){
    return "Sorry babe, ektu net problem, abar bolo! 😿";
  }
}

async function startBot(){
  const { state, saveCreds } = await useMultiFileAuthState('session');
  sock = makeWASocket({ logger: pino({level:'silent'}), auth: state, printQRInTerminal:false, browser:["X Oggy Baby","Chrome","120"] });
  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('connection.update', async (u)=>{
    if(u.connection==='open'){
      console.log(BOT_NAME+" CONNECTED!");
      try{
        if(fs.existsSync('./bot.jpg')){
          await sock.updateProfilePicture(sock.user.id, { url: './bot.jpg' });
        }
      }catch(e){}
    }
    if(u.connection==='close') startBot();
  });

  sock.ev.on('group-participants.update', async (an)=>{
    let s = getSet(an.id);
    if(!s.welcome) return;
    try{
      if(an.action==='add') await sock.sendMessage(an.id,{text:`Welcome @${an.participants[0].split('@')[0]} 🎉\n${BOT_NAME} er pokkho theke welcome!`, mentions:[an.participants[0]]});
      if(an.action==='remove') await sock.sendMessage(an.id,{text:`Bye Bye @${an.participants[0].split('@')[0]} 👋`, mentions:[an.participants[0]]});
    }catch(e){}
  });

  sock.ev.on('messages.upsert', async (m)=>{
    let msg = m.messages[0];
    if(!msg.message || msg.key.fromMe) return;
    let from = msg.key.remoteJid;
    let isGroup = from.endsWith('@g.us');
    let sender = msg.key.participant || msg.key.remoteJid;
    let text = msg.message.conversation || msg.message.extendedTextMessage?.text || msg.message.imageMessage?.caption || "";
    let s = isGroup ? getSet(from) : null;

    if(isGroup && s.antilink && text.includes('https://')){
      await sock.sendMessage(from,{delete: msg.key});
      return sock.sendMessage(from,{text:`⚠️ @${sender.split('@')[0]} Link deya nisedh! [${BOT_NAME}]`, mentions:[sender]});
    }
    if(isGroup && s.antisticker && msg.message.stickerMessage){
      await sock.sendMessage(from,{delete: msg.key});
      return sock.sendMessage(from,{text:`⚠️ Sticker nisedh! [${BOT_NAME}]`});
    }
    if(isGroup && s.antigroupstatus && text.includes('chat.whatsapp.com')){
      await sock.sendMessage(from,{delete: msg.key});
      return sock.sendMessage(from,{text:`⚠️ Group link nisedh!`});
    }
    if(isGroup && s.antispam){
      let now = Date.now();
      if(!spamTrack[sender]) spamTrack[sender]=[];
      spamTrack[sender].push(now);
      spamTrack[sender]=spamTrack[sender].filter(t=> now-t < 5000);
      if(spamTrack[sender].length > 5){
        await sock.sendMessage(from,{delete: msg.key});
        return sock.sendMessage(from,{text:`⚠️ @${sender.split('@')[0]} Spam koro na!`, mentions:[sender]});
      }
    }

    if(!text.startsWith('.')){
      if(text.length > 1){
        let ans = await askAI(text);
        return sock.sendMessage(from,{text: ans});
      }
      return;
    }

    let cmd = text.split(' ')[0].toLowerCase();
    let args = text.split(' ').slice(1).join(' ');

    if(cmd==='.menu'){
      let menu = `╔══════════════════════╗
║  🐱 *X OGGY BABY* 🐱  ║
║  ✨ *PREMIUM BOT* ✨  ║
╚══════════════════════╝

┏━━━〔 👑 *OWNER INFO* 〕━━━┓
┃ 👑 *Owner :* YASIN
┃ 📞 *Number :* 01871257773
┃ 🤖 *Bot Name :* X Oggy Baby
┃ ⚡ *Status :* Online ✅
┃ 🚀 *Speed :* Super Fast
┃ 📌 *Prefix :* [ . ]
┗━━━━━━━━━━━━━━━━━━┛

┏━━━〔 🛡️ *PROTECTION* 〕━━━┓
┃
┃  ✦ *.antilink on/off*
┃  ✦ *.antisticker on/off*
┃  ✦ *.antispam on/off*
┃  ✦ *.antigroupstatus on/off*
┃  ✦ *.welcome on/off*
┃
┗━━━━━━━━━━━━━━━━━━┛

┏━━━〔 👥 *GROUP COMMAND* 〕━━━┓
┃
┃  ✦ *.tagall* - Sobai ke tag
┃  ✦ *.hidetag* - Lukay tag
┃  ✦ *.kick @* - Member ber koro
┃  ✦ *.add 8801xxx* - Member add
┃  ✦ *.promote @* - Admin banao
┃  ✦ *.demote @* - Admin sorao
┃  ✦ *.mute* - Group bondho
┃  ✦ *.unmute* - Group khulo
┃  ✦ *.ginfo* - Group er info
┃  ✦ *.grouplink* - Group link
┃  ✦ *.revoke* - Link change
┃
┗━━━━━━━━━━━━━━━━━━┛

┏━━━〔 🎌 *ANIME ZONE* 〕━━━┓
┃
┃  ✦ *.waifu* - Waifu Pic
┃  ✦ *.neko* - Cute Neko Pic
┃  ✦ *.anime* - Random Anime
┃  ✦ *.husbu* - Husbando Pic
┃  ✦ *.cosplay* - Cosplay Pic
┃  ✦ *.animequote* - Anime Dialogue
┃
┗━━━━━━━━━━━━━━━━━━┛

┏━━━〔 🤖 *BOT & FUN* 〕━━━┓
┃
┃  ✦ *.menu* - Ei menu dekhte
┃  ✦ *.ping* - Bot beche ache?
┃  ✦ *.owner* - Owner er number
┃  ✦ *.sticker* - Pic ke sticker
┃  ✦ *.ai* - ChatGPT er moto kotha
┃
┗━━━━━━━━━━━━━━━━━━┛

> *🐱 Powered By X OGGY BABY*
> *👑 Owner : YASIN*
> *💜 Thanks For Using Me!*`;
      return sock.sendMessage(from,{text: menu});
    }

    if(cmd==='.ping') return sock.sendMessage(from,{text:`Pong! ${BOT_NAME} cholse ✅ Speed: Fast`});
    if(cmd==='.owner') return sock.sendMessage(from,{text:`👑 Owner: ${OWNER_NAME}\n📞 Number: wa.me/${OWNER}\n🤖 Bot: ${BOT_NAME}`});
    if(cmd==='.ai'){
      if(!args) return sock.sendMessage(from,{text:`Babe, ki jiggesh korba bolo? 😺\nExample: .ai Bangladesh er capital ki?`});
      let ans = await askAI(args);
      return sock.sendMessage(from,{text:`*🤖 X OGGY BABY AI*\n\n${ans}\n\n> 👑 Owner : YASIN`});
    }
    if(cmd==='.ginfo' && isGroup){
      let g = await sock.groupMetadata(from);
      return sock.sendMessage(from,{text:`Group: ${g.subject}\nMembers: ${g.participants.length}\nDesc: ${g.desc||'Nai'}`});
    }
    if(cmd==='.tagall' && isGroup){
      let g = await sock.groupMetadata(from);
      let mem = g.participants.map(p=>p.id);
      return sock.sendMessage(from,{text:`Tag All by ${BOT_NAME} 🔥\n`+mem.map(m=>'@'+m.split('@')[0]).join('\n'), mentions:mem});
    }
    if(cmd==='.hidetag' && isGroup){
      let g = await sock.groupMetadata(from);
      let mem = g.participants.map(p=>p.id);
      return sock.sendMessage(from,{text: args || 'Hi', mentions:mem});
    }
    if(cmd==='.antilink') { s.antilink = args==='on'; return sock.sendMessage(from,{text:`Antilink ${args==='on'?'ON ✅':'OFF ❌'}`}); }
    if(cmd==='.antisticker') { s.antisticker = args==='on'; return sock.sendMessage(from,{text:`Anti Sticker ${args==='on'?'ON ✅':'OFF ❌'}`}); }
    if(cmd==='.antispam') { s.antispam = args==='on'; return sock.sendMessage(from,{text:`Anti Spam ${args==='on'?'ON ✅':'OFF ❌'}`}); }
    if(cmd==='.antigroupstatus') { s.antigroupstatus = args==='on'; return sock.sendMessage(from,{text:`Anti GroupStatus ${args==='on'?'ON ✅':'OFF ❌'}`}); }
    if(cmd==='.welcome') { s.welcome = args==='on'; return sock.sendMessage(from,{text:`Welcome ${args==='on'?'ON ✅':'OFF ❌'}`}); }
    if(cmd==='.mute' && isGroup){ await sock.groupSettingUpdate(from,'announcement'); return sock.sendMessage(from,{text:'Group Mute ✅'}); }
    if(cmd==='.unmute' && isGroup){ await sock.groupSettingUpdate(from,'not_announcement'); return sock.sendMessage(from,{text:'Group Unmute ✅'}); }
    if(cmd==='.grouplink' && isGroup){ let code = await sock.groupInviteCode(from); return sock.sendMessage(from,{text:`Link: https://chat.whatsapp.com/${code}`}); }
    if(cmd==='.revoke' && isGroup){ await sock.groupRevokeInvite(from); return sock.sendMessage(from,{text:'Link Change Done ✅'}); }

    if(cmd==='.waifu') return sock.sendMessage(from,{image:{url:'https://api.waifu.pics/sfw/waifu'}, caption:`Waifu for you 💜 - ${BOT_NAME}`});
    if(cmd==='.neko') return sock.sendMessage(from,{image:{url:'https://api.waifu.pics/sfw/neko'}, caption:`Neko 😺 - ${BOT_NAME}`});
    if(cmd==='.anime') return sock.sendMessage(from,{image:{url:'https://api.waifu.pics/sfw/shinobu'}, caption:`Anime pic ✨`});
    if(cmd==='.husbu') return sock.sendMessage(from,{image:{url:'https://api.waifu.pics/sfw/happy'}, caption:`Husbu 😎`});
    if(cmd==='.cosplay') return sock.sendMessage(from,{image:{url:'https://api.waifu.pics/sfw/waifu'}, caption:`Cosplay 💜`});
    if(cmd==='.animequote') return sock.sendMessage(from,{text:`"Jodi har mene nao, tahole sesh. Jotokkhon chesta korba, totokkhon asa ache!" - Naruto 💥`});
  });
}

app.get('/', (req,res)=>{
  res.send(`<html><head><meta name="viewport" content="width=device-width, initial-scale=1"><title>X OGGY BABY</title></head><body style="margin:0;background:#0f0f0f;color:#fff;font-family:sans-serif;text-align:center;padding:20px"><div style="border:2px solid #a855f7;border-radius:20px;padding:20px;max-width:400px;margin:auto;background:#1a1a1a"><h1 style="color:#e879f9">✨ X OGGY BABY ✨</h1><p>👑 OWNER : YASIN</p><p>📞 01871257773</p><p>⚡ Status: <span style="color:#25D366">Online ✅</span></p><input id="num" placeholder="88017XXXXXXXX" style="padding:15px;width:90%;border-radius:10px;background:#111;color:#fff;text-align:center"/><br><br><button onclick="getCode()" style="padding:15px 25px;background:#25D366;border:none;border-radius:10px;color:#fff;font-weight:bold;width:90%">🔗 PAIRING CODE NAO</button><br><br><button onclick="copyCode()" style="padding:12px 20px;background:#a855f7;border:none;border-radius:10px;color:#fff">📋 COPY CODE</button><div style="background:#000;border:2px dashed #e879f9;border-radius:15px;padding:15px;margin-top:20px"><h1 id="code" style="font-size:42px;color:#25D366;margin:5px">---- ----</h1></div><p style="font-size:12px;color:#888">WhatsApp > Linked Devices > Link with Code<br>Powered By X Oggy Baby 🐱 | Owner YASIN 👑</p></div><script>async function getCode(){let n=document.getElementById("num").value;let r=await fetch("/pair?num="+n);let d=await r.json();document.getElementById("code").innerText=d.code||"Error";}function copyCode(){navigator.clipboard.writeText(document.getElementById("code").innerText);alert("Copy Done!")}</script></body></html>`);
});
app.get('/pair', async (req,res)=>{
  let num = req.query.num?.replace(/[^0-9]/g,"");
  try{ let code = await sock.requestPairingCode(num); res.json({code}); }catch(e){ res.json({error:e.message}); }
});
app.listen(process.env.PORT||3000, ()=>console.log("Server On"));
startBot();
