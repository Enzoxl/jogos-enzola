/* Jogos Enzola — tier lists personalizadas (qualquer tema, fotos próprias, modelos prontos com fotos da Pixabay). Tabela: custom_tiers */
const TL_MODELOS = true;   // modelos prontos + fotos automáticas (Pixabay, guardadas no bucket "tier-fotos" via função "enzola")
const TL_MAX_LISTS = 50, TL_MAX_ITEMS = 120;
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
  { id: "enzola", n: "Personagens do Enzola", i: "🦛", np: 1, loc: () => [["hipopotamo.webp", "Enzola"]].concat((typeof CAST === "undefined" ? [] : CAST).map(c => [`convite/${c[0]}.jpg`, c[1]]), [["x-padre", "Hulk Padre"], ["x-pato", "Pato Josefo"], ["x-hamster", "Hamster na câmera"], ["x-lagartixa", "Calango do Mica"]].map(c => [`cards/${c[0]}.webp`, c[1]]), [["festeiro", "Festeiro"], ["chef", "Chef"], ["fone", "DJ de fone"], ["pirata", "Pirata"], ["cauboi", "Caubói"], ["mago", "Mago"], ["cavalheiro", "Cavalheiro"], ["heroi", "Super-herói"], ["cruzeirense", "Enzola Cruzeirense"], ["rei", "Enzola King"], ["dourado", "Hipopótamo de ouro"], ["ff", "Enzola Free Fire"], ["ave", "Enzola Pássaro"], ["colecionador", "Colecionador"]].map(c => [`loja/h-${c[0]}.webp`, c[1]])), items: "", more: "" },
  { id: "jogos", n: "Jogos do site", i: "🎮", np: 1, items: "🟩 Termo|🧩 Quebra-cabeça|🐍 Cobra|🔢 2048|♟️ Xadrez|⚫ Damas|🚢 Batalha Naval|🃏 Truco|🃏 Duelo de Cartas|🛑 Stop|🎨 Desenha & Adivinha|🔎 Cadê o Enzola|🏇 Corrida de Hipopótamos|🗼 Torre de Hipopótamos|🏃 Enzola Runner|🏙️ Prefeito de Enzópolis|🏛️ Enzola Presidente|🗣️ Enzolingo|💰 Show do Enzolão|🧠 Memória|🎱 Bingo|🐦 Flappy|🐾 Bichinho|🚿 Lava-Jato do Enzola|🏠 Casa do Enzola", more: "" },
  { id: "filmes", n: "Filmes", i: "🎬", np: 1, items: "Vingadores: Ultimato|Homem-Aranha no Aranhaverso|Batman: O Cavaleiro das Trevas|Pantera Negra|Titanic|Avatar|O Rei Leão|Toy Story|Shrek|Divertida Mente|Procurando Nemo|Up: Altas Aventuras|Os Incríveis|Moana|Frozen|Viva: A Vida é uma Festa|Harry Potter e a Pedra Filosofal|O Senhor dos Anéis|Star Wars|Jurassic Park|De Volta para o Futuro|Matrix|Interestelar|A Origem|Velozes e Furiosos|Top Gun: Maverick|Barbie|Oppenheimer|Duna|John Wick|Forrest Gump|Cidade de Deus|Tropa de Elite|O Auto da Compadecida|Minha Mãe é uma Peça|Central do Brasil|Ainda Estou Aqui|Esqueceram de Mim|As Branquelas|Se Beber, Não Case", more: "Piratas do Caribe|Homem de Ferro|Coringa|Kung Fu Panda|Como Treinar o Seu Dragão|Monstros S.A.|Ratatouille|Wall-E|Carros|Meu Malvado Favorito|A Era do Gelo|Madagascar|E.T.|Gladiador|Rocky|Karatê Kid|Invocação do Mal|It: A Coisa|Corra!|Parasita" },
  { id: "times", n: "Times do Brasil", i: "⚽", np: 1, items: "Atlético-MG|Athletico-PR|Bahia|Botafogo|Bragantino|Ceará|Corinthians|Cruzeiro|Flamengo|Fluminense|Fortaleza|Grêmio|Internacional|Juventude|Mirassol|Palmeiras|Santos|São Paulo|Sport|Vasco|Vitória|América-MG|Coritiba|Goiás|Cuiabá|Chapecoense|Avaí|Criciúma|Ponte Preta|Guarani|Náutico|Santa Cruz|Paysandu|Remo|Vila Nova|Novorizontino|Operário-PR|CRB|Atlético-GO|Figueirense", more: "Portuguesa|Ituano|Botafogo-SP|Volta Redonda|ABC|América-RN|Sampaio Corrêa|Londrina|Paraná|Joinville|Brasil de Pelotas|Tombense|Ferroviária|Náutico-RR|Confiança" },
];
const tlTplN = t => t.loc ? t.loc().length : t.items.split("|").length;
/* onde a tier list personalizada aparece: na aba Jogos › Tier List (padrão) ou na ferramenta "Criador de Tier List" (tlHost) */
let tlHost = null;
const tlView = () => tlHost ? tlHost.view : $("#tl-view");
const tlRerender = () => tlHost ? tlHost.render() : renderTier();
let tl = { loaded: false, loading: false, lists: [], cur: null, sel: null, drag: null, timer: null, busy: false };
const TL_EN = Object.fromEntries("Cachorro=dog|Gato=cat|Leão=lion|Elefante=elephant|Pinguim=penguin|Raposa=fox|Panda=panda|Golfinho=dolphin|Girafa=giraffe|Tartaruga=turtle|Coruja=owl|Polvo=octopus|Hipopótamo=hippopotamus|Canguru=kangaroo|Coelho=rabbit|Tubarão=shark|Águia=eagle|Urso=bear|Borboleta=butterfly|Cavalo=horse|Macaco=monkey|Jacaré=alligator|Arara=macaw|Lobo=wolf|Cobra=snake|Ouriço=hedgehog|Lontra=otter|Sapo=frog|Preguiça=sloth|Tigre=tiger|Zebra=zebra|Rinoceronte=rhinoceros|Camelo=camel|Vaca=cow|Porco=pig|Ovelha=sheep|Cabra=goat|Galo=rooster|Pato=duck|Cisne=swan|Flamingo=flamingo|Pavão=peacock|Baleia=whale|Foca=seal|Caranguejo=crab|Lagosta=lobster|Abelha=bee|Formiga=ant|Morcego=bat|Coala=koala|Onça=jaguar|Esquilo=squirrel|Gorila=gorilla|Veado=deer|Orangotango=orangutan|Dromedário=dromedary|Javali=wild boar|Texugo=badger|Gambá=skunk|Castor=beaver|Peru=turkey bird|Pomba=dove|Dodô=dodo|Baiacu=pufferfish|Peixe=fish|Lula=squid|Caracol=snail|Escorpião=scorpion|Aranha=spider|Grilo=cricket insect|Joaninha=ladybug|Lagarto=lizard|Dragão=komodo dragon|T-Rex=dinosaur|Brontossauro=dinosaur|Bisão=bison|Rato=mouse|Hamster=hamster|Lhama=llama|Poodle=poodle|Gato preto=black cat|Tigre-de-bengala=bengal tiger|Maçã=apple|Banana=banana|Uva=grapes|Morango=strawberry|Melancia=watermelon|Abacaxi=pineapple|Manga=mango|Pêssego=peach|Laranja=orange fruit|Kiwi=kiwi fruit|Cereja=cherry|Limão=lemon|Coco=coconut|Pera=pear|Mirtilo=blueberry|Melão=melon|Abacate=avocado|Tomate=tomato|Maçã verde=green apple|Limão siciliano=lemon|Acerola=acerola|Açaí=acai|Goiaba=guava|Caju=cashew fruit|Jabuticaba=jabuticaba|Maracujá=passion fruit|Pitanga=pitanga|Graviola=soursop|Cupuaçu=cupuacu|Jaca=jackfruit|Lichia=lychee|Framboesa=raspberry|Amora=blackberry|Figo=fig|Romã=pomegranate|Tamarindo=tamarind|Carambola=star fruit|Pitaya=dragon fruit|Caqui=persimmon|Ameixa=plum|Damasco=apricot|Tangerina=tangerine|Mexerica=mandarin|Banana-prata=banana|Uva verde=green grapes|Nectarina=nectarine|Cajá=yellow mombin|Mamão=papaya|Maçã gala=red apple|Maçã fuji=apple|Pera williams=pear|Manga rosa=mango|Abacaxi pérola=pineapple|Melão cantaloupe=cantaloupe|Morango silvestre=wild strawberry|Azeitona=olive|Laranja-lima=orange|Limão taiti=lime|Manga espada=mango|Kiwi dourado=golden kiwi|Uva passa=raisins|Maçã do amor=candy apple|Água de coco=coconut water|Fruta-do-conde=sugar apple|Cereja do bolo=cherry cake|Morango do amor=chocolate strawberry|Banana split=banana split|Piña colada=pina colada|Melancia sem semente=watermelon|Pizza=pizza|Hambúrguer=hamburger|Sushi=sushi|Macarrão=pasta|Taco=tacos|Batata frita=french fries|Chocolate=chocolate|Sorvete=ice cream|Salada=salad|Frango frito=fried chicken|Panqueca=pancakes|Donut=donut|Pastel=fried pastry|Bolo=cake|Pipoca=popcorn|Sanduíche=sandwich|Cachorro-quente=hot dog|Curry=curry|Croissant=croissant|Lámen=ramen|Queijo=cheese|Bacon=bacon|Biscoito=cookies|Feijoada=feijoada|Arroz=rice|Bife=steak|Churrasco=barbecue|Coxinha=chicken croquette|Brigadeiro=chocolate truffle|Pão de queijo=cheese bread|Tapioca=tapioca|Lasanha=lasagna|Estrogonofe=stroganoff|Omelete=omelette|Pudim=flan|Torta=pie|Cupcake=cupcake|Waffle=waffle|Sopa=soup|Kebab=kebab|Burrito=burrito|Nachos=nachos|Temaki=sushi roll|Empada=pie|Paçoca=peanut candy|Milkshake=milkshake|Refrigerante=soda|Suco=juice|Café=coffee|Pão francês=bread|Camarão=shrimp|Espetinho=skewers|Purê=mashed potatoes|Cenoura=carrot|Brócolis=broccoli|Strogonoff de cogumelo=mushroom|Batata-doce=sweet potato|Milho=corn|Ovo cozido=boiled egg|Mel=honey|Pirulito=lollipop|Mochi=mochi|Onigiri=onigiri|Marmita=lunch box|Bolo de lua=mooncake|Raspadinha=shaved ice|Picolé=popsicle|Biscoito da sorte=fortune cookie|Pão sírio=pita bread|Pretzel=pretzel|Bagel=bagel|Falafel=falafel|Enlatados=canned food|Molho de tomate=tomato sauce|Alho=garlic|Cebola=onion|Pimenta=chili pepper|Pepino=cucumber|Berinjela=eggplant|Futebol=soccer|Basquete=basketball|Tênis=tennis|Vôlei=volleyball|Natação=swimming|Futebol americano=american football|Boxe=boxing|Automobilismo=motorsport|Tênis de mesa=table tennis|Patinação=ice skating|Musculação=weightlifting|Ciclismo=cycling|Rúgbi=rugby|Beisebol=baseball|Judô=judo|Skate=skateboard|Surfe=surfing|Dardos=darts|Arco e flecha=archery|Golfe=golf|Handebol=handball|Hóquei=hockey|Esqui=skiing|Snowboard=snowboarding|Ginástica=gymnastics|Atletismo=athletics track|Maratona=marathon|Salto com vara=pole vault|Futsal=futsal|MMA=mma fighting|Jiu-jitsu=jiu jitsu|Karatê=karate|Taekwondo=taekwondo|Capoeira=capoeira|Esgrima=fencing|Remo=rowing|Canoagem=canoeing|Vela=sailing|Mergulho=scuba diving|Escalada=rock climbing|Parkour=parkour|Boliche=bowling|Sinuca=snooker|Xadrez=chess|E-sports=esports gaming|Badminton=badminton|Polo aquático=water polo|Críquete=cricket sport|Pesca=fishing|Equitação=horse riding|Triatlo=triathlon|Crossfit=crossfit|Yoga=yoga|Vôlei de praia=beach volleyball|Futevôlei=footvolley|Peteca=shuttlecock|Patins=roller skates|Tiro com arco=archery|Tiro esportivo=shooting sport|Minigolfe=mini golf|Padel=padel|Beach tennis=beach tennis|Mountain bike=mountain biking|Trenó=sled|Curling=curling|Snorkel=snorkeling|Paraquedismo=skydiving|Parapente=paragliding|Jet ski=jet ski|Motocross=motocross|Fórmula 1=formula 1|Boulder=bouldering|Frisbee=frisbee|Bumerangue=boomerang|Corrida de rua=running|Paralimpíadas=paralympic".split("|").map(x => x.split("=")));   // nome em inglês: a Pixabay acerta bem mais assim
const TL_CAT = { animais: "animals", comidas: "food", frutas: "food", esportes: "sports" };
const TL_Q = { animais: "animal", materias: "disciplina escolar", comidas: "comida", desenhos: "desenho animado", personagens: "personagem", esportes: "esporte", frutas: "fruta" };
const tlUrlOk = v => typeof v === "string" && /^https:\/\/[a-z0-9]+\.supabase\.co\/storage\/v1\/object\/public\/tier-fotos\/[a-z0-9-]+\.jpg$/.test(v);
const tlLocOk = v => typeof v === "string" && (v === "hipopotamo.webp" || /^(convite|cards|loja)\/[a-z0-9-]+\.(webp|jpg)$/.test(v));   // imagens do próprio site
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
  if (tlHost) tlHost.render(); else if (tab === "tier") renderTier();
}
/* desfazer: guarda a posição de tudo antes de cada mudança (as fotos são só referências, não ocupam mais espaço) */
function tlSnap() { const l = tlList(); if (!l) return; if (l.g) { l.hist = (l.hist || []).concat([l.d.items.map(i => ({ ...i }))]).slice(-30); return } l.hist = (l.hist || []).concat([{ t: l.title, th: l.d.theme, more: l.d.more, rows: l.d.rows.map(r => ({ ...r })), items: l.d.items.map(i => ({ ...i })) }]).slice(-30) }
function tlUndo() { const l = tlList(), h = l && l.hist && l.hist.pop(); if (!h) return; if (l.g) l.d.items = h; else { l.title = h.t; Object.assign(l.d, { theme: h.th, more: h.more, rows: h.rows, items: h.items }) } tl.sel = null; tlRerender(); tlSaveSoon() }
function tlSaveSoon() { clearTimeout(tl.timer); tl.timer = setTimeout(tlSaveNow, 800) }
async function tlSaveNow() {
  clearTimeout(tl.timer); const l = tlList(); if (!l || !sb) return;
  if (l.g) { tl.timer = null; if (!l.d.items.some(i => i.row) && !l.meu) return; const { error } = await sb.rpc("tg_votar", { p_id: l.g, p_data: Object.fromEntries(l.d.items.map((i, k) => [i.id, i.row ? [i.row, k] : null]).filter(x => x[1])) }); if (error) toast("Não consegui salvar a sua lista agora."); else l.meu = true; return }
  tl.timer = null; const { error } = await sb.from("custom_tiers").update({ title: l.title, data: l.d, updated_at: new Date().toISOString() }).eq("id", l.id);
  if (error) toast("Não consegui salvar agora. Tente de novo em instantes.");
}
window.addEventListener("pagehide", () => { if (tl.timer) tlSaveNow() });

