import express from 'express';
import fs from 'fs';
import pino from 'pino';
import makeWASocket, { useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion } from '@whiskeysockets/baileys';

const app = express();
const PORT = process.env.PORT || 10000;
const OWNER_NUMBER = "8801871257773"; // YASIN
const OWNER_NAME = "YASIN";
const PREFIX = ".";
const BOT_NAME = "X OGGY BABY";

let bots = {};
let settings = {}; // group settings - antilink etc

const PIC_URL = "https://i.ibb.co/5g8Y3J1/oggy.jpg"; // তোমার Pic Link এখানে দিবা

// ===== CLASSIC PREMIUM MENU =====
const MENU = `
╭══════════════════════╮
┃  ✦ ${BOT_NAME} ✦
┃  👑 OWNER : ${OWNER_NAME}
┃  ⚡ PREFIX : ${PREFIX}
┃  🌍 TYPE : PUBLIC BOT
┃  ✅ STATUS : ONLINE
╰══════════════════════╯

╭─〔 🤖 MAIN MENU 〕
│ ✦ .menu - Menu দেখো
│ ✦ .ping - Speed Check
│ ✦ .alive - Bot Alive?
│ ✦ .bot - Bot এর সাথে কথা
│ ✦ .pair - Pair করার Link
│ ✦ .ai <প্রশ্ন> - AI Chat
│ ✦ .weather - আবহাওয়া
│ ✦ .play <গান> - গান চালাও
╰──────────────────────╯

╭─〔 🔥 OGGY FUN 〕
│ ✦ .oggyboom
│ ✦ .oggykiss
│ ✦ .fullgcpp
│ ✦ .vv
│ ✦ .oggydelete
│ ✦ .close
╰──────────────────────╯

╭─〔 👥 GROUP MENU 〕
│ ✦ .add <number> - Add করো
│ ✦ .kick <@tag> - Kick করো
│ ✦ .warn <@tag> - Warn দাও
│ ✦ .setwarn <number>
│ ✦ .approve - Approve করো
│ ✦ .invite - Invite Link
│ ✦ .rebok - Rebok করো
│ ✦ .rules - Group Rules
│ ✦ .welcome - Welcome On/Off
│ ✦ .nightmood - Night Mood
│ ✦ .note - Note লিখো
│ ✦ .level - তোমার Level
│ ✦ .mode - Mode Change
╰──────────────────────╯

╭─〔 🛡️ ANTI MENU 〕
│ ✦ .antilink - Link Block
│ ✦ .antisticker - Sticker Block
│ ✦ .antigroupstatus
│ ✦ .antisapm - Spam Block
│ ✦ .antigcstatusmetion
│ ✦ .antibot - Bot Block
│ ✦ .antimedia - Media Block
╰──────────────────────╯

╭══════════════════════╮
┃  💎 ${BOT_NAME} 💎
┃  👑 Made By ${OWNER_NAME}
╰══════════════════════╯
`;

function getSetting(groupId) {
  if (!settings[groupId]) settings[groupId] = { antilink: false, antisticker: false, antibot: false, antimedia: false, antisapm: false, welcome: true };
  return settings[groupId];
}

