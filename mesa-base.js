/* Jogos Enzola — base dos jogos de mesa (Truco, Batalha Naval e os próximos): tela inicial, partida guardada,
   volta para a sala online e envio das cartas em segredo (cada aparelho só consegue abrir a própria mão). */
const MZ = (function () {
  const K = (j, x) => `mz-${x}:${j}:${user ? user.id : "x"}`;
  /* partida contra o computador guardada neste aparelho */
  const guarda = (j, v) => lsSet(K(j, "p"), { v, at: Date.now() }), limpa = j => lsSet(K(j, "p"), null);
  const salvo = j => { const x = lsGet(K(j, "p")); return x && x.v && Date.now() - x.at < 30 * 864e5 ? x.v : null };
  /* última sala online: dá para voltar se a internet cair ou a página fechar */
  const sala = j => { const x = lsGet(K(j, "s")); return x && x.c && Date.now() - x.at < 3 * 36e5 ? x : null };
  const poeSala = (j, c, v) => lsSet(K(j, "s"), c ? { c, v, at: Date.now() } : null);
  /* desafio do dia destes jogos: uma tentativa por dia, porque as cartas e os navios são sempre os mesmos */
  const hoje = () => typeof spDay === "function" ? spDay(0) : new Date().toLocaleDateString("sv-SE");
  const dia = j => { const x = lsGet(K(j, "d")); return x && x.d === hoje() ? x : { d: hoje() } }, poeDia = (j, o) => lsSet(K(j, "d"), { ...dia(j), ...o });

  /* ---------- cartas em segredo (ECDH + AES): quem não é o dono da mão recebe só um código sem sentido ---------- */
  const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))), un64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), EC = { name: "ECDH", namedCurve: "P-256" };
  async function chaves() { const k = await crypto.subtle.generateKey(EC, false, ["deriveKey"]); return { k: k.privateKey, pub: b64(await crypto.subtle.exportKey("raw", k.publicKey)) } }
  const junto = async (meu, pub) => crypto.subtle.deriveKey({ name: "ECDH", public: await crypto.subtle.importKey("raw", un64(pub), EC, false, []) }, meu.k, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  async function fecha(meu, pub, obj) { const iv = crypto.getRandomValues(new Uint8Array(12)); return { iv: b64(iv), d: b64(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await junto(meu, pub), new TextEncoder().encode(JSON.stringify(obj)))), de: meu.pub } }
  async function abre(meu, m) { return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: un64(m.iv) }, await junto(meu, m.de), un64(m.d)))) }

  /* ---------- tela inicial ---------- */
  const seta = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg>`;
  /* opções em linha: L = [[valor, nome, detalhe]] */
  const opcoes = (rot, at, L, v) => `<div class="msa-op"><span>${rot}</span><div role="group" aria-label="${rot}">${L.map(([k, n]) => `<button ${at}="${k}" aria-pressed="${String(v) === String(k)}">${n}</button>`).join("")}</div></div>`;
  /* adversários: L = [[imagem, nome, nível]] */
  const rivais = (at, L, v) => `<div class="msa-rv" role="group" aria-label="Escolha o adversário">${L.map(([img, n, nv], i) => `<button ${at}="${i}" aria-pressed="${v === i}"><img src="${img}" alt="" loading="lazy"><b>${n}</b><small>${nv}</small></button>`).join("")}</div>`;
  function menu(o) {   // grupo: 1 → a sala com amigos vem na frente e "corpo" vira o quadro do lado
    const capa = `<div class="msa-capa" style="background-image:url(capas/${o.id}.webp)"></div>`, cont = o.cont ? `<button class="msa-ct" ${o.cont[1]}><span><b>Continuar partida</b><small>${o.cont[0]}</small></span>${seta}</button>` : "";
    const ami = `${o.grupo ? "" : "<h3>Com amigos</h3>"}<p>${o.amigos}</p>${o.sala ? `<button class="msa-ct" ${o.sala[1]}><span><b>Voltar para a sala ${esc(o.sala[0])}</b><small>A partida ficou guardada</small></span>${seta}</button>` : ""}
        <button class="btn${o.sala ? " ghost" : ""}${o.grupo ? " msa-go" : ""}" data-mg-create="${o.id}">Criar sala</button>
        <form class="msa-cod" data-mg-join="${o.id}"><input maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Código da sala" aria-label="Código da sala"><button class="btn ghost" type="submit">Entrar</button></form>${o.err ? `<p class="dg-err" role="alert">${esc(o.err)}</p>` : ""}`;
    return `<div class="ar-game msa">${mgHud(o.tit)}<div class="msa-g"><section class="msa-c msa-pr">${capa}${o.grupo ? ami : cont + o.corpo}</section><div class="msa-l">${o.grupo ? (o.corpo ? `<section class="msa-c">${o.corpo}</section>` : "") : `<section class="msa-c">${ami}</section>`}${AK.strip(o.id)}</div></div></div>`;
  }
  /* quadro de quem já fez o desafio do dia */
  const diaFeito = (id, tit, pts) => `<div class="ar-game msa">${mgHud(tit)}<section class="msa-c msa-df"><h3>Desafio de hoje concluído</h3><p>Você fez <b>${Number(pts || 0).toLocaleString("pt-BR")}</b> pontos. Como a partida é igual para todo mundo, vale uma tentativa por dia.</p><div class="acts"><button class="btn" data-ak="dia">Ver ranking de hoje</button><button class="btn ghost" data-ak="sairdia">Voltar ao jogo normal</button></div></section>${AK.strip(id)}</div>`;
  const sorte = s => { let a = s >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } };
  const codigo = f => { const c = f.querySelector("input").value.trim().toUpperCase(); return /^[A-Z0-9]{5}$/.test(c) ? c : null };
  return { guarda, limpa, salvo, sala, poeSala, dia, poeDia, chaves, fecha, abre, menu, opcoes, rivais, diaFeito, sorte, codigo };
})();
