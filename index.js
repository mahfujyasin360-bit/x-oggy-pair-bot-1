const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require("@whiskeysockets/baileys");
const express = require("express");
const fs = require("fs");
const app = express();

let sock, lastCode = "", isLinked = false;

async function startBot() {
  const { state, saveCreds } = await useMultiFileAuthState("session");
  sock = makeWASocket({ auth: state, printQRInTerminal: false, browser: ["Chrome", "Chrome", "1.0"] });
  sock.ev.on("creds.update", saveCreds);

  sock.ev.on("connection.update", (u) => {
    if (u.connection === "open") { isLinked = true; console.log("LINKED HOYE GECHE"); }
    if (u.connection === "close") {
      isLinked = false;
      let code = u.lastDisconnect?.error?.output?.statusCode;
      if (code === 401) { fs.rmSync("session", { recursive: true, force: true }); startBot(); }
      else startBot();
    }
  });
}
startBot();

// Website - ekdom sohoj
app.get("/", (req, res) => {
  res.send(`
  <div style="text-align:center;font-family:sans-serif;margin-top:50px">
    <h2>WhatsApp Bot Link</h2>
    <input id="num" placeholder="88017XXXXXXXX" style="padding:12px;font-size:18px;width:250px"><br><br>
    <button onclick="getCode()" style="padding:12px 25px;font-size:18px;background:#25D366;color:white;border:none;border-radius:8px">CODE NAO</button>
    <h1 id="code" style="font-size:45px;letter-spacing:5px"></h1>
    <p id="msg">Number diye CODE NAO te chap dao</p>
    <script>
      async function getCode(){
        let num = document.getElementById("num").value;
        document.getElementById("msg").innerText = "Code astese...";
        let r = await fetch("/pair?num="+num);
        let d = await r.json();
        document.getElementById("code").innerText = d.code;
        document.getElementById("msg").innerText = "WhatsApp > Linked devices > Link with phone number e bosao";
        // 15 sec por nije nije notun code
        setTimeout(getCode, 15000);
      }
    </script>
  </div>`);
});

app.get("/pair", async (req, res) => {
  try {
    let num = req.query.num.replace(/[^0-9]/g, "");
    if (num.startsWith("0")) num = "880" + num.slice(1);
    if (isLinked) return res.json({ code: "ALREADY LINKED" });
    lastCode = await sock.requestPairingCode(num);
    res.json({ code: lastCode });
  } catch (e) { res.json({ code: "ABAR TRY KORO" }); }
});

app.listen(3000, () => console.log("Server cholse"));
