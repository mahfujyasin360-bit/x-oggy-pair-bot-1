const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys');
const express = require('express');
const pino = require('pino');
const fs = require('fs');

const app = express();
let sock;
let lastCode = "";
let lastNum = "";

async function startBot() {
    const { state, saveCreds } = await useMultiFileAuthState('session');
    sock = makeWASocket({
        logger: pino({ level: 'silent' }),
        auth: state,
        printQRInTerminal: false,
        browser: ["Chrome", "Chrome", "120.0.0"]
    });

    sock.ev.on('creds.update', saveCreds);

    sock.ev.on('connection.update', (update) => {
        const { connection, lastDisconnect } = update;
        if (connection === 'close') {
            console.log('Connection closed, restart...');
            startBot();
        } else if (connection === 'open') {
            console.log('BOT CONNECTED SUCCESS!');
        }
    });
}

// Website
app.get('/', (req, res) => {
    res.send(`
    <html><head><meta name="viewport" content="width=device-width, initial-scale=1">
    <style>
      body{font-family:sans-serif;text-align:center;padding:20px;background:#111;color:#fff}
      input{padding:15px;width:90%;font-size:18px;border-radius:10px;border:none}
      button{padding:15px 25px;font-size:18px;margin:10px;border:none;border-radius:10px;background:#25D366;color:#fff;font-weight:bold}
      #code{font-size:55px;letter-spacing:8px;color:#25D366;background:#222;padding:20px;border-radius:15px}
    </style></head>
    <body>
      <h2>WHATSAPP BOT LINK</h2>
      <input id="num" placeholder="88017XXXXXXXX" />
      <br><button onclick="getCode()">CODE NAO</button>
      <button onclick="copyCode()" style="background:#fff;color:#000">COPY</button>
      <h1 id="code">---- ----</h1>
      <p id="msg">Number diye CODE NAO te chap dao</p>
      <script>
        async function getCode(){
          let num = document.getElementById("num").value;
          if(!num){ alert("Number dao!"); return; }
          document.getElementById("msg").innerText = "Code astese... ektu wait koro";
          let r = await fetch("/pair?num="+num);
          let d = await r.json();
          if(d.code){
            document.getElementById("code").innerText = d.code;
            document.getElementById("msg").innerText = "Code COPY kore WhatsApp e bosao. Code bodlabe na.";
          } else {
            document.getElementById("msg").innerText = "Error: " + (d.error || "abar try koro");
          }
        }
        function copyCode(){
          let c = document.getElementById("code").innerText;
          navigator.clipboard.writeText(c);
          alert("Copy hoye geche: " + c);
        }
      </script>
    </body></html>
    `);
});

app.get('/pair', async (req, res) => {
    let num = req.query.num?.replace(/[^0-9]/g, "");
    if (!num) return res.json({ error: "Number dao" });
    try {
        if (!sock) return res.json({ error: "Bot ready hoy nai, 1 min por try koro" });
        let code = await sock.requestPairingCode(num);
        lastCode = code;
        res.json({ code: code });
    } catch (e) {
        console.log("Pair Error:", e.message);
        res.json({ error: e.message });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("Server cholse port " + PORT));
startBot();
