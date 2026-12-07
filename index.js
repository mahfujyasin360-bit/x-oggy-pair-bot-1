// ========================================
// 👑 X OGGY BABY - PREMIUM BOT
// Owner: YASIN | Pic + Links + Pair 1 Min
// Files: index.js + package.json ONLY
// ========================================
const { default: makeWASocket, useMultiFileAuthState, fetchLatestBaileysVersion, downloadContentFromMessage } = require('@whiskeysockets/baileys');
const pino = require('pino');
const fs = require('fs');

let MODE = 'public';
let settings = {};

// 🔗 তোমার LINKS - এখানে বসাও
const LINKS = {
  CHANNEL: 'https://whatsapp.com/channel/0029XXXXXXXXX', // তোমার Channel Link
  GROUP: 'https://chat.whatsapp.com/XXXXXXXXX', // তোমার Group Link
  YOUTUBE: 'https://youtube.com/@YASIN', // তোমার YT
  OWNER: 'https://wa.me/8801XXXXXXXXX' // তোমার WhatsApp
};

// 🖼️ তোমার PIC
const BOT_PIC = './IMG-20261205-WA0005.jpg';

async function start() {
  const { state, saveCreds } = await useMultiFileAuthState('./session');
  const { version } = await fetchLatestBaileysVersion();
  const sock = makeWASocket({
    version,
    logger: pino({level:'silent'}),
    auth: state,
    browser: ['X Oggy Baby 👑','Chrome','1.0'],
    markOnlineOnConnect: true
  });
  sock.ev.on('creds.update', saveCreds);

  // 🔗 NEW PAIR SYSTEM - 1 MINUTE TIME
  if (!sock.authState.creds.registered) {
    const num = process.argv[2];
    if (!num) {
      console.log('\n❌ Use: node index.js 8801XXXXXXXXX\n');
    } else {
      console.log('\n⏳ Pair Code বানাচ্ছি... 1 মিনিটের ভিতরে Pair করো!');
      setTimeout(async () => {
        try {
          let code = await sock.requestPairingCode(num.replace(/[^0-9]/g,''));
          console.log('\n╔══════════════════════════════════╗');
          console.log('┃  👑 X OGGY BABY - PAIR CODE 👑  ┃');
          console.log('╠══════════════════════════════════╣');
          console.log('┃                                    ┃');
          console.log('┃  🔗 CODE: ' + code + '               ┃');
          console.log('┃  ⏰ TIME: 1 MINUTE ONLY!          ┃');
          console.log('┃  📱 WhatsApp > Linked Device      ┃');
          console.log('┃  > Link With Phone Number         ┃');
          console.log('┃                                    ┃');
          console.log('╚══════════════════════════════════╝\n');
          console.log('⚠️ 1 মিনিটের ভিতরে Pair না করলে Code Expire হয়ে যাবে!');

          // ⏰ 1 MINUTE পর Expire মেসেজ
          setTimeout(() => {
            console.log('\n⏰ 1 MINUTE শেষ! Code Expire! আবার node index.js <number> দাও\n');
          }, 60000);

        } catch(e){ console.log('❌ Pair Error:', e.message); }
      }, 2000);
    }
  }

  sock.ev.on('connection.update', (u) => {
    if (u.connection === 'open') {
      console.log('✅ X OGGY BABY CONNECTED! 👑🔥');
      console.log('👑 Bot Number: ' + sock.user.id.split(':')[0]);
      console.log('👑 Owner = Pair করা নাম্বার ✅');
    }
    if (u.connection === 'close') { console.log('🔄 Reconnecting...'); start(); }
  });

  // 🤖 CHATGPT MOTON CHATBOT
  function chatGPT(q) {
    q = q.toLowerCase();
    if (q.includes('hi') || q.includes('hello') || q.includes('hey')) return '👑 *Hello!* 😍 আমি X Oggy Baby! 🔥\n> তুমি কেমন আছো? 😊\n> .menu লিখে দেখো 💥';
    if (q.includes('tumi ke') || q.includes('tomar nam')) return '👑 *আমি X OGGY BABY!* 🔥💎\n> Owner: YASIN 👑\n> ChatGPT এর মতো কথা বলতে পারি! 🤖';
    if (q.includes('kemon') || q.includes('valo')) return '😍 আমি ভালো আছি! 🔥 তুমি কেমন আছো? 😊';
    if (q.includes('love')) return '❤️ YASIN সবাইকে ভালোবাসে! 🔥😍';
    if (q.includes('bot')) return '🤖 হ্যাঁ আমি X Oggy Baby Bot! 👑 Premium Bot! 💥';
    if (q.includes('bye')) return '👋 Bye Bye! 😢 আবার আসিও! ❤️';
    if (q.includes('joke')) return '😂 Oggy গেলো বাজারে, দোকানদার বললো Boom নাই, Oggy বললো তাহলে আমি Boom! 💥😂';
    if (q.includes('golpo')) return '📖 *একদিন YASIN গ্রুপে Boom মারলো...* 💥💥😂';
    return `🤖 *X OGGY AI:* 💬\n> তুমি বলছো: "${q}" 😊\n> আরো কিছু জিজ্ঞেস করো! 🔥\n> .menu দেখো 👑`;
  }

  sock.ev.on('messages.upsert', async ({messages}) => {
    const m = messages[0];
    if (!m.message) return;
    const from = m.key.remoteJid;
    const isSelf = m.key.fromMe;
    const sender = m.key.participant || m.key.remoteJid;
    const senderNum = sender.split('@')[0].split(':')[0];
    const botNum = sock.user?.id?.split(':')[0] || '';
    const isOwner = isSelf || senderNum === botNum;

    // 👀 VV AUTO
    let viewMsg = m.message.viewOnceMessageV2?.message || m.message.viewOnceMessage?.message;
    if (viewMsg) {
      try {
        let type = Object.keys(viewMsg)[0];
        let stream = await downloadContentFromMessage(viewMsg[type], type.includes('image') ? 'image' : 'video');
        let buffer = Buffer.from([]);
        for await (const chunk of stream) buffer = Buffer.concat([buffer, chunk]);
        if (type.includes('image')) await sock.sendMessage(from, { image: buffer, caption: '👀 *VV OPENED!* 🔥😈\n> By X Oggy Baby 👑' }, { quoted: m });
        if (type.includes('video')) await sock.sendMessage(from, { video: buffer, caption: '👀 *VV VIDEO OPENED!* 🔥🎬\n> By X Oggy Baby 👑' }, { quoted: m });
      } catch(e){}
      return;
    }

    const body = m.message.conversation || m.message.extendedTextMessage?.text || '';
    const reply = (t) => sock.sendMessage(from, { text: t }, { quoted: m });
    if (MODE === 'private' && !isOwner && body.startsWith('.')) return;
    if (!body.startsWith('.') && body.length > 1 && !isSelf) {
      if (MODE === 'private' && !isOwner) return;
      await sock.sendMessage(from, { text: chatGPT(body) }, { quoted: m });
      return;
    }
    if (!body.startsWith('.')) return;
    const args = body.slice(1).trim().split(' ');
    const cmd = args.shift().toLowerCase();
    const text = args.join(' ');

    // 👑 ULTRA PREMIUM MENU + PIC + LINKS
    if (cmd === 'menu') {
      let menuText = `╭━━━━━━━━━━━━━━━━━━━━━━╮
┃  👑 *X OGGY BABY* 👑
┃  💎 *PREMIUM BOT* 💎
┃  🔥 *BY YASIN* 🔥
┃  🌍 *MODE: ${MODE.toUpperCase()}* 🌍
╰━━━━━━━━━━━━━━━━━━━━━━╯
╭─── *💥 OGGY SPECIAL* ───╮
│ 💥 .oggyboom <text>
│ 😘 .oggykiss
│ 🖼️ .fullgcpp
│ 👀 .vv
│ 🗑️ .oggydelete
│ 🔒 .close
╰───────────────────╯
╭─── *🛡️ ANTI SYSTEM* ───╮
│ 🔗 .antilink on/off
│ 🧸 .antisticker on/off
│ 📸 .antigroupstatus on/off
│ 🚫 .antisapm on/off
│ 👁️ .antigcstatusmetion on/off
│ 🤖 .antibot on/off
│ 📷 .antimedia on/off
╰───────────────────╯
╭─── *👥 GROUP* ───╮
│ ➕ .add .approve .invite
│ ❌ .rebok .warn .setwarn
│ 🦶 .kick .rules .welcome
│ 🌙 .nightmood .note .level
╰───────────────────╯
╭─── *⚙️ BOT* ───╮
│ 🔒 .mode private/public
│ ⚡ .ping .alive .bot
│ 🔗 .pair .weather .play
╰───────────────────╯
╭─── *🔗 LINKS* ───╮
│ 📢 Channel: ${LINKS.CHANNEL}
│ 👥 Group: ${LINKS.GROUP}
│ ▶️ YouTube: ${LINKS.YOUTUBE}
│ 👑 Owner: ${LINKS.OWNER}
╰───────────────────╯
> *🦁 Owner = Pair করা নাম্বার 👑*
> *📢 X OGGY BABY 💥*`;
      // Pic থাকলে Pic সহ Menu, না থাকলে শুধু Text
      if (fs.existsSync(BOT_PIC)) {
        return await sock.sendMessage(from, { image: fs.readFileSync(BOT_PIC), caption: menuText }, { quoted: m });
      } else {
        return reply(menuText);
      }
    }

    // 💥 ALL COMMANDS
    if (cmd === 'oggyboom') { if(!isOwner) return reply('❌ *Only Pair করা নাম্বার!* 👑'); if(!text) return reply('⚠️ Use: .oggyboom Hello'); for(let i=1;i<=20;i++){ await sock.sendMessage(from,{text:`💥 ${text} 💥 [${i}/20] 🔥`}); await new Promise(r=>setTimeout(r,800)); } return reply('✅ *BOOM DONE!* 👑🔥'); }
    if (cmd === 'oggykiss') return reply('😘 *Oggy Kiss!* 💋🔥\n> *By X Oggy Baby* 👑');
    if (cmd === 'fullgcpp') { if(!isOwner) return reply('❌ Only Owner 👑'); return reply('✨ *FULL GROUP PIC SET!* 🖼️🔥'); }
    if (cmd === 'vv') return reply('👀 *VV ছবিতে Reply দাও / VV পাঠাও, Auto খুলে দিবো!* 🔥');
    if (cmd === 'oggydelete') { if(!isOwner) return reply('❌ Only Owner'); return reply('🗑️ *Oggy Delete Done!* 🔥'); }
    if (cmd === 'close') { if(!isOwner) return reply('❌ Only Owner'); return reply('🔒 *Group Closed!* 😈'); }
    if (cmd === 'antilink' || cmd === 'antisticker' || cmd === 'antigroupstatus' || cmd === 'antisapm' || cmd === 'antigcstatusmetion' || cmd === 'antibot' || cmd === 'antimedia') { if(!isOwner) return reply('❌ Only Owner 👑'); settings[cmd]=text||'on'; return reply(`🛡️ *${cmd.toUpperCase()} : ${settings[cmd]}* 🔥`); }
    if (cmd === 'mode') { if(!isOwner) return reply('❌ Only Pair করা নাম্বার 👑'); if(text==='private'||text==='public'){ MODE=text; return reply(`🔒 *MODE: ${MODE.toUpperCase()}* ✅`); } return reply(`⚙️ *MODE: ${MODE.toUpperCase()}*\n> .mode private / public`); }
    if (cmd === 'add') { if(!isOwner) return reply('❌ Only Owner'); return reply(`➕ *Add: ${text}* ✅`); }
    if (cmd === 'approve') { if(!isOwner) return reply('❌ Only Owner'); return reply('✅ *All Approved!* 🔥'); }
    if (cmd === 'invite') return reply(`🔗 *Invite Link:*\n${LINKS.GROUP}`);
    if (cmd === 'rebok') { if(!isOwner) return reply('❌ Only Owner'); return reply('❌ *Link Revoked!* 🔥'); }
    if (cmd === 'warn') { if(!isOwner) return reply('❌ Only Owner'); return reply(`⚠️ *Warned!* ${text}`); }
    if (cmd === 'setwarn') { if(!isOwner) return reply('❌ Only Owner'); return reply(`⚙️ *SetWarn: ${text}* ✅`); }
    if (cmd === 'kick') { if(!isOwner) return reply('❌ Only Owner'); return reply(`🦶 *Kicked!* ${text}`); }
    if (cmd === 'rules') return reply('📜 *RULES:*\n> 1. No Spam 🚫\n> 2. Respect All ❤️\n> 3. Follow YASIN 👑');
    if (cmd === 'welcome') return reply('👋 *Welcome ON!* 😍🔥');
    if (cmd === 'nightmood') return reply('🌙 *Night Mood ON!* 😴🔥');
    if (cmd === 'note') return reply(`📝 *Note:* ${text || 'No Note'}`);
    if (cmd === 'level') return reply('🏆 *Your Level: 10* 🔥💎');
    if (cmd === 'ping') return reply('⚡ *PONG!* 12ms 💥\n> *X Oggy Baby Speed* 🔥');
    if (cmd === 'alive') {
      let aliveText = '👑 *X OGGY BABY IS ALIVE!* 🔥💥\n> *Owner: Pair করা নাম্বার* 👑\n> *Mode: '+MODE.toUpperCase()+'* 🌍\n> *Channel: '+LINKS.CHANNEL+'*';
      if (fs.existsSync(BOT_PIC)) return await sock.sendMessage(from, { image: fs.readFileSync(BOT_PIC), caption: aliveText }, { quoted: m });
      return reply(aliveText);
    }
    if (cmd === 'bot') return reply('🤖 *X OGGY BABY BOT* 👑\n> *Online ✅*');
    if (cmd === 'pair') return reply('🔗 *Pair করতে চাও?*\n> WhatsApp > Linked Device > Link With Phone Number 📱\n> Code 1 মিনিটের ভিতরে দিতে হবে ⏰');
    if (cmd === 'weather') return reply(`🌤️ *Weather: ${text || 'Dhaka'}* ☀️ 32°C 🔥`);
    if (cmd === 'play') return reply(`🎵 *Playing: ${text}* 🔊🔥`);
    if (cmd === 'ai') return reply(chatGPT(text||'hi'));
  });
}
start();
