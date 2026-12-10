/* Jogos Enzola — tier lists personalizadas (qualquer tema, fotos próprias, modelos prontos com fotos da Pixabay). Tabela: custom_tiers */
const TL_MODELOS = true;   // modelos prontos + fotos automáticas (Pixabay, guardadas no bucket "tier-fotos" via função "enzola")
const TL_MAX_LISTS = 20, TL_MAX_ITEMS = 120;
const TL_COLORS = ["#F28B82", "#F6B26B", "#F5DC78", "#A8D5A2", "#9CC0F5", "#C6A8F0", "#F0A8D0"];
const TL_THEMES = {
  escuro: { n: "Escuro", bg: "#0f1530", zone: "#1a2142", fg: "#ffffff", pal: ["#F28B82", "#F6B26B", "#F5DC78", "#A8D5A2", "#9CC0F5"] },
  claro: { n: "Claro", bg: "#eef0f8", zone: "#ffffff", fg: "#1a1f36", pal: ["#F28B82", "#F6B26B", "#F5DC78", "#A8D5A2", "#9CC0F5"] },
  neon: { n: "Neon", bg: "#0a0014", zone: "#1a0b2e", fg: "#f4e9ff", pal: ["#ff2d95", "#ff8a00", "#f5ff00", "#00ff9c", "#00cfff"] },
  pastel: { n: "Pastel", bg: "#fdf1f5", zone: "#fffafc", fg: "#5a3d4c", pal: ["#ffb3c1", "#ffd6a5", "#fdffb6", "#caffbf", "#a0c4ff"] },
  retro: { n: "Retrô", bg: "#2b2118", zone: "#3a2d20", fg: "#f3e3c3", pal: ["#c1440e", "#e08e0b", "#d9b310", "#6b8e23", "#3f7f93"] },
  oceano: { n: "Oceano", bg: "#06263a", zone: "#0b3a57", fg: "#e6f6ff", pal: ["#ff6b6b", "#ffa94d", "#ffe066", "#69db7c", "#4dabf7"] },
};
const TL_TPL = [
  { id: "animais", n: "Animais", i: "🐾", items: "🐶 Cachorro|🐱 Gato|🦁 Leão|🐘 Elefante|🐧 Pinguim|🦊 Raposa|🐼 Panda|🐬 Golfinho|🦒 Girafa|🐢 Tartaruga|🦉 Coruja|🐙 Polvo|🦛 Hipopótamo|🦘 Canguru|🐰 Coelho|🦈 Tubarão|🦅 Águia|🐻 Urso|🦋 Borboleta|🐴 Cavalo|🐒 Macaco|🐊 Jacaré|🦜 Arara|🐺 Lobo|🐍 Cobra|🦔 Ouriço|🦦 Lontra|🐸 Sapo|🦥 Preguiça|🐯 Tigre|🦓 Zebra|🦏 Rinoceronte|🐪 Camelo|🐄 Vaca|🐖 Porco|🐑 Ovelha|🐐 Cabra|🐓 Galo|🦆 Pato|🦢 Cisne|🦩 Flamingo|🦚 Pavão|🐳 Baleia|🦭 Foca|🦀 Caranguejo|🦞 Lagosta|🐝 Abelha|🐜 Formiga|🦇 Morcego|🐨 Coala|🐆 Onça|🐿️ Esquilo|🦍 Gorila|🦌 Veado", more: "🦧 Orangotango|🐫 Dromedário|🐗 Javali|🦡 Texugo|🦨 Gambá|🦫 Castor|🦃 Peru|🕊️ Pomba|🦤 Dodô|🐡 Baiacu|🐠 Peixe|🦑 Lula|🐌 Caracol|🦂 Escorpião|🕷️ Aranha|🦗 Grilo|🐞 Joaninha|🦎 Lagarto|🐉 Dragão|🦖 T-Rex|🦕 Brontossauro|🦬 Bisão|🐀 Rato|🐹 Hamster|🦙 Lhama|🐕 Poodle|🐈 Gato preto|🐅 Tigre-de-bengala" },
  { id: "materias", n: "Matérias da escola", i: "📚", np: 1, items: "📐 Matemática|📖 Português|🧪 Química|⚛️ Física|🧬 Biologia|🌍 Geografia|🏛️ História|🎨 Artes|⚽ Ed. Física|🇬🇧 Inglês|💻 Informática|🧠 Filosofia|🎵 Música|📜 Literatura|📊 Estatística|🗣️ Redação|🤔 Sociologia|🇪🇸 Espanhol|🔬 Ciências|🧩 Lógica|➕ Álgebra|📏 Geometria|📐 Trigonometria|✍️ Gramática|📰 Interpretação de texto|🧬 Genética|🌿 Ecologia|🔭 Astronomia|🪨 Geologia|🌡️ Termologia|⚡ Eletricidade|⚙️ Mecânica|🔦 Óptica|🧫 Química orgânica|🧪 Tabela periódica|⛵ Brasil Colônia|🏰 Idade Média|🪖 Segunda Guerra|🇫🇷 Revolução Francesa|🗺️ Cartografia|☁️ Clima|💰 Economia|🏛️ Política|💡 Empreendedorismo|🤖 Robótica|👨‍💻 Programação|📏 Desenho técnico|🎭 Teatro|💃 Dança|🍎 Merenda|🛝 Recreio|📝 Prova|📒 Dever de casa|🔔 Sinal do intervalo|🎒 Aula vaga", more: "🏺 Arqueologia|🧮 Cálculo|🔢 Matemática financeira|📘 Dicionário|🔤 Ortografia|📣 Debate|🎤 Seminário|🧑‍🔬 Feira de ciências|🧾 Recuperação|🏆 Olimpíada|🚌 Excursão|🥇 Boletim|🧑‍🏫 Substituição|📚 Biblioteca|🖥️ Laboratório|⚗️ Experimento|🌐 Geopolítica|🕰️ Pré-história|🏺 Grécia antiga|🏛️ Roma antiga|🪘 Cultura africana|🛶 Povos indígenas|🌱 Botânica|🐾 Zoologia" },
  { id: "comidas", n: "Comidas", i: "🍕", items: "🍕 Pizza|🍔 Hambúrguer|🍣 Sushi|🍝 Macarrão|🌮 Taco|🍟 Batata frita|🍫 Chocolate|🍦 Sorvete|🥗 Salada|🍗 Frango frito|🥞 Panqueca|🍩 Donut|🥟 Pastel|🍰 Bolo|🍿 Pipoca|🥪 Sanduíche|🌭 Cachorro-quente|🍛 Curry|🥐 Croissant|🍜 Lámen|🧀 Queijo|🥓 Bacon|🍪 Biscoito|🥘 Feijoada|🍚 Arroz|🥩 Bife|🍖 Churrasco|🍗 Coxinha|🍬 Brigadeiro|🧀 Pão de queijo|🥣 Açaí|🌯 Tapioca|🍝 Lasanha|🍲 Estrogonofe|🍳 Omelete|🍮 Pudim|🥧 Torta|🧁 Cupcake|🧇 Waffle|🍲 Sopa|🥙 Kebab|🌯 Burrito|🧀 Nachos|🍣 Temaki|🥟 Empada|🥜 Paçoca|🥤 Milkshake|🥤 Refrigerante|🧃 Suco|☕ Café|🍞 Pão francês|🍤 Camarão|🍢 Espetinho|🥔 Purê|🥕 Cenoura|🥦 Brócolis", more: "🍄 Strogonoff de cogumelo|🍠 Batata-doce|🌽 Milho|🥚 Ovo cozido|🍯 Mel|🍭 Pirulito|🍡 Mochi|🍙 Onigiri|🍱 Marmita|🥮 Bolo de lua|🍧 Raspadinha|🍨 Picolé|🥠 Biscoito da sorte|🫓 Pão sírio|🥨 Pretzel|🥯 Bagel|🧆 Falafel|🥫 Enlatados|🍅 Molho de tomate|🧄 Alho|🧅 Cebola|🌶️ Pimenta|🥒 Pepino|🍆 Berinjela" },
  { id: "esportes", n: "Esportes", i: "⚽", items: "⚽ Futebol|🏀 Basquete|🎾 Tênis|🏐 Vôlei|🏊 Natação|🏈 Futebol americano|🥊 Boxe|🏎️ Automobilismo|🏓 Tênis de mesa|⛸️ Patinação|🏋️ Musculação|🚴 Ciclismo|🏉 Rúgbi|⚾ Beisebol|🥋 Judô|🛹 Skate|🏄 Surfe|🎯 Dardos|🏹 Arco e flecha|⛳ Golfe|🤾 Handebol|🏒 Hóquei|⛷️ Esqui|🏂 Snowboard|🤸 Ginástica|🏃 Atletismo|🏃 Maratona|🦘 Salto com vara|🥅 Futsal|🤼 MMA|🥋 Jiu-jitsu|🥋 Karatê|🥋 Taekwondo|🕺 Capoeira|🤺 Esgrima|🚣 Remo|🛶 Canoagem|⛵ Vela|🤿 Mergulho|🧗 Escalada|🤸 Parkour|🎳 Boliche|🎱 Sinuca|♟️ Xadrez|🎮 E-sports|🏸 Badminton|🤽 Polo aquático|🏏 Críquete|🎣 Pesca|🏇 Equitação|🏊 Triatlo|🏋️ Crossfit|🧘 Yoga|🏐 Vôlei de praia|⚽ Futevôlei|🪁 Peteca", more: "🛼 Patins|🏹 Tiro com arco|🔫 Tiro esportivo|🏌️ Minigolfe|🏓 Padel|🎾 Beach tennis|🚵 Mountain bike|🛷 Trenó|🥌 Curling|🤿 Snorkel|🪂 Paraquedismo|🪂 Parapente|🚤 Jet ski|🏍️ Motocross|🏁 Fórmula 1|🧗 Boulder|🥏 Frisbee|🪃 Bumerangue|🎽 Corrida de rua|🧑‍🦽 Paralimpíadas" },
  { id: "frutas", n: "Frutas", i: "🍓", items: "🍎 Maçã|🍌 Banana|🍇 Uva|🍓 Morango|🍉 Melancia|🍍 Abacaxi|🥭 Manga|🍑 Pêssego|🍊 Laranja|🥝 Kiwi|🍒 Cereja|🍋 Limão|🥥 Coco|🍐 Pera|🫐 Mirtilo|🍈 Melão|🥑 Abacate|🍅 Tomate|🍏 Maçã verde|🍋 Limão siciliano|🍒 Acerola|🥣 Açaí|🍐 Goiaba|🍊 Caju|🍇 Jabuticaba|🍋 Maracujá|🍒 Pitanga|🍈 Graviola|🍈 Cupuaçu|🍈 Jaca|🍒 Lichia|🍓 Framboesa|🫐 Amora|🍇 Figo|🍎 Romã|🍋 Tamarindo|⭐ Carambola|🍉 Pitaya|🍅 Caqui|🍑 Ameixa|🍑 Damasco|🍊 Tangerina|🍊 Mexerica|🍌 Banana-prata|🍇 Uva verde|🍑 Nectarina|🍋 Cajá|🍈 Mamão|🍎 Maçã gala|🍎 Maçã fuji|🍐 Pera williams|🥭 Manga rosa|🍍 Abacaxi pérola", more: "🍈 Melão cantaloupe|🍓 Morango silvestre|🫒 Azeitona|🍊 Laranja-lima|🍋 Limão taiti|🥭 Manga espada|🥝 Kiwi dourado|🍇 Uva passa|🍎 Maçã do amor|🥥 Água de coco|🍈 Fruta-do-conde|🍒 Cereja do bolo|🍓 Morango do amor|🍌 Banana split|🍍 Piña colada|🍉 Melancia sem semente" },
];
let tl = { loaded: false, loading: false, lists: [], cur: null, sel: null, drag: null, timer: null, busy: false };
const TL_EN = Object.fromEntries("Cachorro=dog|Gato=cat|Leão=lion|Elefante=elephant|Pinguim=penguin|Raposa=fox|Panda=panda|Golfinho=dolphin|Girafa=giraffe|Tartaruga=turtle|Coruja=owl|Polvo=octopus|Hipopótamo=hippopotamus|Canguru=kangaroo|Coelho=rabbit|Tubarão=shark|Águia=eagle|Urso=bear|Borboleta=butterfly|Cavalo=horse|Macaco=monkey|Jacaré=alligator|Arara=macaw|Lobo=wolf|Cobra=snake|Ouriço=hedgehog|Lontra=otter|Sapo=frog|Preguiça=sloth|Tigre=tiger|Zebra=zebra|Rinoceronte=rhinoceros|Camelo=camel|Vaca=cow|Porco=pig|Ovelha=sheep|Cabra=goat|Galo=rooster|Pato=duck|Cisne=swan|Flamingo=flamingo|Pavão=peacock|Baleia=whale|Foca=seal|Caranguejo=crab|Lagosta=lobster|Abelha=bee|Formiga=ant|Morcego=bat|Coala=koala|Onça=jaguar|Esquilo=squirrel|Gorila=gorilla|Veado=deer|Orangotango=orangutan|Dromedário=dromedary|Javali=wild boar|Texugo=badger|Gambá=skunk|Castor=beaver|Peru=turkey bird|Pomba=dove|Dodô=dodo|Baiacu=pufferfish|Peixe=fish|Lula=squid|Caracol=snail|Escorpião=scorpion|Aranha=spider|Grilo=cricket insect|Joaninha=ladybug|Lagarto=lizard|Dragão=komodo dragon|T-Rex=dinosaur|Brontossauro=dinosaur|Bisão=bison|Rato=mouse|Hamster=hamster|Lhama=llama|Poodle=poodle|Gato preto=black cat|Tigre-de-bengala=bengal tiger|Maçã=apple|Banana=banana|Uva=grapes|Morango=strawberry|Melancia=watermelon|Abacaxi=pineapple|Manga=mango|Pêssego=peach|Laranja=orange fruit|Kiwi=kiwi fruit|Cereja=cherry|Limão=lemon|Coco=coconut|Pera=pear|Mirtilo=blueberry|Melão=melon|Abacate=avocado|Tomate=tomato|Maçã verde=green apple|Limão siciliano=lemon|Acerola=acerola|Açaí=acai|Goiaba=guava|Caju=cashew fruit|Jabuticaba=jabuticaba|Maracujá=passion fruit|Pitanga=pitanga|Graviola=soursop|Cupuaçu=cupuacu|Jaca=jackfruit|Lichia=lychee|Framboesa=raspberry|Amora=blackberry|Figo=fig|Romã=pomegranate|Tamarindo=tamarind|Carambola=star fruit|Pitaya=dragon fruit|Caqui=persimmon|Ameixa=plum|Damasco=apricot|Tangerina=tangerine|Mexerica=mandarin|Banana-prata=banana|Uva verde=green grapes|Nectarina=nectarine|Cajá=yellow mombin|Mamão=papaya|Maçã gala=red apple|Maçã fuji=apple|Pera williams=pear|Manga rosa=mango|Abacaxi pérola=pineapple|Melão cantaloupe=cantaloupe|Morango silvestre=wild strawberry|Azeitona=olive|Laranja-lima=orange|Limão taiti=lime|Manga espada=mango|Kiwi dourado=golden kiwi|Uva passa=raisins|Maçã do amor=candy apple|Água de coco=coconut water|Fruta-do-conde=sugar apple|Cereja do bolo=cherry cake|Morango do amor=chocolate strawberry|Banana split=banana split|Piña colada=pina colada|Melancia sem semente=watermelon|Pizza=pizza|Hambúrguer=hamburger|Sushi=sushi|Macarrão=pasta|Taco=tacos|Batata frita=french fries|Chocolate=chocolate|Sorvete=ice cream|Salada=salad|Frango frito=fried chicken|Panqueca=pancakes|Donut=donut|Pastel=fried pastry|Bolo=cake|Pipoca=popcorn|Sanduíche=sandwich|Cachorro-quente=hot dog|Curry=curry|Croissant=croissant|Lámen=ramen|Queijo=cheese|Bacon=bacon|Biscoito=cookies|Feijoada=feijoada|Arroz=rice|Bife=steak|Churrasco=barbecue|Coxinha=chicken croquette|Brigadeiro=chocolate truffle|Pão de queijo=cheese bread|Tapioca=tapioca|Lasanha=lasagna|Estrogonofe=stroganoff|Omelete=omelette|Pudim=flan|Torta=pie|Cupcake=cupcake|Waffle=waffle|Sopa=soup|Kebab=kebab|Burrito=burrito|Nachos=nachos|Temaki=sushi roll|Empada=pie|Paçoca=peanut candy|Milkshake=milkshake|Refrigerante=soda|Suco=juice|Café=coffee|Pão francês=bread|Camarão=shrimp|Espetinho=skewers|Purê=mashed potatoes|Cenoura=carrot|Brócolis=broccoli|Strogonoff de cogumelo=mushroom|Batata-doce=sweet potato|Milho=corn|Ovo cozido=boiled egg|Mel=honey|Pirulito=lollipop|Mochi=mochi|Onigiri=onigiri|Marmita=lunch box|Bolo de lua=mooncake|Raspadinha=shaved ice|Picolé=popsicle|Biscoito da sorte=fortune cookie|Pão sírio=pita bread|Pretzel=pretzel|Bagel=bagel|Falafel=falafel|Enlatados=canned food|Molho de tomate=tomato sauce|Alho=garlic|Cebola=onion|Pimenta=chili pepper|Pepino=cucumber|Berinjela=eggplant|Futebol=soccer|Basquete=basketball|Tênis=tennis|Vôlei=volleyball|Natação=swimming|Futebol americano=american football|Boxe=boxing|Automobilismo=motorsport|Tênis de mesa=table tennis|Patinação=ice skating|Musculação=weightlifting|Ciclismo=cycling|Rúgbi=rugby|Beisebol=baseball|Judô=judo|Skate=skateboard|Surfe=surfing|Dardos=darts|Arco e flecha=archery|Golfe=golf|Handebol=handball|Hóquei=hockey|Esqui=skiing|Snowboard=snowboarding|Ginástica=gymnastics|Atletismo=athletics track|Maratona=marathon|Salto com vara=pole vault|Futsal=futsal|MMA=mma fighting|Jiu-jitsu=jiu jitsu|Karatê=karate|Taekwondo=taekwondo|Capoeira=capoeira|Esgrima=fencing|Remo=rowing|Canoagem=canoeing|Vela=sailing|Mergulho=scuba diving|Escalada=rock climbing|Parkour=parkour|Boliche=bowling|Sinuca=snooker|Xadrez=chess|E-sports=esports gaming|Badminton=badminton|Polo aquático=water polo|Críquete=cricket sport|Pesca=fishing|Equitação=horse riding|Triatlo=triathlon|Crossfit=crossfit|Yoga=yoga|Vôlei de praia=beach volleyball|Futevôlei=footvolley|Peteca=shuttlecock|Patins=roller skates|Tiro com arco=archery|Tiro esportivo=shooting sport|Minigolfe=mini golf|Padel=padel|Beach tennis=beach tennis|Mountain bike=mountain biking|Trenó=sled|Curling=curling|Snorkel=snorkeling|Paraquedismo=skydiving|Parapente=paragliding|Jet ski=jet ski|Motocross=motocross|Fórmula 1=formula 1|Boulder=bouldering|Frisbee=frisbee|Bumerangue=boomerang|Corrida de rua=running|Paralimpíadas=paralympic".split("|").map(x => x.split("=")));   // nome em inglês: a Pixabay acerta bem mais assim
const TL_CAT = { animais: "animals", comidas: "food", frutas: "food", esportes: "sports" };
const TL_Q = { animais: "animal", materias: "disciplina escolar", comidas: "comida", desenhos: "desenho animado", personagens: "personagem", esportes: "esporte", frutas: "fruta" };
const tlUrlOk = v => typeof v === "string" && /^https:\/\/[a-z0-9]+\.supabase\.co\/storage\/v1\/object\/public\/tier-fotos\/[a-z0-9-]+\.jpg$/.test(v);
const tlUid = () => Math.random().toString(36).slice(2, 9);
const tlImgOk = v => typeof v === "string" && /^data:image\/(jpeg|png|webp|gif);base64,/.test(v);
const tlList = () => tl.lists.find(l => l.id === tl.cur);
const tlTheme = d => TL_THEMES[d.theme] || TL_THEMES.escuro;
function tlParse(str, f) {
  return str.split("|").map(s => s.trim()).filter(Boolean).map(s => {
    const m = s.match(/^(\p{Extended_Pictographic}[\u{FE0F}\u{200D}\p{Extended_Pictographic}]*)\s+(.*)$/u);
    return m ? { id: tlUid(), t: "emoji", v: m[1], n: m[2].slice(0, 30), row: null, f: f ? 1 : 0, e: TL_EN[m[2].trim()] || "" } : { id: tlUid(), t: "text", v: s.slice(0, 30), n: "", row: null, f: f ? 1 : 0 };
  });
}
const tlRowsFor = th => ["S", "A", "B", "C", "D"].map((n, i) => ({ id: tlUid(), n, c: th.pal[i] }));

