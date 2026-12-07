const express = require('express');
const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys');
const pino = require('pino');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

app.get('/', (req, res) => {
  res.send(`
    <h2 style="text-align:center;font-family:sans-serif">X-OGGY PAIR BOT</h2>
    <p style="text-align:center">Number dao, Pair Code niao</p>
    <form style="text-align:center" action="/pair">
      <input name="number" placeholder="8801712345678" style="padding:10px;width:220px" required>
      <br><br>
      <button style="padding:10px 20px;background:black;color:white;border:none">GET CODE</button>
    </form>
  `);
});

app.get('/pair', async (req, res) => {
  let num = req.query.number?.replace(/[^0-9]/g, '');
  if (!num) return res.send('Number dao!');
  
  try {
    const { state, saveCreds } = await useMultiFileAuthState('./session-' + Date.now());
    const sock = makeWASocket({
      logger: pino({ level: 'silent' }),
      auth: state,
      printQRInTerminal: false,
      browser: ['X-OGGY', 'Chrome', '1.0']
    });

    sock.ev.on('creds.update', saveCreds);

    if (!sock.authState.creds.registered) {
      await new Promise(r => setTimeout(r, 2000));
      let code = await sock.requestPairingCode(num);
      code = code?.match(/.{1,4}/g)?.join('-') || code;
      return res.send(`<h1 style="text-align:center;font-size:40px">${code}</h1><p style="text-align:center">WhatsApp > Linked Devices > Link with phone number > Ei code dao</p>`);
    } else {
      return res.send('Already Paired!');
    }
  } catch (e) {
    return res.send('Error: ' + e.message + ' - Abar try koro');
  }
});

app.listen(PORT, () => console.log('Running on ' + PORT));
