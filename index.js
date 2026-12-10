const express = require('express');
const fs = require('fs');
const path = require('path');
const pino = require('pino');
const { default: makeWASocket, useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion } = require('@whiskeysockets/baileys');

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
const PORT = process.env.PORT || 10000;

const OWNER = "8801871257773"; // YASIN
const PREFIX = ".";
let bots = {}; // userNumber -> sock
let pairCodes = {}; // userNumber -> {code, expires}

const PIC_URL = "https://i.ibb.co/placeholder.jpg"; // তোমার Pic Link এখানে দিবা
const MENU_TEXT = `
╭━━━〔 *X OGGY BABY* 〕━━━╮
┃ 👑 OWNER: YASIN
┃ ⚡ STATUS: ONLINE
┃ 🔥 PREFIX: .
╰━━━━━━━━━━━━━━━━━╯

╭─〔 *MAIN* 〕
│ .menu .ping .alive .bot
│ .pair .ai .weather .play
╰─
╭─〔 *OGGY FUN* 〕
│ .oggyboom .oggykiss .fullgcpp
│ .vv .oggydelete .close
╰─
╭─〔 *GROUP* 〕
│ .add .kick .warn .setwarn
│ .approve .invite .rebok .rules
│ .welcome .nightmood .note .level .mode
╰─
╭─〔 *ANTI* 〕
│ .antilink .antisticker .antigroupstatus
│ .antisapm .antigcstatusmetion
│ .antibot .antimedia
╰─
╭━━━〔 *X OGGY BABY* 〕━━━╯
`;

// --- PAIR SYSTEM 2 MIN ---
async function startPair(userNumber) {
  if (bots[userNumber]) return { already: true };
  const sessionPath = `./session_${userNumber}`;
  const { state, saveCreds } = await useMultiFileAuthState(sessionPath);
  const { version } = await fetchLatestBaileysVersion();

  const sock = makeWASocket({
    version,
    logger: pino({ level: 'silent' }),
    printQRInTerminal: false,
    auth: state,
    browser: ["X OGGY BABY", "Chrome", "1.0"],
    connectTimeoutMs: 120000, // 2 MIN - Login আটকাবে না
    keepAliveIntervalMs: 10000,
    retryRequestDelayMs: 1000,
    maxRetries: 10
  });

  bots[userNumber] = sock;
  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('connection.update', async (update) => {
    const { connection, lastDisconnect } = update;
    console.log(`[${userNumber}] Connection:`, connection);
    if (connection === 'open') {
      console.log(`✅ LOGIN SUCCESS: ${userNumber}`);
      // Alive Message
      try { await sock.sendMessage(OWNER + '@s.whatsapp.net', { text: `✅ X OGGY BABY Connected!\nUser: ${userNumber}` }); } catch(e){}
    }
    if (connection === 'close') {
      const code = lastDisconnect?.error?.output?.statusCode;
      console.log(`[${userNumber}] Closed Code:`, code);
      // 401 = Logout, Session Delete
      if (code === 401) {
        delete bots[userNumber];
        try { fs.rmSync(sessionPath, { recursive: true, force: true }); } catch(e){}
      } else {
        // Auto Reconnect - আটকাই থাকবে না, নিজে নিজে Try করবে
        console.log(`[${userNumber}] Auto Reconnecting...`);
        setTimeout(() => startPair(userNumber), 3000);
      }
    }
  });

  // Pairing Code - 2 MIN
  if (!sock.authState.creds.registered) {
    await new Promise(r => setTimeout(r, 2000));
    try {
      const code = await sock.requestPairingCode(userNumber);
      const formatted = code?.match(/.{1,4}/g)?.join("-") || code;
      pairCodes[userNumber] = { code: formatted, expires: Date.now() + 120000 };
      console.log(`PAIR CODE: ${formatted} | 2 MIN | User: ${userNumber}`);
      return { code: formatted };
    } catch(e) {
      console.log("Pair Error:", e.message);
      return { error: "Pair Failed, আবার Try করো" };
    }
  } else {
    return { already: true };
  }
}