async function tlLoad(force) {
  if (!sb || !user || tl.loading || (tl.loaded && !force)) return;
  tl.loading = true;
  const { data, error } = await sb.from("custom_tiers").select("id,title,data,updated_at").order("updated_at", { ascending: false });
  tl.loading = false;
  if (error) { toast("Não foi possível carregar suas tier lists."); tl.loaded = true; return }
  tl.lists = (data || []).map(r => ({ id: r.id, title: r.title, d: normalize(r.data) })); tl.loaded = true;
  function normalize(d) { d = d && typeof d === "object" ? d : {}; const items = Array.isArray(d.items) ? d.items.slice(0, TL_MAX_ITEMS) : []; const tp = TL_TPL.find(t => t.id === d.tpl);
    if (tp && !tp.np) for (const i of items) if (i.t === "emoji") { if (d.pv !== 2) { i.u = null; i.s = 0; i.f = 1; i.e = TL_EN[i.n] || "" } else if (i.s === undefined && !i.u) i.f = 1 }
    return { theme: TL_THEMES[d.theme] ? d.theme : "escuro", tpl: d.tpl || "", qs: d.qs !== undefined ? d.qs : (TL_Q[d.tpl] || ""), pv: 2, cat: TL_CAT[d.tpl] || "", more: !!d.more, rows: Array.isArray(d.rows) && d.rows.length ? d.rows.slice(0, 12) : tlRowsFor(TL_THEMES.escuro), items } }
  if (tab === "tier") renderTier();
}
function tlSaveSoon() { clearTimeout(tl.timer); tl.timer = setTimeout(tlSaveNow, 800) }
async function tlSaveNow() {
  clearTimeout(tl.timer); const l = tlList(); if (!l || !sb) return;
  const { error } = await sb.from("custom_tiers").update({ title: l.title, data: l.d, updated_at: new Date().toISOString() }).eq("id", l.id);
  if (error) toast("Não consegui salvar agora. Tente de novo em instantes.");
}
window.addEventListener("pagehide", () => { if (tl.timer) tlSaveNow() });

