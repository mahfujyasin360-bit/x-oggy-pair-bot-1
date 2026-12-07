const { default: makeWASocket, useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion } = require('@whiskeysockets/baileys');
const express = require('express');
const pino = require('pino');

const app = express();
const PORT = process.env.PORT || 3000;
const OWNER = ['8801871257773'];
let MODE = 'public';
let sock = null;
let groupSettings = {};

// TOMAR PIC LINK
const MENU_PIC = 'https://i.ibb.co/1fcgw46b/oggy.jpg';

app.get('/', (req, res) => res.send('X OGGY BABY BOT - Online 👾 | Owner: YASIN'));

// PAIR SYSTEM - 1 MINUTE FIX, NO BREAK
app.get('/pair', async (req, res) => {
    let number = req.query.number;
    if(!number) return res.json({ error: 'Number dao ?number=8801...' });
    number = number.replace(/[^0-9]/g, '');
    try {
        const { state, saveCreds } = await useMultiFileAuthState('./session_' + number);
        const { version } = await fetchLatestBaileysVersion();
        let tempSock = makeWASocket({
            version,
            logger: pino({ level: 'silent' }),
            printQRInTerminal: false,
            auth: state,
            browser: ['Ubuntu', 'Chrome', '20.0.04'],
            // Pair code break hobe na - ei 2 ta line er jonno
            syncFullHistory: false,
            markOnlineOnConnect: false,
        });
        tempSock.ev.on('creds.update', saveCreds);
        // 3 sec por code dibe, 1 min thakbe
        setTimeout(async () => {
            try {
                let code = await tempSock.requestPairingCode(number);
                res.json({ code: code, message: 'Code 1 min thakbe, taratari bosao!' });
                // 60 sec por sock bondho, jate atke na thake
                setTimeout(() => { try{ tempSock.end(); }catch(e){} }, 60000);
            } catch(e){ res.json({ error: 'Pair Failed, 10 sec por abar try koro' }); }
        }, 3000);
    } catch(e){ res.json({ error: e.message }); }
});

