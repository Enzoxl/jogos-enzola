/* Jogos Enzola — Clash Enzola (Minigames): 1x1 em tempo real com hipopótamos.
   O jogo mora na pasta clash/ e roda dentro de um quadro próprio, para não misturar o visual e os nomes dele com os do site.
   Aqui fica só a ponte: sala online (grupo-base.js), conta, Enzola Coins, convite pelo chat e progresso (clash.sql). */
(function () {
  let el = null, vez = 0;
  const quadro = () => el && el.querySelector("iframe"), logado = () => !!(user && sb);
  window.ClashPonte = {
    uid: () => logado() ? user.id : "", nome: () => String(nick() || "Jogador").slice(0, 24), codigo: () => MG_CODE(),
    convite() { const p = window.mgPending; if (!p || p.game !== "clash") return ""; window.mgPending = null; return logado() ? p.code : "" },
    sala: (code, h) => GR.grupo("clash", code, { max: 2, ...h }),
    async rpc(n, a) { const { data, error } = await sb.rpc(n, a || {}); if (error) { const e = new Error(error.message || "erro"); e.code = error.code; throw e } return data },
    semRede: e => !navigator.onLine || /failed to fetch|network|load failed|timeout/i.test(String(e && e.message)),
    comeca: (id, rival) => window.ClashPonte.rpc("clash_comeca", { p_id: id, p_rival: rival }),
    async moedas(n, ref) { if (!logado()) return 0; const d = await ganhaMoedas("clash", n, { quieto: true, ...(ref ? { ref } : {}) }); return d && d.got || 0 },
    convida: code => mgInvite("clash", code, "Clash Enzola"),
    copia: code => (navigator.clipboard ? navigator.clipboard.writeText(code) : Promise.reject()).then(() => toast("Código copiado: " + code), () => toast("Código da sala: " + code)),
    fecha: () => hubHome()
  };
  async function mount(x) {
    stop(); el = x; const v = ++vez; el.innerHTML = `<div class="hub-load"><span class="hub-spin"></span>Abrindo o Clash Enzola…</div>`; let h;
    try { const r = await fetch("clash/index.html?v=" + (window.APP_V || "1")); if (!r.ok) throw 0; h = await r.text() } catch (e) { if (v === vez && el) el.innerHTML = `<p class="muted">Não consegui abrir o jogo. Confira a internet e tente de novo.</p>`; return }
    if (v !== vez || !el || !el.isConnected) return; const f = document.createElement("iframe"); f.className = "clash-q"; f.title = "Clash Enzola"; f.allow = "autoplay; fullscreen"; f.srcdoc = h.replace("<head>", `<head><base href="${new URL("clash/", location.href.split("#")[0]).href}">`); el.replaceChildren(f); f.addEventListener("load", () => { try { f.contentWindow.focus() } catch (e) { } });
  }
  function stop() { vez++; const f = quadro(); if (f) { try { f.contentWindow.__sai && f.contentWindow.__sai() } catch (e) { } f.remove() } el = null }
  addEventListener("pagehide", () => { const f = quadro(); try { f && f.contentWindow.__sai && f.contentWindow.__sai() } catch (e) { } });
  AR_EXT.clash = { mount, stop };
})();