/* chamado no começo de renderTier(); devolve true quando a lista personalizada está na tela */
function tlHook() {
  const sec = $("#tier"); if (!sec) return false;
  if (tl.uid !== (user && user.id)) tl = { loaded: false, loading: false, lists: [], cur: null, sel: null, drag: null, timer: null, busy: false, uid: user && user.id };
  if (!tl.loaded) tlLoad();
  const custom = !!tl.cur && !!tlList(); if (!custom) tl.cur = null;
  const bar = $("#tl-bar");
  bar.innerHTML = `<button class="chip" data-tl="go:" aria-pressed="${!custom}">🎮 Jogos</button>` +
    tl.lists.map(l => `<button class="chip" data-tl="go:${l.id}" aria-pressed="${l.id === tl.cur}">${esc(l.title)}</button>`).join("") +
    `<button class="btn sm tl-create" data-tl="new">${ic("plus")}Criar tierlist personalizada</button>`;
  for (const s of [".tier-btns", ".sel-hint", ".tier-wrap"]) { const e = sec.querySelector(s); if (e) e.hidden = custom || (s === ".sel-hint" ? true : false) }
  const sub = sec.querySelector(".sec-head .muted"); if (sub) sub.textContent = custom ? "Toque num item e depois na linha (ou arraste). Tudo é salvo sozinho na sua conta." : "Arraste um jogo para uma linha. No celular, toque no jogo e depois na linha.";
  if (!custom) { const h = sec.querySelector(".sec-head .h"); if (h) h.textContent = "Tier List"; const hint = sec.querySelector(".sel-hint"); hint.hidden = !selected }
  $("#tl-view").hidden = !custom;
  if (!custom) return false;
  const h = sec.querySelector(".sec-head .h"); if (h) h.textContent = tlList().title;
  tlRender(); return true;
}
const tlTile = (it, sel) => {
  const face = it.t === "img" && tlImgOk(it.v) ? `<img src="${it.v}" alt="" draggable="false">` : TL_MODELOS && it.u && tlUrlOk(it.u) ? `<img src="${esc(it.u)}" alt="" draggable="false" crossorigin="anonymous" referrerpolicy="no-referrer" loading="lazy" data-fb="${esc(it.v)}" data-fid="${it.id}">` : `<span class="tl-f ${it.t}">${esc(it.v)}</span>`;
  return `<div class="tlw"><button class="tli" draggable="true" data-ti="${it.id}" aria-pressed="${sel === it.id}" title="${esc(it.n || it.v)}">${face}</button>${it.n && it.t !== "text" ? `<span class="tln">${esc(it.n)}</span>` : ""}</div>`;
};
function tlRender() {
  const l = tlList(), d = l.d, th = tlTheme(d), v = $("#tl-view");
  const rows = d.rows.map(r => `<div class="tlrow"><div class="tllab" style="background:${esc(r.c)}"><span>${esc(r.n)}</span></div><div class="tlz" data-row="${r.id}">${d.items.filter(i => i.row === r.id).map(i => tlTile(i, tl.sel)).join("") || `<span class="zhint">Solte aqui</span>`}</div></div>`).join("");
  const pool = d.items.filter(i => !i.row || !d.rows.find(r => r.id === i.row));
  const tpl = TL_TPL.find(t => t.id === d.tpl);
  const left = tpl && !d.more ? tpl.more.split("|").length : 0;
  v.innerHTML = `<div class="tl-tools">
      <button class="btn" data-tl="add">${ic("image")}Adicionar fotos / itens</button>
      ${TL_MODELOS && tpl && !d.more ? `<button class="btn ghost" data-tl="more">${ic("plus")}Mais opções de ${esc(tpl.n.toLowerCase())} (+${left})</button>` : ""}
      ${TL_MODELOS ? `<button class="btn ghost" data-tl="photos">${ic("camera")}Buscar fotos</button>` : ""}
      <button class="btn ghost" data-tl="rows">${ic("layers")}Linhas</button>
      <select id="tl-theme" aria-label="Tema">${Object.entries(TL_THEMES).map(([k, t]) => `<option value="${k}"${k === d.theme ? " selected" : ""}>Tema: ${t.n}</option>`).join("")}</select>
      <button class="btn ghost" data-tl="ren">${ic("pencil")}Renomear</button>
      <button class="btn ghost" data-tl="img">${ic("download")}Salvar imagem</button>
      <button class="btn ghost warn" data-tl="del">${ic("trash")}Excluir</button></div>
    ${tl.sel ? `<div class="tl-sel"><b>Item selecionado.</b> Toque numa linha para colocar.<button class="chip" data-tl="unrank">Tirar da tier</button><button class="chip" data-tl="cap">Legenda</button>${TL_MODELOS ? `<button class="chip" data-tl="swap">Trocar foto</button>` : ""}<button class="chip warn" data-tl="rm">${ic("trash")}Excluir item</button></div>` : ""}
    <div class="tl-wrap"><div class="tl-board" style="--tlbg:${th.bg};--tlzone:${th.zone};--tlfg:${th.fg}"><div class="tl-title">${esc(l.title)}</div>${rows}</div>
    <div class="pool"><h3 class="h3">Itens para classificar · ${pool.length}</h3><div class="panel tlz tlpool" data-row="">${pool.map(i => tlTile(i, tl.sel)).join("") || `<div class="meta" style="padding:8px">${d.items.length ? "Tudo classificado! 🎉" : "Comece adicionando fotos, emojis ou textos."}</div>`}</div>${TL_MODELOS && d.items.some(i => i.u) ? `<p class="muted sl-note">Fotos: Pixabay</p>` : ""}</div></div>`;
  tlPhotos();
}