/* chamado no começo de renderTier(); devolve true quando a lista personalizada está na tela */
function tlHook() {
  /* as tier lists personalizadas agora ficam só em Ferramentas › Criador de Tier List; a aba Jogos › Tier List é só dos jogos */
  const bar = $("#tl-bar"); if (bar) { bar.innerHTML = ""; bar.hidden = true }
  const v = $("#tl-view"); if (v) v.hidden = true;
  return false;
}
const tlTile = (it, sel, ro) => {
  const face = it.t === "img" && tlImgOk(it.v) ? `<img src="${it.v}" alt="" draggable="false">` : it.t === "loc" && tlLocOk(it.v) ? `<img src="${esc(it.v)}" alt="" draggable="false" loading="lazy">` : TL_MODELOS && it.u && tlUrlOk(it.u) ? `<img src="${esc(it.u)}" alt="" draggable="false" crossorigin="anonymous" referrerpolicy="no-referrer" loading="lazy" data-fb="${esc(it.v)}" data-fid="${it.id}">` : `<span class="tl-f ${it.t === "emoji" ? "emoji" : "text"}" data-emo>${esc(it.v)}</span>`;
  const nm = it.t === "text" ? it.v : it.n || it.v;
  return `<div class="tlw"><button class="tli" ${ro ? "disabled" : `data-ti="${it.id}" aria-pressed="${sel === it.id}"`} title="${esc(nm)}" aria-label="${esc(nm)}">${face}</button>${it.n && it.t !== "text" ? `<span class="tln">${esc(it.n)}</span>` : ""}</div>`;
};
/* cor escura pede letra clara */
const tlEsc = h => { const m = /^#?([0-9a-f]{6})$/i.exec(h || ""); if (!m) return false; const n = parseInt(m[1], 16); return (n >> 16) * .299 + (n >> 8 & 255) * .587 + (n & 255) * .114 < 110 };
const tlLinhas = (d, f, ro) => d.rows.map(r => `<div class="tlrow"><div class="tllab${tlEsc(r.c) ? " cl" : ""}${r.n.length > 5 ? " gr" : ""}" lang="pt-BR" style="background:${esc(r.c)}"><span>${esc(r.n)}</span></div><div class="tlz" ${ro ? "" : `data-row="${r.id}"`}>${d.items.filter(i => i.row === r.id).map(i => tlTile(i, tl.sel, ro)).join("") || (ro ? "" : `<span class="zhint">${tl.sel ? "Toque para colocar aqui" : "Arraste para cá"}</span>`)}</div></div>`).join("");
function tlRender() {
  const l = tlList(), v = tlView(); if (!l || !v) return; const d = l.d, th = tlTheme(d), py = v.querySelector(".tlpool"), px = py ? py.scrollLeft : 0;
  const pool = d.items.filter(i => !i.row || !d.rows.find(r => r.id === i.row)), sel = tl.sel && d.items.find(i => i.id === tl.sel);
  v.innerHTML = `<div class="tl-tools">
      ${l.g ? "" : `<button class="btn" data-tl="add">${ic("plus")}Adicionar</button>`}
      <button class="btn ${l.g ? "" : "ghost"}" data-tl="img">${ic("image")}Salvar imagem</button>
      <button class="btn ghost tl-q" data-tl="undo" ${l.hist && l.hist.length ? "" : "disabled"} aria-label="Desfazer" title="Desfazer">↶</button>
      ${l.g ? "" : `<button class="btn ghost tl-q" data-tl="menu" aria-label="Mais opções" title="Mais opções">⋯</button>`}</div>
    <div class="tl-wrap"><div class="tl-board" style="--tlbg:${th.bg};--tlzone:${th.zone};--tlfg:${th.fg}"><div class="tl-title">${esc(l.title)}</div>${tlLinhas(d)}</div>
    <div class="pool"><div class="tl-ph"><b>${pool.length ? `${pool.length} para classificar` : d.items.length ? "Tudo classificado! 🎉" : "Nenhum item ainda"}</b>${sel ? `<span class="tl-sela">${sel.row ? `<button data-tl="unrank">Tirar da linha</button>` : ""}${l.g ? "" : `<button data-tl="cap">Legenda</button>${TL_MODELOS && sel.t !== "loc" ? `<button data-tl="swap">Trocar foto</button>` : ""}<button data-tl="rm">Excluir</button>`}</span>` : ""}</div>
      <div class="tlz tlpool" data-row="">${pool.map(i => tlTile(i, tl.sel)).join("") || (d.items.length ? "" : `<div class="meta" style="padding:8px">Toque em Adicionar para colocar fotos, emojis ou textos.</div>`)}</div>${TL_MODELOS && d.items.some(i => i.u) ? `<p class="muted sl-note">Fotos: Pixabay</p>` : ""}</div></div>`;
  const p2 = v.querySelector(".tlpool"); if (p2) p2.scrollLeft = px;
  if (!l.g) tlPhotos();
}
function tlMenu() {
  const l = tlList(); if (!l) return; const d = l.d, tpl = TL_TPL.find(t => t.id === d.tpl), left = tpl && tpl.more && !d.more ? tpl.more.split("|").length : 0, o = (a, i, n, k) => `<button class="${k || ""}" data-tl="${a}">${ic(i)}<span>${n}</span></button>`;
  modalShell(`<h2>${esc(l.title)}</h2><div class="tl-mn">${o("grupo", "users", "Montar com os amigos")}${o("ren", "pencil", "Renomear")}${o("rows", "layers", "Linhas: nomes, cores e ordem")}${left ? o("more", "plus", `Mais ${left} opções de ${esc(tpl.n.toLowerCase())}`) : ""}${TL_MODELOS && d.items.some(i => !i.u && i.t !== "img" && i.t !== "loc") ? o("photos", "camera", "Buscar fotos para os itens") : ""}</div>
    <label class="fld"><span>Tema</span><select id="tl-theme">${Object.entries(TL_THEMES).map(([k, t]) => `<option value="${k}"${k === d.theme ? " selected" : ""}>${t.n}</option>`).join("")}</select></label><div class="tl-mn">${o("del", "trash", "Excluir tier list", "warn")}</div>`);
}

/* ---------- ações ---------- */
function tlPlace(id, rowId, beforeId) {
  const d = tlList().d, it = d.items.find(i => i.id === id); if (!it) return; tlSnap();
  d.items = d.items.filter(i => i.id !== id); it.row = rowId || null;
  const bi = beforeId ? d.items.findIndex(i => i.id === beforeId) : -1;
  if (bi >= 0) d.items.splice(bi, 0, it); else d.items.push(it);
  tl.sel = null; tlRender(); tlSaveSoon();
}
async function tlCreate(title, tplId, itens) {
  if (tl.busy) return; tl.busy = true;
  const th = TL_THEMES.escuro, tpl = TL_TPL.find(t => t.id === tplId);
  const d = { pv: 2, cat: tpl ? TL_CAT[tpl.id] || "" : "", theme: "escuro", tpl: tpl ? tpl.id : "", qs: tpl ? TL_Q[tpl.id] : "", more: false, rows: tlRowsFor(th), items: tpl ? tpl.loc ? tpl.loc().map(([v, n]) => ({ id: tlUid(), t: "loc", v, n, row: null, f: 0 })) : tlParse(tpl.items, !tpl.np) : (itens || []).slice(0, TL_MAX_ITEMS).map(v => ({ id: tlUid(), t: "text", v: String(v).slice(0, 40), n: "", row: null, f: 0 })) };
  const { data, error } = await sb.from("custom_tiers").insert({ title, data: d }).select("id,title,data").single();
  tl.busy = false;
  if (error || !data) { toast(error && /recursion/i.test(error.message) ? "O servidor ainda não recebeu a correção das tier lists (arquivo ia.sql)." : error && /row-level/i.test(error.message) ? `Você já tem ${TL_MAX_LISTS} tier lists. Apague uma antiga para criar outra.` : "Não foi possível criar a tier list. Confira a internet e tente de novo."); return }
  tl.lists.unshift({ id: data.id, title: data.title, d }); tl.cur = data.id; tl.sel = null; closeModal(); tlRerender(); toast("Tier list criada!");
}
function tlNewOpen() {
  if (tl.lists.length >= TL_MAX_LISTS) { toast(`Você já tem ${TL_MAX_LISTS} tier lists. Apague uma antiga para criar outra.`); return }
  modalShell(`<h2>Criar tierlist personalizada</h2><p class="sub">Escolha um modelo pronto ou comece em branco. Depois você coloca as fotos e itens que quiser.</p>
    <form id="tl-new"><label class="fld"><span>Nome da tier list</span><input type="text" id="tl-name" maxlength="60" placeholder="Ex.: Melhores comidas" required></label>
    ${TL_MODELOS ? `<div class="tl-tpls" role="radiogroup" aria-label="Modelo"><label class="tl-tpl"><input type="radio" name="tpl" value="" checked><span><b>✨ Em branco</b><small>Só suas fotos e itens</small></span></label>
    ${TL_TPL.map(t => `<label class="tl-tpl"><input type="radio" name="tpl" value="${t.id}"><span><b>${t.i} ${esc(t.n)}</b><small>${tlTplN(t)} itens</small></span></label>`).join("")}</div>` : ""}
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
  tlSnap(); const btn = $("#tl-addgo"); btn.disabled = true; btn.textContent = "Adicionando…";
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
  tlSnap(); d.rows = rows; for (const i of d.items) if (i.row && !rows.find(r => r.id === i.row)) i.row = null;
  closeModal(); tlRender(); tlSaveSoon();
}
/* quebra um texto em linhas que cabem na largura */
function tlQuebra(x, t, w, max) { const L = []; let c = ""; for (let p of String(t).split(/\s+/)) { while (x.measureText(p).width > w && p.length > 1) { let k = p.length - 1; while (k > 1 && x.measureText(p.slice(0, k)).width > w) k--; if (c) { L.push(c); c = "" } L.push(p.slice(0, k)); p = p.slice(k) } const n = c ? c + " " + p : p; if (x.measureText(n).width > w && c) { L.push(c); c = p } else c = n } if (c) L.push(c); if (max && L.length > max) { L.length = max; L[max - 1] = L[max - 1].replace(/.{1,2}$/, "") + "…" } return L }
async function tlImagem(l = tlList(), extra) {
  const d = l.d, th = tlTheme(d), W = 1000, LAB = 150, T = 92, G = 8, PAD = 20, per = Math.floor((W - LAB - PAD * 2 - G) / (T + G)), FF = "system-ui,'Apple Color Emoji','Noto Color Emoji',sans-serif";
  const imgs = {}; await Promise.all(d.items.filter(i => (i.t === "img" && tlImgOk(i.v)) || (i.t === "loc" && tlLocOk(i.v)) || (i.u && tlUrlOk(i.u))).map(i => new Promise(ok => { const im = new Image(); im.crossOrigin = "anonymous"; im.onload = () => { imgs[i.id] = im; ok() }; im.onerror = ok; im.src = i.t === "img" || i.t === "loc" ? i.v : i.u })));
  const c = document.createElement("canvas"), x = c.getContext("2d"); x.font = `700 38px ${FF}`; const tit = tlQuebra(x, l.title, W - PAD * 2), topo = 34 + tit.length * 46;
  const nome = n => { for (const s of [42, 34, 28, 23, 19, 16]) { x.font = `700 ${s}px ${FF}`; const L = tlQuebra(x, n, LAB - 16); if (L.length * s * 1.1 < 100 && !(s > 16 && L.some((q, i) => i && !/\s/.test(n)))) return { s, L } } x.font = `700 16px ${FF}`; return { s: 16, L: tlQuebra(x, n, LAB - 16, 6) } };
  const rows = d.rows.map(r => ({ r, nm: nome(r.n), list: d.items.filter(i => i.row === r.id) })), rh = q => Math.max(T + G * 2 + 10, q.nm.L.length * q.nm.s * 1.1 + 18, Math.ceil(q.list.length / per) * (T + G + 26) + G);
  const H = topo + 10 + rows.reduce((a, q) => a + rh(q) + 6, 0) + 50; c.width = W; c.height = H;
  x.fillStyle = th.bg; x.fillRect(0, 0, W, H); x.fillStyle = th.fg; x.font = `700 38px ${FF}`; x.textBaseline = "middle"; x.textAlign = "left"; tit.forEach((t, i) => x.fillText(t, PAD, 42 + i * 46));
  let y = topo + 4;
  for (const q of rows) {
    const { r, list, nm } = q, h = rh(q); x.fillStyle = th.zone; x.fillRect(PAD, y, W - PAD * 2, h); x.fillStyle = r.c; x.fillRect(PAD, y, LAB, h);
    x.fillStyle = tlEsc(r.c) ? "#FFFFFF" : "#121A33"; x.textAlign = "center"; x.font = `700 ${nm.s}px ${FF}`; nm.L.forEach((t, i) => x.fillText(t, PAD + LAB / 2, y + h / 2 + (i - (nm.L.length - 1) / 2) * nm.s * 1.1));
    list.forEach((it, k) => {
      const cx = PAD + LAB + G + (k % per) * (T + G), cy = y + G + Math.floor(k / per) * (T + G + 26);
      x.save(); x.beginPath(); x.roundRect ? x.roundRect(cx, cy, T, T, 10) : x.rect(cx, cy, T, T); x.clip();
      if (imgs[it.id]) { const im = imgs[it.id], z = Math.min(im.width, im.height); x.drawImage(im, (im.width - z) / 2, (im.height - z) / 2, z, z, cx, cy, T, T) }
      else { x.fillStyle = "rgba(127,127,127,.25)"; x.fillRect(cx, cy, T, T); x.fillStyle = th.fg; x.textAlign = "center"; if (it.t === "emoji") { x.font = `52px ${FF}`; x.fillText(it.v, cx + T / 2, cy + T / 2 + 3) } else { x.font = `600 14px ${FF}`; const L = tlQuebra(x, it.v, T - 10, 5); L.forEach((t, i) => x.fillText(t, cx + T / 2, cy + T / 2 + (i - (L.length - 1) / 2) * 16)) } }
      x.restore();
      if (it.n && it.t !== "text") { x.fillStyle = th.fg; x.textAlign = "center"; x.font = `12px ${FF}`; tlQuebra(x, it.n, T + 4, 2).forEach((t, i) => x.fillText(t, cx + T / 2, cy + T + 9 + i * 13)) }
    });
    y += h + 6;
  }
  x.fillStyle = th.fg; x.globalAlpha = .6; x.font = `14px ${FF}`; x.textAlign = "left"; x.fillText(extra || `@${typeof uname === "function" ? uname() : ""} · Jogos Enzola`, PAD, H - 22); x.globalAlpha = 1;
  return new Promise(ok => c.toBlob(ok, "image/png"));
}
async function tlExport(l = tlList(), extra) { if (!l) return; const b = await tlImagem(l, extra); PKU.saida(b, `tier-${norm(l.title).replace(/[^a-z0-9]+/g, "-").slice(0, 30) || "lista"}.png`, l.title) }

/* ---------- eventos ---------- */
document.addEventListener("click", async e => {
  if (tl.pulou) { tl.pulou = false; return }
  const b = e.target.closest("[data-tl], .tl-view [data-ti]"); if (!b) return;
  if (b.dataset.ti) { tl.sel = tl.sel === b.dataset.ti ? null : b.dataset.ti; tlRender(); return }
  const [a, v] = b.dataset.tl.split(":"), l = tlList(), d = l && l.d;
  if (a === "go") { await tlSaveNow(); tl.cur = v || null; tl.sel = null; tlRerender() }
  else if (a === "new") tlNewOpen();
  else if (a === "add") tlAddOpen(); else if (a === "menu") tlMenu(); else if (a === "undo") tlUndo(); else if (a === "grupo") { closeModal(); if (PK.tierlist && PK.tierlist.grupo) PK.tierlist.grupo(l) }
  else if (a === "more") { const t = TL_TPL.find(x => x.id === d.tpl); if (t) { tlSnap(); closeModal(); const room = TL_MAX_ITEMS - d.items.length; const have = new Set(d.items.map(i => i.v + "|" + i.n)); d.items.push(...tlParse(t.more, !t.np).filter(i => !have.has(i.v + "|" + i.n)).slice(0, room)); d.more = true; tlRender(); tlSaveSoon(); toast("Mais opções adicionadas!") } }
  else if (a === "photos") { closeModal(); let n = 0; for (const i of d.items) if (!i.u && i.t !== "img") { i.f = 1; i.s = 0; n++ } if (!n) toast("Todos os itens já têm foto."); else { toast("Buscando fotos…"); tlPhotos() } }
  else if (a === "swap") { const it = d.items.find(i => i.id === tl.sel); if (it) { const q = await pkAsk("O que buscar para este item?", it.n || it.v, "Buscar", "ex.: hipopótamo"); if (q && q.trim()) { toast("Buscando…"); const u = await tlSearchPhoto(q.trim(), true); if (u) { tlSnap(); it.u = u; it.s = 1; tlRender(); tlSaveSoon() } else toast("Não achei foto para essa busca.") } } }
  else if (a === "rows") tlRowsOpen();
  else if (a === "rowadd") { const box = $("#tl-rl"); if (box.children.length >= 12) return; box.insertAdjacentHTML("beforeend", tlRowEd({ id: tlUid(), n: "Nova", c: TL_COLORS[box.children.length % TL_COLORS.length] })) }
  else if (a === "rowrm") b.closest(".tl-re").remove();
  else if (a === "rowup") { const r = b.closest(".tl-re"); if (r.previousElementSibling) r.parentNode.insertBefore(r, r.previousElementSibling) }
  else if (a === "rowdn") { const r = b.closest(".tl-re"); if (r.nextElementSibling) r.parentNode.insertBefore(r.nextElementSibling, r) }
  else if (a === "ren") { const n = (await pkAsk("Nome da tier list", l.title) || "").trim().slice(0, 60); if (n) { tlSnap(); l.title = n; tlRerender(); tlSaveSoon() } }
  else if (a === "img") { b.disabled = true; try { await tlExport() } catch (x) { toast("Não consegui gerar a imagem.") } b.disabled = false }
  else if (a === "del") {
    if (!(await pkConfirm("Excluir tier list?", `“${l.title}” será apagada para sempre.`, "Excluir"))) return;
    const { error } = await sb.from("custom_tiers").delete().eq("id", l.id); if (error) { toast("Não foi possível excluir."); return }
    tl.lists = tl.lists.filter(x => x.id !== l.id); tl.cur = null; tlRerender(); toast("Tier list excluída.") }
  else if (a === "unrank") tlPlace(tl.sel, null);
  else if (a === "rm") { tlSnap(); d.items = d.items.filter(i => i.id !== tl.sel); tl.sel = null; tlRender(); tlSaveSoon() }
  else if (a === "cap") { const it = d.items.find(i => i.id === tl.sel); if (it) { const n = await pkAsk("Legenda do item", it.n || "", "Salvar", "até 30 letras"); if (n !== null) { tlSnap(); it.n = n.trim().slice(0, 30); tlRender(); tlSaveSoon() } } }
});
document.addEventListener("click", e => {   // toque numa linha com um item selecionado
  const z = e.target.closest(".tl-view .tlrow, .tl-view .tlz"); if (!z || !tl.sel || e.target.closest("[data-ti]")) return;
  const y = z.matches(".tlrow") ? z.querySelector(".tlz") : z; tlPlace(tl.sel, y.dataset.row || null);
});
document.addEventListener("change", e => { if (e.target.id === "tl-theme") { const d = tlList().d; tlSnap(); const velha = tlTheme(d).pal.concat(TL_COLORS), pal = (TL_THEMES[e.target.value] || TL_THEMES.escuro).pal; d.theme = e.target.value; /* cor escolhida pela pessoa fica; só troca as que vieram do tema */ d.rows.forEach((r, i) => { if (velha.some(q => q.toLowerCase() === String(r.c).toLowerCase())) r.c = pal[i % pal.length] }); tlRender(); tlSaveSoon() } });
document.addEventListener("submit", e => {
  if (e.target.id === "tl-new") { e.preventDefault(); tlCreate($("#tl-name").value.trim().slice(0, 60), (e.target.querySelector("input[name=tpl]:checked") || {}).value || "") }
  else if (e.target.id === "tl-add") { e.preventDefault(); tlAddSubmit() }
  else if (e.target.id === "tl-rows") { e.preventDefault(); tlRowsSave() }
});
/* arrastar com o mouse ou com o dedo (no celular, segure um instante; assim a faixa continua rolando) */
(function () {
  let p = null; const lim = () => { for (const o of $$(".tlz.over")) o.classList.remove("over") };
  const acaba = () => { if (!p) return; clearTimeout(p.t); if (p.g) p.g.remove(); lim(); document.body.classList.remove("tl-arr"); p = null; tl.drag = null };
  const pega = () => { if (!p) return; const b = document.querySelector(`.tl-view [data-ti="${p.id}"]`); if (!b) return acaba(); p.on = true; tl.drag = p.id; const r = b.getBoundingClientRect(), g = b.cloneNode(true); g.className = "tli tl-gh"; g.removeAttribute("data-ti"); g.style.width = r.width + "px"; g.style.height = r.height + "px"; document.body.appendChild(g); p.g = g; p.w = r.width / 2; p.h = r.height / 2; document.body.classList.add("tl-arr"); try { navigator.vibrate && p.toq && navigator.vibrate(15) } catch (e) { } move() };
  const sob = () => { const e = document.elementFromPoint(p.x, p.y); return [e && e.closest && e.closest(".tl-view .tlz, .tl-view .tlrow"), e && e.closest && e.closest(".tl-view [data-ti]")] };
  const move = () => { p.g.style.transform = `translate(${p.x - p.w}px,${p.y - p.h - (p.toq ? 26 : 0)}px) scale(1.08)`; lim(); let [z] = sob(); if (z && z.matches(".tlrow")) z = z.querySelector(".tlz"); if (z) z.classList.add("over"); const m = 70; if (p.y < 60 + m) scrollBy(0, -9); else if (p.y > innerHeight - m && !(z && z.matches(".tlpool"))) scrollBy(0, 9) };
  document.addEventListener("pointerdown", e => { const b = e.target.closest && e.target.closest(".tl-view [data-ti]"); if (!b || e.button) return; acaba(); p = { id: b.dataset.ti, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, toq: e.pointerType !== "mouse", on: false }; if (p.toq) p.t = setTimeout(pega, 190) });
  document.addEventListener("pointermove", e => { if (!p) return; p.x = e.clientX; p.y = e.clientY; if (!p.on) { const d = Math.hypot(p.x - p.x0, p.y - p.y0); if (p.toq) { if (d > 9) acaba() } else if (d > 5) pega(); return } e.preventDefault(); move() });
  document.addEventListener("touchmove", e => { if (p && p.on) e.preventDefault() }, { passive: false });
  document.addEventListener("pointerup", () => { if (!p) return; if (p.on) { let [z, i] = sob(); if (z && z.matches(".tlrow")) z = z.querySelector(".tlz"); const id = p.id, bf = i && i.dataset.ti !== id ? i.dataset.ti : null; tl.pulou = true; setTimeout(() => { tl.pulou = false }, 60); acaba(); if (z) tlPlace(id, z.dataset.row || null, bf) } else acaba() });
  document.addEventListener("pointercancel", acaba); document.addEventListener("contextmenu", e => { if (p || (e.target.closest && e.target.closest(".tl-view [data-ti]") && matchMedia("(pointer:coarse)").matches)) e.preventDefault() });
})();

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
