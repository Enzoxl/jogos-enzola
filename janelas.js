/* Jogos Enzola — comportamento comum de todas as janelas (modais, telas por cima, jogos em tela cheia):
   1) o botão Voltar do celular/navegador fecha a janela de cima em vez de trocar a tela por trás;
   2) o foco do teclado fica dentro da janela aberta e volta para onde estava quando ela fecha.
   Nenhuma janela precisa avisar que abriu: este arquivo observa a página. */
(function () {
  const has = s => document.querySelector(s), full = id => { const e = document.getElementById(id); return !!(e && !e.hidden && e.childElementCount) };
  const call = (f, ...a) => { try { const g = window[f] || (0, eval)(`typeof ${f}==="function"?${f}:null`); if (g) { g(...a); return true } } catch (e) { console.error(e) } return false };
  const tap = s => { const b = has(s); if (b) b.click(); return !!b };
  /* de cima para baixo: [está aberta?, como fechar] */
  const camp = () => { try { return typeof PK !== "undefined" && PK.camp && PK.camp.dentro ? PK.camp : null } catch (e) { return null } };
  const LAYERS = [
    [() => has(".cpk-dlg"), () => camp() && camp().fechaDlg()],
    [() => has(".sl-ask-bg"), () => { const a = document.querySelectorAll(".sl-ask-bg"); a[a.length - 1].remove() }],   // janelas das salas (ajustes, pessoa, canal, aviso)
    [() => has(".buyc"), () => { document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })) }],
    [() => has("#ss-pres"), () => tap('#ss-pres [data-ssp="x"]')],
    [() => has("#trl-ov"), () => tap("[data-trl-x]")],
    [() => has(".hm-fwd"), () => call("stSheetX")],
    [() => has(".sc-txt"), () => call("stTxOk")],   // escrevendo no story: Voltar conclui o texto
    [() => full("modal2"), () => call("closeModal2")],
    [() => full("modal"), () => call("closeModal")],
    [() => full("gsearch"), () => call("closeGlobalSearch")],
    [() => has("#hm-ovl"), () => call("hmCloseOvl")],
    [() => has("#lg-lesson"), () => call("lgClose")],
    [() => has("#sh-ovl"), () => call("shClose")],
    [() => has("#xf-ovl"), () => call("xfClose")],
    [() => has("#alb-ovl"), () => call("albumClose")],
    [() => has("#lgs-ovl .vt-item"), () => call("vtFechaItem")],
    [() => has("#lgs-ovl"), () => call("lgShopClose")],
    [() => has("#tm-ov"), () => call("tmClose")],
    [() => { const p = has(".ia-pan"); return p && !p.hidden }, () => tap(".ia-x")],
    [() => camp() && camp().dentro(), () => camp().volta()],      // dentro do campeonato: volta uma tela, não sai da ferramenta
    [() => document.body.dataset.arGame, () => call("hubHome")],
  ];
  const top = () => LAYERS.find(l => l[0]());

  /* ---------- botão Voltar ---------- */
  const isOv = () => !!(history.state && history.state.jeOv);
  let was = isOv(), href = location.href;
  const arm = () => { if (top() && !isOv()) { try { history.pushState({ jeOv: 1 }, "", location.href) } catch (e) { } } was = isOv(); href = location.href };
  window.jeArm = () => setTimeout(arm, 0);
  addEventListener("popstate", () => {
    const same = location.href === href, left = was && !isOv(); was = isOv(); href = location.href;
    if (!same || !left) return;
    const l = top();
    if (l) { l[1](); setTimeout(arm, 0) }      // fechou a de cima; se sobrou outra, o próximo Voltar fecha ela
    else history.back();                       // a janela já tinha sido fechada no X: este passo extra não conta
  });

  /* ---------- foco ---------- */
  const DLG = '[role="dialog"][aria-modal="true"], #tm-ov', FOC = 'a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
  const seen = e => !!(e.offsetWidth || e.offsetHeight || e.getClientRects().length);
  const dlg = () => { const a = [...document.querySelectorAll(DLG)].filter(seen); return a[a.length - 1] || null };
  let cur = null, back = null;
  function focusSync() {
    const d = dlg(); if (d === cur) return;
    const a = document.activeElement;
    if (d) {
      if (!cur && a && a !== document.body && !d.contains(a)) back = a;
      cur = d; if (!d.hasAttribute("aria-label") && !d.hasAttribute("aria-labelledby")) { const h = d.querySelector("h1,h2,h3,b"); if (h) d.setAttribute("aria-label", h.textContent.trim().slice(0, 80)) }
      setTimeout(() => { if (cur !== d || !d.isConnected || d.contains(document.activeElement)) return; if (!d.hasAttribute("tabindex")) d.tabIndex = -1; d.focus({ preventScroll: true }) }, 60);
    } else { cur = null; const b = back; back = null; if (b && b.isConnected && (!a || a === document.body)) b.focus({ preventScroll: true }) }
  }
  document.addEventListener("keydown", e => {
    if (e.key !== "Tab" || e.defaultPrevented) return; const d = dlg(); if (!d) return;
    const f = [...d.querySelectorAll(FOC)].filter(seen); if (!f.length) { e.preventDefault(); return }
    const a = document.activeElement, first = f[0], last = f[f.length - 1], inside = d.contains(a) && a !== d;
    if (!inside || (e.shiftKey ? a === first : a === last)) { e.preventDefault(); (e.shiftKey ? last : first).focus() }
  });

  /* ---------- observar a página ---------- */
  let q = false; const run = () => { q = false; arm(); focusSync() }, ask = () => { if (!q) { q = true; setTimeout(run, 0) } };
  function start() {
    const mo = new MutationObserver(ask); mo.observe(document.body, { childList: true, attributes: true, attributeFilter: ["data-ar-game"] });
    for (const id of ["modal", "modal2", "gsearch"]) { const e = document.getElementById(id); if (e) mo.observe(e, { childList: true, attributes: true, attributeFilter: ["hidden"] }) }
    const ia = has(".ia-pan"); if (ia) mo.observe(ia, { attributes: true, attributeFilter: ["hidden"] });
    ask();
  }
  if (document.readyState === "complete") start(); else addEventListener("load", start);
})();