/* ---------- ações ---------- */
function tlPlace(id, rowId, beforeId) {
  const d = tlList().d, it = d.items.find(i => i.id === id); if (!it) return;
  d.items = d.items.filter(i => i.id !== id); it.row = rowId || null;
  const bi = beforeId ? d.items.findIndex(i => i.id === beforeId) : -1;
  if (bi >= 0) d.items.splice(bi, 0, it); else d.items.push(it);
  tl.sel = null; tlRender(); tlSaveSoon();
}
async function tlCreate(title, tplId) {
  if (tl.busy) return; tl.busy = true;
  const th = TL_THEMES.escuro, tpl = TL_TPL.find(t => t.id === tplId);
  const d = { pv: 2, cat: tpl ? TL_CAT[tpl.id] || "" : "", theme: "escuro", tpl: tpl ? tpl.id : "", qs: tpl ? TL_Q[tpl.id] : "", more: false, rows: tlRowsFor(th), items: tpl ? tlParse(tpl.items, !tpl.np) : [] };
  const { data, error } = await sb.from("custom_tiers").insert({ title, data: d }).select("id,title,data").single();
  tl.busy = false;
  if (error || !data) { toast(error && /row-level|policy/i.test(error.message) ? `Limite de ${TL_MAX_LISTS} tier lists atingido.` : "Não foi possível criar a tier list."); return }
  tl.lists.unshift({ id: data.id, title: data.title, d }); tl.cur = data.id; tl.sel = null; closeModal(); renderTier(); toast("Tier list criada!");
}
function tlNewOpen() {
  if (tl.lists.length >= TL_MAX_LISTS) { toast(`Limite de ${TL_MAX_LISTS} tier lists atingido.`); return }
  modalShell(`<h2>Criar tierlist personalizada</h2><p class="sub">Escolha um modelo pronto ou comece em branco. Depois você coloca as fotos e itens que quiser.</p>
    <form id="tl-new"><label class="fld"><span>Nome da tier list</span><input type="text" id="tl-name" maxlength="60" placeholder="Ex.: Melhores comidas" required></label>
    ${TL_MODELOS ? `<div class="tl-tpls" role="radiogroup" aria-label="Modelo"><label class="tl-tpl"><input type="radio" name="tpl" value="" checked><span><b>✨ Em branco</b><small>Só suas fotos e itens</small></span></label>
    ${TL_TPL.map(t => `<label class="tl-tpl"><input type="radio" name="tpl" value="${t.id}"><span><b>${t.i} ${esc(t.n)}</b><small>${t.items.split("|").length} itens + ${t.more.split("|").length} extras</small></span></label>`).join("")}</div>` : ""}
    <div class="acts"><button class="btn" type="submit">Criar</button></div></form>`, true);
  setTimeout(() => { const i = $("#tl-name"); if (i) i.focus() }, 50);
}
function tlAddOpen() {
  modalShell(`<h2>Adicionar itens</h2><p class="sub">Escolha várias fotos da galeria do aparelho e/ou digite itens (um por linha). Um emoji no começo vira a "foto": <i>🍕 Pizza</i>.</p>
    <form id="tl-add"><label class="fld"><span>Fotos</span><input type="file" id="tl-files" accept="image/*" multiple></label>
    <label class="fld"><span>Textos ou emojis (um por linha)</span><textarea id="tl-txt" rows="5" maxlength="2000" placeholder="🍕 Pizza&#10;Meu professor favorito&#10;🎮 Zelda"></textarea></label>
    <label class="tl-chk"${TL_MODELOS ? "" : " hidden"}><input type="checkbox" id="tl-auto"${TL_MODELOS ? " checked" : ""}> Buscar foto automaticamente (Pixabay) para os textos/emojis</label>
    <div class="acts"><button class="btn" type="submit" id="tl-addgo">Adicionar</button></div></form>`);
}
function tlResize(file, px = 180) {
  return new Promise(ok => {
    const u = URL.createObjectURL(file), im = new Image();
    im.onload = () => { const c = document.createElement("canvas"); c.width = c.height = px; const x = c.getContext("2d"), s = Math.min(im.width, im.height);
      x.drawImage(im, (im.width - s) / 2, (im.height - s) / 2, s, s, 0, 0, px, px); URL.revokeObjectURL(u); ok(c.toDataURL("image/jpeg", 0.8)) };
    im.onerror = () => { URL.revokeObjectURL(u); ok(null) }; im.src = u;
  });
}
async function tlAddSubmit() {
  const l = tlList(); if (!l) return; const d = l.d, files = [...($("#tl-files").files || [])], txt = $("#tl-txt").value;
  const room = TL_MAX_ITEMS - d.items.length; if (room <= 0) { toast(`Máximo de ${TL_MAX_ITEMS} itens por lista.`); return }
  const btn = $("#tl-addgo"); btn.disabled = true; btn.textContent = "Adicionando…";
  const add = []; for (const t of txt.split("\n")) { const p = tlParse(t.replace(/\|/g, " "), TL_MODELOS && $("#tl-auto").checked); add.push(...p) }
  for (const f of files) { if (add.length >= room) break; const v = await tlResize(f); if (v) add.push({ id: tlUid(), t: "img", v, n: f.name.replace(/\.[^.]+$/, "").slice(0, 30), row: null }) }
  const cut = add.length > room; d.items.push(...add.slice(0, room));
  closeModal(); tlRender(); tlSaveSoon(); toast(cut ? `Adicionei ${room} itens (limite da lista).` : add.length ? `${add.length} item(ns) adicionado(s).` : "Nada para adicionar.");
}
function tlRowsOpen() {
  const d = tlList().d;
  modalShell(`<h2>Linhas da tier list</h2><p class="sub">Mude nome e cor, reordene, adicione ou remova linhas (máx. 12).</p><form id="tl-rows"><div id="tl-rl">${d.rows.map(tlRowEd).join("")}</div>
    <div class="acts"><button class="btn ghost" type="button" data-tl="rowadd">${ic("plus")}Adicionar linha</button><button class="btn" type="submit">Salvar</button></div></form>`);
}
const tlRowEd = r => `<div class="tl-re" data-rid="${r.id}"><input type="color" value="${/^#[0-9a-f]{6}$/i.test(r.c) ? r.c : "#888888"}" aria-label="Cor"><input type="text" maxlength="24" value="${esc(r.n)}" aria-label="Nome da linha"><button type="button" class="iconbtn" data-tl="rowup" aria-label="Subir">▲</button><button type="button" class="iconbtn" data-tl="rowdn" aria-label="Descer">▼</button><button type="button" class="iconbtn" data-tl="rowrm" aria-label="Remover linha">${ic("trash")}</button></div>`;
function tlRowsSave() {
  const l = tlList(), d = l.d, rows = [...$$("#tl-rl .tl-re")].map(e => ({ id: e.dataset.rid, n: e.querySelector("input[type=text]").value.trim().slice(0, 24) || "—", c: e.querySelector("input[type=color]").value }));
  if (!rows.length) { toast("Mantenha pelo menos uma linha."); return }
  d.rows = rows; for (const i of d.items) if (i.row && !rows.find(r => r.id === i.row)) i.row = null;
  closeModal(); tlRender(); tlSaveSoon();
}
async function tlExport() {
  const l = tlList(); if (!l) return; const d = l.d, th = tlTheme(d), W = 1000, LAB = 120, T = 92, G = 8, PAD = 20, per = Math.floor((W - LAB - PAD * 2 - G) / (T + G));
  const imgs = {}; await Promise.all(d.items.filter(i => (i.t === "img" && tlImgOk(i.v)) || (i.u && tlUrlOk(i.u))).map(i => new Promise(ok => { const im = new Image(); im.crossOrigin = "anonymous"; im.onload = () => { imgs[i.id] = im; ok() }; im.onerror = ok; im.src = i.t === "img" ? i.v : i.u })));
  const rows = d.rows.map(r => ({ r, list: d.items.filter(i => i.row === r.id) })), rh = x => Math.max(T + G * 2 + 10, Math.ceil(x.list.length / per) * (T + G + 14) + G + 10);
  const H = 110 + rows.reduce((a, x) => a + rh(x) + 6, 0) + 50, c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d");
  x.fillStyle = th.bg; x.fillRect(0, 0, W, H); x.fillStyle = th.fg; x.font = "700 40px system-ui,sans-serif"; x.textBaseline = "middle"; x.textAlign = "left"; x.fillText(l.title.slice(0, 40), PAD, 55);
  let y = 100;
  for (const { r, list } of rows) {
    const h = rh({ list }); x.fillStyle = th.zone; x.fillRect(PAD, y, W - PAD * 2, h); x.fillStyle = r.c; x.fillRect(PAD, y, LAB, h);
    x.fillStyle = "#121A33"; x.textAlign = "center"; x.font = `700 ${r.n.length > 8 ? 20 : r.n.length > 4 ? 28 : 42}px system-ui,sans-serif`; x.fillText(r.n.slice(0, 24), PAD + LAB / 2, y + h / 2, LAB - 12);
    list.forEach((it, k) => {
      const cx = PAD + LAB + G + (k % per) * (T + G), cy = y + G + Math.floor(k / per) * (T + G + 14);
      x.save(); x.beginPath(); x.roundRect ? x.roundRect(cx, cy, T, T, 10) : x.rect(cx, cy, T, T); x.clip();
      if (imgs[it.id]) { const im = imgs[it.id], q = Math.min(im.width, im.height); x.drawImage(im, (im.width - q) / 2, (im.height - q) / 2, q, q, cx, cy, T, T) }
      else { x.fillStyle = "rgba(127,127,127,.25)"; x.fillRect(cx, cy, T, T); x.fillStyle = th.fg; x.textAlign = "center"; x.font = it.t === "emoji" ? "52px system-ui,'Apple Color Emoji','Noto Color Emoji',sans-serif" : "600 14px system-ui,sans-serif"; x.fillText(it.v, cx + T / 2, cy + T / 2, T - 8) }
      x.restore();
      if (it.n && it.t !== "text") { x.fillStyle = th.fg; x.textAlign = "center"; x.font = "11px system-ui,sans-serif"; x.fillText(it.n, cx + T / 2, cy + T + 8, T) }
    });
    y += h + 6;
  }
  x.fillStyle = th.fg; x.globalAlpha = .6; x.font = "14px system-ui,sans-serif"; x.textAlign = "left"; x.fillText(`@${typeof uname === "function" ? uname() : ""} · Jogos Enzola`, PAD, H - 22); x.globalAlpha = 1;
  const blob = await new Promise(ok => c.toBlob(ok, "image/png"));
  if (!(await shareOrDownload(blob, `tier-${l.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 30) || "lista"}.png`, l.title))) toast("Imagem salva.");
}