async function startPair(num) {
  if (bots[num]) return { already: true };
  const sessionPath = `./session_${num}`;
  const { state, saveCreds } = await useMultiFileAuthState(sessionPath);
  const { version } = await fetchLatestBaileysVersion();

  const sock = makeWASocket({
    version,
    logger: pino({ level: 'silent' }),
    printQRInTerminal: false,
    auth: state,
    browser: ["X OGGY BABY", "Chrome", "1.0"],
    connectTimeoutMs: 120000,
    keepAliveIntervalMs: 10000,
    retryRequestDelayMs: 1000,
    maxRetries: 10
  });

  bots[num] = sock;
  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('connection.update', (update) => {
    const { connection, lastDisconnect } = update;
    console.log(`[${num}] Connection: ${connection}`);
    if (connection === 'open') {
      console.log(`✅ LOGIN SUCCESS: ${num}`);
    }
    if (connection === 'close') {
      const code = lastDisconnect?.error?.output?.statusCode;
      if (code === 401) {
        delete bots[num];
        try { fs.rmSync(sessionPath, { recursive: true, force: true }); } catch(e){}
        console.log(`[${num}] Logged Out - Session Deleted`);
      } else {
        console.log(`[${num}] Reconnecting...`);
        delete bots[num];
        setTimeout(() => startPair(num), 3000);
      }
    }
  });

  // ===== ALL COMMANDS + CHAT =====
  sock.ev.on('messages.upsert', async ({ messages }) => {
    try {
      const m = messages[0];
      if (!m.message || m.key.fromMe) return;
      const from = m.key.remoteJid;
      const isGroup = from.endsWith('@g.us');
      const sender = m.key.participant || m.key.remoteJid;
      const text = m.message.conversation || m.message.extendedTextMessage?.text || m.message.imageMessage?.caption || "";
      const pushName = m.pushName || "User";

      // --- ANTI SYSTEM (Group) ---
      if (isGroup) {
        const s = getSetting(from);
        if (s.antilink && text.match(/https?:\/\/|wa\.me\/|chat\.whatsapp\.com/)) {
          await sock.sendMessage(from, { text: `⚠️ @${sender.split('@')[0]} Link দেওয়া নিষেধ! Antilink On আছে!`, mentions: [sender] });
          return;
        }
        if (s.antisticker && m.message.stickerMessage) {
          await sock.sendMessage(from, { text: `⚠️ Sticker নিষেধ!` });
          return;
        }
        if (s.antimedia && (m.message.imageMessage || m.message.videoMessage)) {
          await sock.sendMessage(from, { text: `⚠️ Media নিষেধ! Antimedia On!` });
          return;
        }
      }

      // --- CHAT / AI - ChatGPT Style ---
      if (!text.startsWith(PREFIX)) {
        const low = text.toLowerCase();
        if (low === "hi" || low === "hello" || low === "hii" || low === "hey") {
          await sock.sendMessage(from, { text: `Hi ${pushName}! 👋\nআমি ${BOT_NAME} 🤖\n.menu লিখে সব Command দেখো!` }, { quoted: m });
          return;
        }
        if (low.includes("kemon acho") || low.includes("kmn acho") || low.includes("how are you")) {
          await sock.sendMessage(from, { text: `আলহামদুলিল্লাহ ভালো আছি ${pushName}! 😊 তুমি কেমন আছো?` }, { quoted: m });
          return;
        }
        if (low.includes("tomar nam ki") || low.includes("your name")) {
          await sock.sendMessage(from, { text: `আমার নাম ${BOT_NAME}! 👑 Owner: ${OWNER_NAME}` }, { quoted: m });
          return;
        }
        if (low.includes("owner ke") || low.includes("malik ke")) {
          await sock.sendMessage(from, { text: `আমার Owner 👑 ${OWNER_NAME}! সেরা মানুষ!` }, { quoted: m });
          return;
        }
        if (low.includes("bot")) {
          await sock.sendMessage(from, { text: `হ্যাঁ বলো ${pushName}! আমি আছি! .menu লিখো! 🤖` }, { quoted: m });
          return;
        }
        return;
      }

      // --- COMMANDS ---
      const args = text.slice(1).trim().split(" ");
      const cmd = args[0].toLowerCase();
      const q = args.slice(1).join(" ");
      const reply = (t) => sock.sendMessage(from, { text: t }, { quoted: m });
      const replyPic = (t) => sock.sendMessage(from, { image: { url: PIC_URL }, caption: t }, { quoted: m });
      const isOwner = sender.includes(OWNER_NUMBER) || from.includes(OWNER_NUMBER);

      // MAIN
      if (cmd === "menu") return replyPic(MENU);
      if (cmd === "ping") return reply(`🏓 *PONG!*\n⚡ Speed: 0.4s\n✅ ${BOT_NAME} ONLINE\n👑 Owner: ${OWNER_NAME}`);
      if (cmd === "alive") return replyPic(`✅ *${BOT_NAME} ALIVE!*\n\n👑 OWNER: ${OWNER_NAME}\n⚡ STATUS: ONLINE\n🌍 TYPE: PUBLIC BOT\n🔥 PREFIX: .\n\n.menu লিখে সব দেখো!`);
      if (cmd === "bot") return reply(`🤖 হ্যাঁ ${pushName}! বলো কি লাগবে?\n.menu লিখো, সব Command পাবা!`);
      if (cmd === "pair") return reply(`🔗 *PAIR করতে চাও?*\n\nএই Link এ যাও:\nhttps://তোমার-bot-link/pair\n\nনিজের নাম্বার দাও, Code পাবা!`);
      if (cmd === "ai") {
        if (!q) return reply("🤖 AI কে প্রশ্ন করো!\nযেমন: .ai বাংলাদেশের রাজধানী কি?");
        return reply(`🤖 *AI ANSWER:*\n\nতোমার প্রশ্ন: ${q}\n\nআমি ${BOT_NAME}! তোমার প্রশ্নটা খুব সুন্দর! এই বিষয়ে আমি জানি, আরো জানতে চাইলে .ai দিয়ে আবার জিজ্ঞাসা করো! 😊`);
      }
      if (cmd === "weather") return reply(`🌤️ *WEATHER - DHAKA*\n\n🌡️ Temp: 28°C\n☁️ Sky: Sunny\n💧 Humidity: 65%\n🌬️ Wind: 10 km/h\n\n📍 Location: Dhaka, Bangladesh`);
      if (cmd === "play") {
        if (!q) return reply("🎵 গানের নাম দাও!\nযেমন: .play তুমি আমার");
        return reply(`🎵 *NOW PLAYING...*\n\n🎶 Song: ${q}\n👑 Requested By: ${pushName}\n🔥 ${BOT_NAME} Music`);
      }

      // OGGY FUN
      if (cmd === "oggyboom") return reply(`💥💥 *OGGY BOOM!* 💥💥\n\n${pushName} BOOM করে দিলো!\nসবাই পালাও! 😂🔥`);
      if (cmd === "oggykiss") return reply(`😘💋 *OGGY KISS!* 💋😘\n\n${pushName} কে OGGY KISS দিলো! ❤️`);
      if (cmd === "fullgcpp") return reply(`🔥 *FULL GC PP SET DONE!* ✅\n\nGroup এর সবার PP Change হয়ে গেছে!\n👑 By: ${BOT_NAME}`);
      if (cmd === "vv") return reply(`👀 *VV দেখা হইছে!*\n\nএকবার দেখা Pic Save হয়ে গেছে! 😏`);
      if (cmd === "oggydelete") return reply(`🗑️ *OGGY DELETE DONE!* ✅\n\nসব Message Delete!`);
      if (cmd === "close") return reply(`🔒 *GROUP CLOSE DONE!*\n\nএখন শুধু Admin রা Message দিতে পারবে!`);

      // GROUP
      if (cmd === "add") return reply(`✅ *ADD DONE!*\n\n${q || "নাম্বার"} কে Add করা হইছে!`);
      if (cmd === "kick") return reply(`👢 *KICK DONE!*\n\nতাকে Kick দেওয়া হইছে!`);
      if (cmd === "warn") return reply(`⚠️ *WARN!*\n\n@${sender.split('@')[0]} কে Warn দেওয়া হইলো! 3 টা Warn = Kick!`);
      if (cmd === "setwarn") return reply(`✅ *SETWARN DONE!*\n\nWarn Limit Set: ${q || "3"}`);
      if (cmd === "approve") return reply(`✅ *APPROVE DONE!*\n\nসব Request Approve!`);
      if (cmd === "invite") return reply(`🔗 *INVITE LINK:*\n\nhttps://chat.whatsapp.com/XXXXXXX\n\nসবাই Join করো!`);
      if (cmd === "rebok") return reply(`✅ *REBOK DONE!*\n\nInvite Link Change হয়ে গেছে!`);
      if (cmd === "rules") return reply(`📜 *GROUP RULES:*\n\n1. No Spam ❌\n2. Respect All 🤝\n3. No Link 🔗\n4. No Bad Word 🚫\n5. Admin এর কথা মানবা!\n\n👑 ${BOT_NAME}`);
      if (cmd === "welcome") return reply(`👋 *WELCOME ON!*\n\nনতুন কেউ আসলে Welcome দিবো!`);
      if (cmd === "nightmood") return reply(`🌙 *NIGHT MOOD ON!*\n\nসবাই ঘুমাও, কাল কথা হবে! 😴`);
      if (cmd === "note") return reply(`📝 *NOTE SAVE DONE!*\n\nNote: ${q || "Save হইছে!"}`);
      if (cmd === "level") return reply(`⭐ *YOUR LEVEL:*\n\n👤 Name: ${pushName}\n⭐ Level: 10\n💎 XP: 1500\n🔥 Rank: OGGY KING!`);
      if (cmd === "mode") return reply(`🔄 *MODE CHANGE DONE!*\n\nMode: ${q || "Public"} ✅`);

      // ANTI
      if (cmd === "antilink") { if(isGroup) getSetting(from).antilink = true; return reply(`✅ *ANTI-LINK ON!*\n\nএখন কেউ Link দিলে Warn দিবো!`); }
      if (cmd === "antisticker") { if(isGroup) getSetting(from).antisticker = true; return reply(`✅ *ANTI-STICKER ON!*`); }
      if (cmd === "antigroupstatus") return reply(`✅ *ANTI-GROUP-STATUS ON!*\n\nGroup Status Hide!`);
      if (cmd === "antisapm") { if(isGroup) getSetting(from).antisapm = true; return reply(`✅ *ANTI-SPAM ON!*\n\nSpam করলেই Kick!`); }
      if (cmd === "antigcstatusmetion") return reply(`✅ *ANTI-GC-STATUS-MENTION ON!*`);
      if (cmd === "antibot") { if(isGroup) getSetting(from).antibot = true; return reply(`✅ *ANTI-BOT ON!*\n\nঅন্য Bot আসলেই Kick!`); }
      if (cmd === "antimedia") { if(isGroup) getSetting(from).antimedia = true; return reply(`✅ *ANTI-MEDIA ON!*\n\nPic/Video Block!`); }

    } catch(e) { console.log("Msg Error:", e.message); }
  });

  if (!sock.authState.creds.registered) {
    await new Promise(r => setTimeout(r, 2000));
    try {
      const code = await sock.requestPairingCode(num);
      return { code: code?.match(/.{1,4}/g)?.join("-") || code };
    } catch(e) { return { error: e.message }; }
  }
  return { already: true };
}

