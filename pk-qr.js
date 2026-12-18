/* Pacote Enzola — Leitor de QR code: lê pela câmera ou por uma foto/print, entende o tipo (link, Wi-Fi, Pix, contato,
   e-mail, telefone, local, texto) e guarda um histórico no aparelho. Também cria QR codes.
   Usa o BarcodeDetector do navegador quando existe; senão, a biblioteca jsQR. Nada é enviado para servidor. */
(function () {
  const Q = { tab: "ler", stream: null, raf: 0, det: null, busy: false, last: "", res: null, mk: "", mkType: "texto" };
  const HK = () => "pk-qr:" + (user ? user.id : "anon");
  const hist = () => { try { return JSON.parse(localStorage.getItem(HK()) || "[]") } catch (e) { return [] } };
  const addHist = t => { try { const h = hist().filter(x => x.t !== t); h.unshift({ t, at: Date.now() }); localStorage.setItem(HK(), JSON.stringify(h.slice(0, 25))) } catch (e) { } };
  const JSQR = "https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js", QRGEN = "https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js";

  /* ---------- entender o conteúdo ---------- */
  function parse(t) {
    const s = String(t).trim();
    if (/^WIFI:/i.test(s)) { const g = k => { const m = s.match(new RegExp("[;:]" + k + ":((?:\\\\.|[^;])*)", "i")); return m ? m[1].replace(/\\(.)/g, "$1") : "" }; return { k: "wifi", e: "📶", n: "Rede Wi-Fi", ssid: g("S"), pass: g("P"), sec: g("T") || "aberta", hidden: /H:true/i.test(s) } }
    if (/^000201/.test(s) && /br\.gov\.bcb\.pix/i.test(s)) { const tlv = {}; for (let i = 0; i + 4 <= s.length;) { const id = s.substr(i, 2), n = +s.substr(i + 2, 2); if (isNaN(n)) break; tlv[id] = s.substr(i + 4, n); i += 4 + n } return { k: "pix", e: "💸", n: "Pix copia e cola", name: tlv["59"] || "", city: tlv["60"] || "", valor: tlv["54"] || "" } }
    if (/^https?:\/\//i.test(s)) { let host = ""; try { host = new URL(s).hostname } catch (e) { } return { k: "url", e: "🔗", n: "Link", host } }
    if (/^www\./i.test(s)) return { k: "url", e: "🔗", n: "Link", host: s.split("/")[0], fix: "https://" + s };
    if (/^BEGIN:VCARD/i.test(s)) { const g = k => (s.match(new RegExp("^" + k + "[^:]*:(.*)$", "im")) || [])[1] || ""; return { k: "vcard", e: "👤", n: "Contato", fn: g("FN") || g("N").replace(/;/g, " ").trim(), tel: g("TEL"), mail: g("EMAIL"), org: g("ORG") } }
    if (/^MECARD:/i.test(s)) { const g = k => (s.match(new RegExp(k + ":([^;]*)", "i")) || [])[1] || ""; return { k: "vcard", e: "👤", n: "Contato", fn: g("N").replace(/,/g, " "), tel: g("TEL"), mail: g("EMAIL"), org: "" } }
    if (/^mailto:/i.test(s) || /^MATMSG:/i.test(s)) return { k: "mail", e: "✉️", n: "E-mail", to: (s.match(/^mailto:([^?]*)/i) || s.match(/TO:([^;]*)/i) || [])[1] || "" };
    if (/^tel:/i.test(s)) return { k: "tel", e: "📞", n: "Telefone", num: s.slice(4) };
    if (/^(sms|smsto):/i.test(s)) return { k: "sms", e: "💬", n: "SMS", num: s.split(":")[1] || "" };
    if (/^geo:/i.test(s)) { const [la, lo] = s.slice(4).split(/[,?]/); return { k: "geo", e: "📍", n: "Localização", la, lo } }
    if (/^[\w.+-]+@[\w-]+\.[\w.]+$/.test(s)) return { k: "mail", e: "✉️", n: "E-mail", to: s };
    return { k: "texto", e: "📝", n: "Texto" };
  }
  function resultHTML(t) {
    const p = parse(t), copy = (v, l = "Copiar") => `<button class="btn ghost sm" data-qr-copy="${esc(v)}">📋 ${l}</button>`;
    let body = "", acts = copy(t);
    if (p.k === "url") { const u = p.fix || t, risky = /^(bit\.ly|tinyurl\.com|t\.co|is\.gd|cutt\.ly|encurtador\.com\.br)$/i.test(p.host); body = `<p class="qr-big">${esc(p.host || u)}</p><p class="qr-raw">${esc(u)}</p>${risky ? `<p class="qr-warn">⚠️ É um link encurtado: não dá para saber o destino antes de abrir.</p>` : ""}<p class="qr-warn soft">Confira o endereço antes de abrir e não digite senhas em sites que você não conhece.</p>`; acts = `<a class="btn sm" href="${esc(u)}" target="_blank" rel="noopener noreferrer nofollow">Abrir link ↗</a>` + copy(u, "Copiar link") }
    else if (p.k === "wifi") { body = `<div class="qr-kv"><span>Rede</span><b>${esc(p.ssid || "—")}</b><span>Senha</span><b>${p.pass ? esc(p.pass) : "<i>sem senha</i>"}</b><span>Segurança</span><b>${esc(p.sec)}</b></div><p class="muted qr-tip">Copie a senha e escolha a rede nas configurações de Wi-Fi do aparelho.</p>`; acts = (p.pass ? copy(p.pass, "Copiar senha") : "") + copy(p.ssid, "Copiar nome da rede") }
    else if (p.k === "pix") { body = `<div class="qr-kv">${p.name ? `<span>Recebedor</span><b>${esc(p.name)}</b>` : ""}${p.valor ? `<span>Valor</span><b>R$ ${esc(Number(p.valor).toLocaleString("pt-BR", { minimumFractionDigits: 2 }))}</b>` : `<span>Valor</span><b>definido no app do banco</b>`}</div><p class="qr-warn soft">Copie o código e cole na área Pix do app do seu banco. Confira o nome do recebedor antes de pagar.</p>`; acts = copy(t, "Copiar código Pix") }
    else if (p.k === "vcard") { body = `<div class="qr-kv">${p.fn ? `<span>Nome</span><b>${esc(p.fn)}</b>` : ""}${p.org ? `<span>Empresa</span><b>${esc(p.org)}</b>` : ""}${p.tel ? `<span>Telefone</span><b>${esc(p.tel)}</b>` : ""}${p.mail ? `<span>E-mail</span><b>${esc(p.mail)}</b>` : ""}</div>`; acts = (p.tel ? `<a class="btn sm" href="tel:${esc(p.tel)}">📞 Ligar</a>` + copy(p.tel, "Copiar telefone") : "") + (p.mail ? copy(p.mail, "Copiar e-mail") : "") + `<button class="btn ghost sm" data-qr-vcf>💾 Salvar contato</button>` }
    else if (p.k === "mail") { body = `<p class="qr-big">${esc(p.to)}</p>`; acts = `<a class="btn sm" href="mailto:${esc(p.to)}">✉️ Escrever</a>` + copy(p.to, "Copiar e-mail") }
    else if (p.k === "tel" || p.k === "sms") { body = `<p class="qr-big">${esc(p.num)}</p>`; acts = `<a class="btn sm" href="${p.k === "tel" ? "tel" : "sms"}:${esc(p.num)}">${p.k === "tel" ? "📞 Ligar" : "💬 Mandar SMS"}</a>` + copy(p.num, "Copiar número") }
    else if (p.k === "geo") { const u = `https://www.google.com/maps?q=${encodeURIComponent(p.la + "," + p.lo)}`; body = `<p class="qr-big">${esc(p.la)}, ${esc(p.lo)}</p>`; acts = `<a class="btn sm" href="${u}" target="_blank" rel="noopener noreferrer">🗺️ Abrir no mapa</a>` + copy(p.la + "," + p.lo) }
    else body = `<p class="qr-text">${esc(t).replace(/\n/g, "<br>")}</p>`;
    return `<div class="qr-res k-${p.k}"><div class="qr-rh"><span class="qr-ico">${p.e}</span><b>${p.n}</b><button class="iconbtn" data-qr="close-res" aria-label="Fechar">✕</button></div>${body}<div class="qr-acts">${acts}</div></div>`;
  }

  /* ---------- ler ---------- */
  async function detector() {
    if (Q.det) return Q.det;
    try { if ("BarcodeDetector" in window && (await BarcodeDetector.getSupportedFormats()).includes("qr_code")) { const d = new BarcodeDetector({ formats: ["qr_code"] }); return Q.det = { scan: async src => { const r = await d.detect(src); return r[0] ? r[0].rawValue : null } } } } catch (e) { }
    const J = await pkLib(JSQR, "jsQR"); const c = document.createElement("canvas"), x = c.getContext("2d", { willReadFrequently: true });
    return Q.det = { scan: async src => { const w = src.videoWidth || src.naturalWidth || src.width, h = src.videoHeight || src.naturalHeight || src.height; if (!w) return null; const k = Math.min(1, 900 / Math.max(w, h)); c.width = Math.round(w * k); c.height = Math.round(h * k); x.drawImage(src, 0, 0, c.width, c.height); const d = x.getImageData(0, 0, c.width, c.height), r = J(d.data, c.width, c.height, { inversionAttempts: "attemptBoth" }); return r ? r.data : null } };
  }
  function found(t) {
    if (!t) return; Q.res = t; addHist(t); stopCam(); try { navigator.vibrate && navigator.vibrate(80) } catch (e) { } if (typeof lgBeep === "function") lgBeep("ok"); draw();
  }
  async function startCam() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return toast("Este navegador não libera a câmera. Use “Ler de uma foto”.");
    try { Q.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 } }, audio: false }) }
    catch (e) { return toast(/NotAllowed|Permission/i.test(e.name || e.message) ? "Permissão da câmera negada. Libere nas configurações do site." : "Não consegui abrir a câmera.") }
    Q.res = null; draw(); const v = $("#qr-v"); if (!v) return stopCam(); v.srcObject = Q.stream; try { await v.play() } catch (e) { }
    let det; try { det = await detector() } catch (e) { toast("Não deu para carregar o leitor. Confira a internet."); return stopCam() }
    const tick = async () => { if (!Q.stream) return; if (!Q.busy && v.readyState >= 2) { Q.busy = true; try { const t = await det.scan(v); if (t) return found(t) } catch (e) { } Q.busy = false } Q.raf = setTimeout(tick, 180) };
    tick();
  }
  function stopCam() { clearTimeout(Q.raf); Q.busy = false; if (Q.stream) { Q.stream.getTracks().forEach(t => t.stop()); Q.stream = null } }
  async function fromFile() {
    const [f] = await pkPick("image/*"); if (!f) return;
    const u = URL.createObjectURL(f), im = new Image(); try { await new Promise((res, rej) => { im.onload = res; im.onerror = rej; im.src = u }) } catch (e) { return toast("Não consegui abrir essa imagem.") }
    let det; try { det = await detector() } catch (e) { return toast("Não deu para carregar o leitor. Confira a internet.") }
    let t = null; try { t = await det.scan(im) } catch (e) { }
    if (!t && det.scan) { // tenta de novo com a imagem maior/menor
      try { const c = document.createElement("canvas"), k = 1600 / Math.max(im.width, im.height); c.width = im.width * k; c.height = im.height * k; c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); t = await det.scan(c) } catch (e) { }
    }
    URL.revokeObjectURL(u); if (t) found(t); else toast("Não achei nenhum QR code nessa imagem. Tente uma foto mais nítida e de frente.");
  }

  /* ---------- criar ---------- */
  function mkText() {
    const g = id => ($("#" + id) || {}).value || "", ty = Q.mkType;
    if (ty === "link") { const u = g("qm-u").trim(); return u ? (/^https?:\/\//i.test(u) ? u : "https://" + u) : "" }
    if (ty === "wifi") { const e = s => s.replace(/([\\;,:"])/g, "\\$1"); return g("qm-s") ? `WIFI:T:${g("qm-t") || "WPA"};S:${e(g("qm-s"))};P:${e(g("qm-p"))};;` : "" }
    if (ty === "contato") return g("qm-n") ? `BEGIN:VCARD\nVERSION:3.0\nFN:${g("qm-n")}\nTEL:${g("qm-f")}\nEMAIL:${g("qm-e")}\nEND:VCARD` : "";
    if (ty === "zap") { const n = g("qm-z").replace(/\D/g, ""); return n ? `https://wa.me/${n.length <= 11 ? "55" + n : n}${g("qm-m") ? "?text=" + encodeURIComponent(g("qm-m")) : ""}` : "" }
    return g("qm-x");
  }
  async function renderQR() {
    const box = $("#qr-out"); if (!box) return; const t = mkText(); Q.mk = t;
    if (!t) { box.innerHTML = `<p class="muted">Preencha os campos para ver o QR code.</p>`; return }
    let G; try { G = await pkLib(QRGEN, "qrcode") } catch (e) { box.innerHTML = `<p class="muted">Não deu para carregar o gerador. Confira a internet.</p>`; return }
    try { const q = G(0, "M"); q.addData(unescape(encodeURIComponent(t))); q.make(); const n = q.getModuleCount(), sc = Math.max(4, Math.floor(320 / (n + 8))), c = document.createElement("canvas"); c.width = c.height = (n + 8) * sc; const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.fillStyle = "#0b1026"; for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) x.fillRect((k + 4) * sc, (r + 4) * sc, sc, sc); c.id = "qr-canvas"; box.innerHTML = ""; box.appendChild(c); box.insertAdjacentHTML("beforeend", `<div class="qr-acts"><button class="btn sm" data-qr="png">⬇️ Baixar imagem</button><button class="btn ghost sm" data-qr="drive">☁️ Salvar no Drive</button></div>`) }
    catch (e) { box.innerHTML = `<p class="muted">Texto grande demais para um QR code.</p>` }
  }
  const MKF = {
    texto: `<label>Texto<textarea id="qm-x" rows="3" maxlength="1000" placeholder="Qualquer texto"></textarea></label>`,
    link: `<label>Endereço do site<input id="qm-u" placeholder="exemplo.com" maxlength="500"></label>`,
    wifi: `<label>Nome da rede<input id="qm-s" maxlength="60"></label><label>Senha<input id="qm-p" maxlength="60"></label><label>Segurança<select id="qm-t"><option value="WPA">WPA/WPA2</option><option value="WEP">WEP</option><option value="nopass">Sem senha</option></select></label>`,
    contato: `<label>Nome<input id="qm-n" maxlength="60"></label><label>Telefone<input id="qm-f" maxlength="30" inputmode="tel"></label><label>E-mail<input id="qm-e" maxlength="80" inputmode="email"></label>`,
    zap: `<label>Número do WhatsApp (com DDD)<input id="qm-z" maxlength="20" inputmode="tel" placeholder="31 99999-9999"></label><label>Mensagem pronta (opcional)<input id="qm-m" maxlength="200"></label>`,
  };

  /* ---------- tela ---------- */
  function draw() {
    const el = $("#pk-root"); if (!el || !el.querySelector) return; const h = hist();
    const ago = a => { const m = Math.round((Date.now() - a) / 6e4); return m < 1 ? "agora" : m < 60 ? `há ${m} min` : m < 1440 ? `há ${Math.round(m / 60)} h` : new Date(a).toLocaleDateString("pt-BR") };
    el.innerHTML = `<div class="qr"><div class="pl-tabs qr-tabs" role="tablist"><button role="tab" class="${Q.tab === "ler" ? "on" : ""}" data-qr-tab="ler">📷 Ler QR code</button><button role="tab" class="${Q.tab === "criar" ? "on" : ""}" data-qr-tab="criar">✨ Criar QR code</button></div>
      ${Q.tab === "ler" ? `
        ${Q.res ? resultHTML(Q.res) : ""}
        <div class="qr-cam${Q.stream ? " on" : ""}">${Q.stream ? `<video id="qr-v" playsinline muted></video><div class="qr-frame"><i></i><i></i><i></i><i></i><b class="qr-laser"></b></div><p class="qr-hint">Aponte para o QR code</p><button class="btn ghost sm qr-stop" data-qr="stop">Parar câmera</button>` : `<div class="qr-idle"><span>📷</span><b>Leia qualquer QR code</b><small>Links, Wi-Fi, Pix, contatos e mais. Nada sai do seu aparelho.</small><div class="qr-acts"><button class="btn" data-qr="cam">Abrir câmera</button><button class="btn ghost" data-qr="file">🖼️ Ler de uma foto ou print</button></div></div>`}</div>
        ${h.length ? `<div class="qr-hist"><div class="pl-ch"><h4>🕒 Lidos recentemente</h4><button class="btn ghost sm" data-qr="clear">Limpar</button></div>${h.map((x, i) => { const p = parse(x.t); return `<button class="qr-hi" data-qr-h="${i}"><span>${p.e}</span><span class="qr-ht"><b>${esc(p.k === "url" ? p.host || x.t : p.k === "wifi" ? "Wi-Fi " + (p.ssid || "") : p.k === "pix" ? "Pix" + (p.name ? " · " + p.name : "") : x.t.slice(0, 60))}</b><small>${p.n} · ${ago(x.at)}</small></span></button>` }).join("")}</div>` : ""}`
      : `<div class="qr-mk"><div class="qr-form"><div class="chips">${[["texto", "📝 Texto"], ["link", "🔗 Link"], ["wifi", "📶 Wi-Fi"], ["zap", "💬 WhatsApp"], ["contato", "👤 Contato"]].map(([k, n]) => `<button class="chip" aria-pressed="${Q.mkType === k}" data-qr-mk="${k}">${n}</button>`).join("")}</div>${MKF[Q.mkType]}</div><div class="qr-out" id="qr-out"></div></div>`}</div>`;
    if (Q.tab === "criar") renderQR();
  }
  function mount(el) { Q.res = null; stopCam(); draw() }
  document.addEventListener("click", async e => {
    if (!$(".qr")) return; let b;
    if ((b = e.target.closest("[data-qr-tab]"))) { stopCam(); Q.tab = b.dataset.qrTab; return draw() }
    if ((b = e.target.closest("[data-qr-mk]"))) { Q.mkType = b.dataset.qrMk; return draw() }
    if ((b = e.target.closest("[data-qr-copy]"))) { try { await navigator.clipboard.writeText(b.dataset.qrCopy); toast("Copiado! 📋") } catch (x) { toast("Não deu para copiar.") } return }
    if ((b = e.target.closest("[data-qr-h]"))) { const x = hist()[+b.dataset.qrH]; if (x) { Q.res = x.t; draw(); window.scrollTo({ top: 0, behavior: "smooth" }) } return }
    if (e.target.closest("[data-qr-vcf]")) { pkDownload(new Blob([Q.res], { type: "text/vcard" }), "contato.vcf"); return }
    if ((b = e.target.closest("[data-qr]"))) {
      const a = b.dataset.qr;
      if (a === "cam") return startCam(); if (a === "stop") { stopCam(); return draw() } if (a === "file") return fromFile();
      if (a === "close-res") { Q.res = null; return draw() }
      if (a === "clear") { try { localStorage.removeItem(HK()) } catch (x) { } return draw() }
      if (a === "png" || a === "drive") { const c = $("#qr-canvas"); if (!c) return; c.toBlob(bl => { if (!bl) return; a === "png" ? pkDownload(bl, "qrcode.png") : pkSaveDrive(bl, "qrcode.png", "Imagens") }, "image/png") }
    }
  });
  let mkT = 0; document.addEventListener("input", e => { if (e.target.closest && e.target.closest(".qr-form")) { clearTimeout(mkT); mkT = setTimeout(renderQR, 250) } });
  document.addEventListener("change", e => { if (e.target.closest && e.target.closest(".qr-form")) renderQR() });
  document.addEventListener("visibilitychange", () => { if (document.hidden && Q.stream) { stopCam(); draw() } });
  PK.qr = { mount, stop() { stopCam() } };
})();