/* ---------- eventos ---------- */
document.addEventListener("click", async e => {
  const b = e.target.closest("[data-tl], #tl-view [data-ti]"); if (!b) return;
  if (b.dataset.ti) { tl.sel = tl.sel === b.dataset.ti ? null : b.dataset.ti; tlRender(); return }
  const [a, v] = b.dataset.tl.split(":"), l = tlList(), d = l && l.d;
  if (a === "go") { await tlSaveNow(); tl.cur = v || null; tl.sel = null; renderTier() }
  else if (a === "new") tlNewOpen();
  else if (a === "add") tlAddOpen();
  else if (a === "more") { const t = TL_TPL.find(x => x.id === d.tpl); if (t) { const room = TL_MAX_ITEMS - d.items.length; const have = new Set(d.items.map(i => i.v + "|" + i.n)); d.items.push(...tlParse(t.more, !t.np).filter(i => !have.has(i.v + "|" + i.n)).slice(0, room)); d.more = true; tlRender(); tlSaveSoon(); toast("Mais opções adicionadas!") } }
  else if (a === "photos") { let n = 0; for (const i of d.items) if (!i.u && i.t !== "img") { i.f = 1; i.s = 0; n++ } if (!n) toast("Todos os itens já têm foto."); else { toast("Buscando fotos…"); tlPhotos() } }
  else if (a === "swap") { const it = d.items.find(i => i.id === tl.sel); if (it) { const q = prompt("O que buscar para este item? (ex.: hippopotamus)", it.n || it.v); if (q && q.trim()) { toast("Buscando…"); const u = await tlSearchPhoto(q.trim(), true); if (u) { it.u = u; it.s = 1; tlRender(); tlSaveSoon() } else toast("Não achei foto para essa busca.") } } }
  else if (a === "rows") tlRowsOpen();
  else if (a === "rowadd") { const box = $("#tl-rl"); if (box.children.length >= 12) return; box.insertAdjacentHTML("beforeend", tlRowEd({ id: tlUid(), n: "Nova", c: TL_COLORS[box.children.length % TL_COLORS.length] })) }
  else if (a === "rowrm") b.closest(".tl-re").remove();
  else if (a === "rowup") { const r = b.closest(".tl-re"); if (r.previousElementSibling) r.parentNode.insertBefore(r, r.previousElementSibling) }
  else if (a === "rowdn") { const r = b.closest(".tl-re"); if (r.nextElementSibling) r.parentNode.insertBefore(r.nextElementSibling, r) }
  else if (a === "ren") { const n = (prompt("Novo nome da tier list:", l.title) || "").trim().slice(0, 60); if (n) { l.title = n; renderTier(); tlSaveSoon() } }
  else if (a === "img") { b.disabled = true; try { await tlExport() } catch (x) { toast("Não consegui gerar a imagem.") } b.disabled = false }
  else if (a === "del") { if (!b.dataset.sure) { b.dataset.sure = 1; b.classList.add("sure"); toast("Toque de novo para excluir esta tier list."); return }
    const { error } = await sb.from("custom_tiers").delete().eq("id", l.id); if (error) { toast("Não foi possível excluir."); return }
    tl.lists = tl.lists.filter(x => x.id !== l.id); tl.cur = null; renderTier(); toast("Tier list excluída.") }
  else if (a === "unrank") tlPlace(tl.sel, null);
  else if (a === "rm") { d.items = d.items.filter(i => i.id !== tl.sel); tl.sel = null; tlRender(); tlSaveSoon() }
  else if (a === "cap") { const it = d.items.find(i => i.id === tl.sel); if (it) { const n = prompt("Legenda do item:", it.n || ""); if (n !== null) { it.n = n.trim().slice(0, 30); tlRender(); tlSaveSoon() } } }
});
document.addEventListener("click", e => {   // toque numa linha com um item selecionado
  const z = e.target.closest("#tl-view .tlz"); if (!z || !tl.sel || e.target.closest("[data-ti]")) return;
  tlPlace(tl.sel, z.dataset.row || null);
});
document.addEventListener("change", e => { if (e.target.id === "tl-theme") { const d = tlList().d; d.theme = e.target.value; const pal = TL_THEMES[d.theme].pal; d.rows.forEach((r, i) => r.c = pal[i % pal.length]); tlRender(); tlSaveSoon() } });
document.addEventListener("submit", e => {
  if (e.target.id === "tl-new") { e.preventDefault(); tlCreate($("#tl-name").value.trim().slice(0, 60), (e.target.querySelector("input[name=tpl]:checked") || {}).value || "") }
  else if (e.target.id === "tl-add") { e.preventDefault(); tlAddSubmit() }
  else if (e.target.id === "tl-rows") { e.preventDefault(); tlRowsSave() }
});
document.addEventListener("dragstart", e => { const b = e.target.closest && e.target.closest("#tl-view [data-ti]"); if (b) { tl.drag = b.dataset.ti; e.dataTransfer.setData("text/plain", tl.drag); e.dataTransfer.effectAllowed = "move" } });
document.addEventListener("dragover", e => { const z = e.target.closest && e.target.closest("#tl-view .tlz"); if (z && tl.drag) { e.preventDefault(); for (const o of $$(".tlz.over")) if (o !== z) o.classList.remove("over"); z.classList.add("over") } });
document.addEventListener("dragleave", e => { const z = e.target.closest && e.target.closest(".tlz"); if (z && !z.contains(e.relatedTarget)) z.classList.remove("over") });
document.addEventListener("drop", e => { const z = e.target.closest && e.target.closest("#tl-view .tlz"); if (!z || !tl.drag) return; e.preventDefault(); const bf = e.target.closest("[data-ti]"); tlPlace(tl.drag, z.dataset.row || null, bf && bf.dataset.ti !== tl.drag ? bf.dataset.ti : null); tl.drag = null });
document.addEventListener("dragend", () => { tl.drag = null; for (const o of $$(".tlz.over")) o.classList.remove("over") });