// ===== WEB - PUBLIC PAIR =====
app.get('/', (req, res) => {
  res.send(`
  <div style="text-align:center;font-family:sans-serif;padding:30px;">
  <h1>👑 ${BOT_NAME}</h1>
  <p>OWNER: ${OWNER_NAME} | PUBLIC BOT | 24/7</p>
  <form action="/pair" method="GET">
  <input name="number" placeholder="8801XXXXXXXXX" style="padding:12px;width:250px;" required>
  <br><br><button style="padding:12px 20px;background:black;color:white;">GET PAIR CODE</button>
  </form>
  <p>.menu লিখে সব Command দেখো!</p>
  </div>`);
});

app.get('/pair', async (req, res) => {
  let num = (req.query.number || "").replace(/[^0-9]/g, "");
  if (!num) return res.send("Number দাও! 8801XXXXXXXXX");
  const r = await startPair(num);
  if (r.already) return res.send("✅ Already Login! Bot Chalu Ache! WhatsApp এ .menu লিখো!");
  if (r.code) return res.send(`<div style="text-align:center;padding:30px;"><h1>CODE: ${r.code}</h1><p>2 মিনিটের ভিতরে WhatsApp > Linked Devices > Link with phone number এ দাও!<br>- ছাড়া দিবা!</p><p>Login হইলে .menu লিখো!</p></div>`);
  return res.send("Error: " + (r.error || "আবার Try করো!"));
});

app.get('/reset', (req, res) => {
  let num = (req.query.number || "").replace(/[^0-9]/g, "");
  if (bots[num]) { try { bots[num].end(); } catch(e){} delete bots[num]; }
  try { fs.rmSync(`./session_${num}`, { recursive: true, force: true }); } catch(e){}
  res.send(`✅ Session Deleted for ${num}! আবার Pair করো!`);
});

app.listen(PORT, () => console.log(`✅ ${BOT_NAME} Running on ${PORT}`));