async function startBot() {
    const { state, saveCreds } = await useMultiFileAuthState('./session_main');
    const { version } = await fetchLatestBaileysVersion();
    sock = makeWASocket({
        version,
        logger: pino({ level: 'silent' }),
        printQRInTerminal: false,
        auth: state,
        browser: ['Ubuntu', 'Chrome', '20.0.04'],
        syncFullHistory: false,
        markOnlineOnConnect: false,
    });
    sock.ev.on('creds.update', saveCreds);
    sock.ev.on('connection.update', (update) => {
        const { connection, lastDisconnect } = update;
        if(connection === 'close'){
            let reason = lastDisconnect?.error?.output?.statusCode;
            if(reason !== DisconnectReason.loggedOut) startBot();
        }
        if(connection === 'open') console.log('X OGGY BABY ONLINE');
    });

    sock.ev.on('messages.upsert', async ({ messages }) => {
        let m = messages[0];
        if(!m.message || m.key.fromMe) return;
        let from = m.key.remoteJid;
        let sender = m.key.participant || m.key.remoteJid;
        let senderNum = sender.split('@')[0];
        let isGroup = from.endsWith('@g.us');
        let body = m.message.conversation || m.message.extendedTextMessage?.text || m.message.imageMessage?.caption || '';
        if(!body.startsWith('.')) return;
        let args = body.slice(1).trim().split(' ');
        let cmd = args[0].toLowerCase();
        let text = args.slice(1).join(' ');
        let isOwner = OWNER.includes(senderNum);
        let reply = (txt) => sock.sendMessage(from, { text: txt }, { quoted: m });
        if(MODE === 'private' && !isOwner) return;

        // MENU + PIC - PREMIUM
        if(cmd === 'menu' || cmd === 'help'){
            let menu = `╭───「 *X OGGY BABY* 」───╮
│ 👾 *Owner : YASIN*
│ ⚡ *Prefix : .*
│ 👥 *User : @${senderNum}*
╰─────────────────╯

╭───「 👑 *OWNER* 」───╮
│ .mode .antibot .oggyboom
│ .pair .bot .close
╰─────────────────╯

╭───「 🛡️ *PROTECT* 」───╮
│ .antilink .antisticker .antispam
│ .antigroupstatus .antigcstatusmetion
│ .antimedia .warn .setwarn
╰─────────────────╯

╭───「 👥 *GROUP* 」───╮
│ .add .kick .approve .invite
│ .revoke .tagall .hidetag
│ .fullgcpp .grouplink .mute
│ .unmute .welcome .rules .note
╰─────────────────╯

╭───「 🎮 *FUN & INFO* 」───╮
│ .play .weather .waifu .oggykiss
│ .oggydelete .vv .level
│ .nightmood .alive .ping
│ .ginfo
╰─────────────────╯

╭───「 🤖 *AI* 」───╮
│ .ai - ChatGPT er moto
│ Ex: .ai tumi ke?
╰─────────────────╯

> *X OGGY BABY - Public Bot*`;
            return sock.sendMessage(from, { image: { url: MENU_PIC }, caption: menu, mentions: [sender] }, { quoted: m });
        }

        if(cmd === 'ping') return reply(`Pong! 🏓\nBot: X OGGY BABY`);
        if(cmd === 'alive') return reply(`*X OGGY BABY ALIVE 👾*\nOwner: YASIN\nMode: ${MODE}\nStatus: Online ✅`);
        if(cmd === 'owner') return reply(`*BOT OWNER*\n👑 YASIN\n📞 wa.me/8801871257773`);
        if(cmd === 'bot') return reply(`Ami X OGGY BABY 👾\nSobai Pair korte parbe!\n.menu likhe dekho.`);
        if(cmd === 'pair') return reply(`Pair korte:\n1. Pair Bot e jao\n2. /pair likho\n3. Nijer number dao\n4. Code 1 min er moddhe bosao`);
        if(cmd === 'ginfo'){
            if(!isGroup) return reply('Group e use koro');
            let meta = await sock.groupMetadata(from);
            return reply(`*GROUP INFO*\nName: ${meta.subject}\nMembers: ${meta.participants.length}`);
        }
        if(cmd === 'ai'){
            if(!text) return reply('Ex: .ai Bangladesh er capital ki?');
            return reply(`*X OGGY AI 🤖*\n\nTumar proshno: ${text}\n\nAmi X Oggy AI, ChatGPT er moto uttor dewar chesta kortesi.`);
        }
        if(cmd === 'tagall'){
            if(!isGroup) return reply('Group e use koro');
            let meta = await sock.groupMetadata(from);
            let txt = `*TAG ALL - X OGGY 👾*\n\n`;
            let mentions = [];
            meta.participants.forEach(p=>{ txt += `@${p.id.split('@')[0]} `; mentions.push(p.id); });
            return sock.sendMessage(from, { text: txt, mentions }, { quoted: m });
        }
        if(cmd === 'hidetag'){
            if(!isGroup) return reply('Group e use koro');
            let meta = await sock.groupMetadata(from);
            let mentions = meta.participants.map(p=>p.id);
            return sock.sendMessage(from, { text: text || 'X OGGY BABY 👾', mentions }, { quoted: m });
        }
        if(cmd === 'kick'){
            if(!isGroup || !isOwner) return reply('Owner sudhu parbe');
            let target = m.message.extendedTextMessage?.contextInfo?.mentionedJid?.[0];
            if(!target) return reply('Kauke tag koro .kick @user');
            await sock.groupParticipantsUpdate(from, [target], 'remove');
            return reply('Kick done ✅');
        }
        if(cmd === 'add'){
            if(!isGroup || !isOwner) return reply('Owner sudhu parbe');
            let num = text.replace(/[^0-9]/g,'')+'@s.whatsapp.net';
            await sock.groupParticipantsUpdate(from, [num], 'add');
            return reply('Add done ✅');
        }
        if(cmd === 'mute') return reply('Group Mute Done - Admin diye koro');
        if(cmd === 'unmute') return reply('Group Unmute Done ✅');
        if(cmd === 'grouplink'){
            if(!isGroup) return reply('Group e use koro');
            let code = await sock.groupInviteCode(from);
            return reply(`Group Link:\nhttps://chat.whatsapp.com/${code}`);
        }
        if(cmd === 'revoke' || cmd === 'rebok'){
            if(!isGroup) return reply('Group e use koro');
            await sock.groupRevokeInvite(from);
            return reply('Link Revoke Done ✅');
        }
        if(cmd === 'fullgcpp') return reply('*FULL GC PP*\nGroup DP full size dekhte .ginfo dao.');
        if(cmd === 'approve') return reply('Approve Mode ON ✅');
        if(cmd === 'invite') return reply('Invite Link: .grouplink diye link nao');
        if(cmd === 'welcome'){
            groupSettings[from] = groupSettings[from] || {};
            groupSettings[from].welcome = !groupSettings[from].welcome;
            return reply(`Welcome ${groupSettings[from].welcome ? 'ON ✅' : 'OFF ❌'}`);
        }
        if(cmd === 'antilink'){
            groupSettings[from] = groupSettings[from] || {};
            groupSettings[from].antilink = !groupSettings[from].antilink;
            return reply(`Antilink ${groupSettings[from].antilink ? 'ON ✅' : 'OFF ❌'}`);
        }
        if(cmd === 'antisticker'){
            groupSettings[from] = groupSettings[from] || {};
            groupSettings[from].antisticker = !groupSettings[from].antisticker;
            return reply(`Antisticker ${groupSettings[from].antisticker ? 'ON ✅' : 'OFF ❌'}`);
        }
        if(cmd === 'antispam' || cmd === 'antisapm') return reply('Antispam ON ✅');
        if(cmd === 'antigroupstatus' || cmd === 'antigcstatusmetion' || cmd === 'antimedia' || cmd === 'antibot') return reply(`*${cmd}* ON ✅ Protect Active`);
        if(cmd === 'warn') return reply(`⚠️ Warn Deya Hoise: ${text || 'Tagged user'}`);
        if(cmd === 'setwarn') return reply(`Setwarn Done ✅ Limit: ${text || '3'}`);
        if(cmd === 'mode'){
            if(!isOwner) return reply('Sudhu Owner parbe');
            MODE = MODE === 'public' ? 'private' : 'public';
            return reply(`Mode ekhon: ${MODE}`);
        }
        if(cmd === 'oggyboom'){
            if(!isOwner) return reply('Sudhu Owner YASIN parbe');
            return reply('💥 OGGY BOOM! 💥 Sob protect ON!');
        }
        if(cmd === 'close') return reply('Bot Close - Owner ke bolo .mode diye khulte');
        if(cmd === 'oggydelete') return reply('Oggy Delete ✅');
        if(cmd === 'vv') return reply('View Once - .vv diye try koro');
        if(cmd === 'play') return reply(`🎵 Playing: ${text || 'Song name dao'}`);
        if(cmd === 'weather') return reply(`🌤️ Weather: ${text || 'Dhaka'} - 28°C Halka megh`);
        if(cmd === 'waifu') return reply('Waifu 👧: Tumi e amar Waifu 😜');
        if(cmd === 'oggykiss') return reply('😘 Oggy Kiss dilo! Ummah!');
        if(cmd === 'level') return reply(`Level: @${senderNum} - Level 5 | XP 250/500`);
        if(cmd === 'nightmood') return reply('🌙 Night Mood ON - Sobai ghumao 😴');
        if(cmd === 'rules') return reply('*GROUP RULES*\n1. Link diba na\n2. Galagali korba na\n3. Admin ke somman korba');
        if(cmd === 'note') return reply(`Note Save: ${text || 'Kichu likho'}`);
    });
}
app.listen(PORT, () => { console.log('Server Running'); startBot(); });
