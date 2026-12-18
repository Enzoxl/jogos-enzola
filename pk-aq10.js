/* Ferramentas — Teste de traços autistas (AQ-10, versão para adultos).
   Questionário de triagem de 10 itens do Autism Research Centre (Universidade de Cambridge), recomendado pelo NICE (Reino Unido)
   como primeiro passo para decidir se vale encaminhar para uma avaliação completa. Tradução livre para o português.
   NÃO é diagnóstico. Nada é salvo nem enviado: as respostas ficam só na tela, sem moedas, ranking ou compartilhamento. */
(function () {
  // [texto, pontua quando concorda?]
  const Q = [
    ["Muitas vezes eu percebo sons baixinhos que as outras pessoas não percebem.", true],
    ["Normalmente eu presto mais atenção no todo do que nos pequenos detalhes.", false],
    ["Para mim é fácil fazer mais de uma coisa ao mesmo tempo.", false],
    ["Se alguém me interrompe, eu consigo voltar bem rápido para o que estava fazendo.", false],
    ["Para mim é fácil “ler nas entrelinhas” quando alguém está falando comigo.", false],
    ["Eu sei perceber quando a pessoa que está me ouvindo está ficando entediada.", false],
    ["Quando leio uma história, acho difícil entender as intenções dos personagens.", true],
    ["Eu gosto de juntar informações sobre categorias de coisas (tipos de carro, de pássaro, de trem, de planta etc.).", true],
    ["Para mim é fácil saber o que alguém está pensando ou sentindo só de olhar para o rosto da pessoa.", false],
    ["Eu acho difícil entender as intenções das pessoas.", true],
  ];
  const OPT = [["Concordo totalmente", 1], ["Concordo um pouco", 1], ["Discordo um pouco", 0], ["Discordo totalmente", 0]];
  let root = null, st = { step: -1, ans: [] };
  const score = () => st.ans.reduce((s, a, i) => s + ((Q[i][1] ? OPT[a][1] === 1 : OPT[a][1] === 0) ? 1 : 0), 0);
  function render() {
    if (!root) return;
    if (st.step < 0) {
      root.innerHTML = `<div class="aq"><div class="aq-card aq-intro"><div class="aq-ic">🧩</div><h3>Teste de traços autistas (AQ-10)</h3>
        <p>São <b>10 afirmações</b>. Para cada uma, diga o quanto você concorda. Leva uns 2 minutos.</p>
        <ul><li>É um questionário de <b>triagem</b> criado pelo Autism Research Centre, da Universidade de Cambridge, e usado por profissionais de saúde como <b>primeiro passo</b>.</li>
        <li><b>Não é diagnóstico.</b> Só um profissional (psicólogo, psiquiatra ou neurologista) pode dizer se uma pessoa é autista, depois de uma avaliação completa.</li>
        <li>É a versão para <b>adultos</b> (16 anos ou mais). Se você é mais novo, o melhor é conversar com seus pais ou responsáveis e com um médico.</li>
        <li>🔒 <b>Nada é salvo nem enviado.</b> O resultado aparece só na sua tela.</li></ul>
        <button class="btn" data-aq="start">Começar</button></div></div>`;
      return;
    }
    if (st.step < Q.length) {
      const i = st.step, a = st.ans[i];
      root.innerHTML = `<div class="aq"><div class="aq-bar"><i style="width:${i / Q.length * 100}%"></i></div><small class="aq-n">Pergunta ${i + 1} de ${Q.length}</small>
        <div class="aq-card"><p class="aq-q">${Q[i][0]}</p><div class="aq-opts">${OPT.map(([t], k) => `<button class="aq-o${a === k ? " on" : ""}" data-aq-a="${k}">${t}</button>`).join("")}</div></div>
        <div class="aq-nav">${i ? `<button class="btn ghost sm" data-aq="back">← Voltar</button>` : `<span></span>`}<button class="btn ghost sm" data-aq="reset">Recomeçar</button></div></div>`;
      return;
    }
    const s = score(), hi = s >= 6;
    root.innerHTML = `<div class="aq"><div class="aq-card aq-res ${hi ? "hi" : "lo"}"><small>Sua pontuação</small><div class="aq-sc"><b>${s}</b>/10</div>
      ${hi ? `<h3>Você marcou ${s} pontos, e o ponto de corte é 6.</h3><p>Pelas orientações que acompanham o teste, quando a pontuação é 6 ou mais <b>vale procurar um profissional para uma avaliação completa</b>. Isso não quer dizer que você é autista: muita gente pontua alto por outros motivos, como ansiedade ou timidez, e só a avaliação pode dizer.</p>`
        : `<h3>Você marcou ${s} pontos, abaixo do ponto de corte (6).</h3><p>Nesta triagem apareceram poucos traços. Mas o teste é curto e pode errar: se você se identifica com dificuldades parecidas no dia a dia, <b>conversar com um profissional continua valendo</b>.</p>`}
      <div class="aq-help"><b>Onde procurar ajuda</b><ul><li>Pelo SUS: comece pela <b>UBS (posto de saúde)</b> do seu bairro, que pode encaminhar para avaliação.</li><li>Particular ou convênio: <b>psicólogo</b>, <b>psiquiatra</b> ou <b>neurologista</b> que trabalhe com TEA em adultos.</li><li>Leve este resultado se quiser, mas lembre: o profissional vai fazer a avaliação dele.</li></ul></div>
      <p class="muted aq-src">AQ-10 (Allison, Auyeung e Baron-Cohen, 2012; Autism Research Centre, Universidade de Cambridge), recomendado pelo NICE para adultos sem deficiência intelectual. Tradução livre. É só uma triagem e não substitui avaliação profissional.</p>
      <button class="btn ghost" data-aq="reset">Fazer de novo</button></div></div>`;
  }
  document.addEventListener("click", e => {
    if (!root || !root.contains(e.target)) return; let b;
    if ((b = e.target.closest("[data-aq-a]"))) { st.ans[st.step] = +b.dataset.aqA; st.step++; render(); return }
    if ((b = e.target.closest("[data-aq]"))) { const a = b.dataset.aq; if (a === "start") st = { step: 0, ans: [] }; else if (a === "back") st.step = Math.max(0, st.step - 1); else if (a === "reset") st = { step: -1, ans: [] }; render() }
  });
  PK.aq10 = { mount(el) { root = el; st = { step: -1, ans: [] }; render() }, stop() { root = null; st = { step: -1, ans: [] } } };
})();