/* ---------- fotos automáticas (Wikipédia / Wikimedia Commons, buscadas no navegador) ---------- */
async function tlSearchPhoto(q, keep, lang, cat) {
  try {
    const j = await api("foto", { q, lang: lang || "pt", cat: cat || "" }); if (!j || j.retry || j.error) return keep ? null : { retry: true };
    return tlUrlOk(j.url) ? (keep ? j.url : { url: j.url }) : (keep ? null : {});
  } catch (e) { return keep ? null : { retry: true } }
}
async function tlPhotos() {
  if (!TL_MODELOS || tl.fetching) return; const l = tlList(); if (!l) return; const d = l.d;
  const todo = d.items.filter(i => i.f && !i.s && !i.u && i.t !== "img"); if (!todo.length) return;
  tl.fetching = true; let done = 0, found = 0, lastRender = 0;
  const worker = async () => {
    while (todo.length && tlList() === l) {
      const it = todo.shift(), q = it.e || it.n || it.v;
      const res = await tlSearchPhoto(q, false, it.e ? "en" : "pt", d.cat); it.f = 0; if (!res.retry) it.s = 1; if (res.url) { it.u = res.url; found++ } done++;
      if (Date.now() - lastRender > 700) { lastRender = Date.now(); if (tlList() === l) tlRenderKeep() }
    }
  };
  await Promise.all([worker(), worker(), worker(), worker()]);
  tl.fetching = false; if (tlList() === l) { tlRenderKeep(); tlSaveSoon(); if (found === 0 && done) toast("Não consegui buscar fotos agora (sem internet?). Os emojis continuam valendo.") }
}
function tlRenderKeep() { const y = window.scrollY; tlRender(); window.scrollTo(0, y) }
document.addEventListener("error", e => {
  const im = e.target; if (!im || im.tagName !== "IMG" || !im.dataset || !im.dataset.fid) return;
  const l = tlList(); const it = l && l.d.items.find(i => i.id === im.dataset.fid); if (it) { it.u = null; it.s = 1 }
  const sp = document.createElement("span"); sp.className = "tl-f emoji"; sp.textContent = im.dataset.fb || "?"; im.replaceWith(sp);
}, true);