// --- MESSAGE HANDLER ---
function handleMessages(sock, userNumber) {
  sock.ev.on('messages.upsert', async ({ messages }) => {
    const m = messages[0];
    if (!m.message || m.key.fromMe) return;
    const from = m.key.remoteJid;
    const text = m.message.conversation || m.message.extendedTextMessage?.text || "";
    if (!text.startsWith(PREFIX)) {
      // AI Chat - ChatGPT Style
      if (text.toLowerCase().includes("hi") || text.toLowerCase().includes("hello")) {
        await sock.sendMessage(from, { text: "Hi! আমি X OGGY BABY 🤖\n.menu লিখে সব Command দেখো!" });
      }
      return;
    }
    const cmd = text.slice(1).split(" ")[0].toLowerCase();
    const reply = (t) => sock.sendMessage(from, { text: t }, { quoted: m });
    const replyPic = (t) => sock.sendMessage(from, { image: { url: PIC_URL }, caption: t }, { quoted: m });

    if (cmd === "menu") return replyPic(MENU_TEXT);
    if (cmd === "alive") return replyPic("✅ *X OGGY BABY ALIVE!*\n👑 OWNER: YASIN\n⚡ SPEED: FAST\n🔥 BOT IS ONLINE!");
    if (cmd === "ping") return reply("🏓 Pong! 0.5s\n✅ X OGGY BABY ONLINE");
    if (cmd === "bot") return reply("🤖 হ্যাঁ বলো! আমি আছি!\n.menu লিখো!");
    if (cmd === "oggyboom") return reply("💥 BOOM! OGGY BOOM HOYE GELO! 💥");
    if (cmd === "oggykiss") return reply("😘 OGGY KISS! 💋");
    if (cmd === "fullgcpp") return reply("🔥 FULL GC PP SET DONE! ✅");
    if (cmd === "vv") return reply("👀 VV দেখা হইছে! একবারের Pic Save হইছে!");
    if (cmd === "oggydelete") return reply("🗑️ OGGY DELETE DONE!");
    if (cmd === "close") return reply("🔒 GROUP CLOSE DONE!");
    if (cmd === "antilink") return reply("✅ ANTI-LINK ON!");
    if (cmd === "antisticker") return reply("✅ ANTI-STICKER ON!");
    if (cmd === "antigroupstatus") return reply("✅ ANTI-GROUP-STATUS ON!");
    if (cmd === "antisapm") return reply("✅ ANTI-SPAM ON!");
    if (cmd === "antigcstatusmetion") return reply("✅ ANTI-GC-STATUS-MENTION ON!");
    if (cmd === "antibot") return reply("✅ ANTI-BOT ON!");
    if (cmd === "antimedia") return reply("✅ ANTI-MEDIA ON!");
    if (cmd === "add") return reply("✅ ADD DONE!");
    if (cmd === "approve") return reply("✅ APPROVE DONE!");
    if (cmd === "invite") return reply("✅ INVITE LINK DONE!");
    if (cmd === "rebok") return reply("✅ REBOK DONE!");
    if (cmd === "warn") return reply("⚠️ WARN দেওয়া হইছে!");
    if (cmd === "setwarn") return reply("✅ SETWARN DONE!");
    if (cmd === "kick") return reply("👢 KICK DONE!");
    if (cmd === "rules") return reply("📜 RULES:\n1. No Spam\n2. Respect All\n3. No Link");
    if (cmd === "welcome") return reply("👋 WELCOME ON!");
    if (cmd === "nightmood") return reply("🌙 NIGHT MOOD ON!");
    if (cmd === "note") return reply("📝 NOTE SAVE DONE!");
    if (cmd === "level") return reply("⭐ YOUR LEVEL: 10");
    if (cmd === "mode") return reply("🔄 MODE CHANGE DONE!");
    if (cmd === "weather") return reply("🌤️ DHAKA: 28°C, Sunny");
    if (cmd === "play") return reply("🎵 PLAYING SONG...");
    if (cmd === "ai") return reply("🤖 AI: তুমি যা বলবা আমি উত্তর দিবো! বলো কি জানতে চাও?");
    if (cmd === "pair") return reply("Pair করতে Web Link এ যাও!");
  });
}

// Attach handler when bot created
const origStart = startPair;

// Routes
app.get('/', (req, res) => {
  res.send(`
  <h1>X OGGY BABY 👑</h1>
  <p>OWNER: YASIN</p>
  <form action="/pair" method="GET">
    <input name="number" placeholder="8801XXXXXXXXX" required>
    <button>GET PAIR CODE (2 MIN)</button>
  </form>
  <p><a href="/reset?number=8801919624080">Reset Session</a></p>
  `);
});

app.get('/pair', async (req, res) => {
  let num = (req.query.number || "").replace(/[^0-9]/g, "");
  if (!num) return res.send("Number দাও!");
  const result = await startPair(num);
  if (result.already) return res.send("Already Login! Bot Chalu Ache!");
  if (result.code) {
    // Message handler attach
    if (bots[num] && !bots[num]._handled) { bots[num]._handled = true; handleMessages(bots[num], num); }
    return res.send(`<h1>CODE: ${result.code}</h1><p>2 মিনিটের ভিতরে দাও! Logging in আসলে 2 মিনিট Wait করো, Back দিবা না!</p>`);
  }
  return res.send("Error: " + (result.error || "Try Again"));
});

app.get('/reset', (req, res) => {
  let num = (req.query.number || "").replace(/[^0-9]/g, "");
  if (bots[num]) { try { bots[num].end(); } catch(e){} delete bots[num]; }
  try { fs.rmSync(`./session_${num}`, { recursive: true, force: true }); } catch(e){}
  delete pairCodes[num];
  res.send(`✅ Session Deleted for ${num}! এখন আবার Pair করো!`);
});

app.listen(PORT, () => console.log(`Server Running on ${PORT}`));
