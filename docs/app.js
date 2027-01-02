/* Japon, l'appli du voyage — logique de l'application.
 * Données du voyage : data.js (reprises de la page du voyage).
 * Partage : capacités db (carnet, dépenses, liste) et assets (photos) de l'artefact ;
 * sans elles, tout reste sur ce téléphone (localStorage et IndexedDB). */
{
const {M,L,J,PH,A,CC,IC,TA,JP,XY}=window.V;
const $=i=>document.getElementById(i);
/* ---------- Torréfacteurs (ajout de l'appli, options non réservées) ---------- */
const KK='https://www.tablecheck.com/en/shops/koffee-mameya-kakeru/reserve',LO='https://www.timeout.com/tokyo/restaurants/lonich',
 AMB='https://tabelog.com/en/tokyo/A1301/A130103/13002564',ONI='https://www.timeout.com/tokyo/restaurants/onibus-coffee-nakameguro';
CC['Torréfacteurs']='#7a4a21';
A.push(
 ['Torréfacteurs','Koffee Mameya Kakeru','Dégustation de cafés en plusieurs services au comptoir, dans un ancien entrepôt. Environ 1h45, de 3 500 à 7 000 ¥ par personne (2 600 à 5 200 CFP). Fermé du 28 décembre au 3 janvier au moins, réouverture le 4 incertaine : le calendrier de réservation tranche. 80 % de frais si annulation dans les 3 jours','Kiyosumi-Shirakawa','Koffee Mameya Kakeru','Le 4, si le calendrier le propose',KK,'Réserver','op'],
 ['Torréfacteurs','Lonich','Dégustation omakase de cafés rares (Panama, Éthiopie, Yémen) : menus à 4 000, 4 500 ou 8 500 ¥ (Geisha), soit 3 000 à 6 300 CFP. Sur réservation, le lundi de 9h à 19h','Kuramae, 5 min d\'Asakusa','Lonich Kuramae','Le 4 vers 16h15, après l\'atelier',LO,'Fiche','op'],
 ['Torréfacteurs','Café de l\'Ambre','Kissaten de 1948 : grains vieillis des années, café au filtre en tissu. De 11h à 20h, fermé le lundi, espèces seulement','Ginza','Cafe de l\'Ambre Ginza','Le 2 ou le 3, pas le 4 (lundi)',AMB,'Tabelog','op'],
 ['Torréfacteurs','Glitch Coffee','Torréfactions claires, dégustation de deux ou trois origines au choix','Ginza ou Jimbocho','Glitch Coffee Roasters Ginza','Sans date','','','op'],
 ['Torréfacteurs','Fuglen Sangubashi','Dégustation au comptoir de deux cafés avec accords, 2 700 ¥ pour deux cafés (environ 2 000 CFP), sur réservation','Sangubashi, près de Yoyogi et de Meiji','Fuglen Sangubashi','Le 2, près de Meiji','','','op'],
 ['Torréfacteurs','Onibus Coffee','Torréfaction sur place dans une vieille maison, de 9h à 18h','Nakameguro, 10 min de l\'appartement','Onibus Coffee Nakameguro','Le 2 au matin, ou le 5, en option',ONI,'Fiche','op'],
 ['Torréfacteurs','Ogawa Coffee Laboratory','On choisit grains et matériel pour préparer soi-même, atelier de torréfaction en option. Prix et dates non vérifiés','Shimokitazawa','Ogawa Coffee Laboratory Shimokitazawa','Sans date','','','op']);
const ajEv=(i,e)=>{const l=J[i][5];let k=l.findIndex(x=>x[0]>e[0]);if(k<0)k=l.length;l.splice(k,0,e)};
ajEv(2,['08h00','☕ Café, en option : dégustation au comptoir chez Fuglen Sangubashi, près de Meiji, sur réservation','op','Fuglen Sangubashi']);
ajEv(4,['11h30','☕ Café, en option : dégustation chez Koffee Mameya Kakeru, à Kiyosumi-Shirakawa (1h45), à la place du déjeuner à Ginza, si le 4 est proposé au calendrier','op','Koffee Mameya Kakeru',KK,'Réserver']);
ajEv(5,['09h00','☕ Café, en option : Onibus Coffee à Nakameguro avant de partir. Ouvre à 9h : départ pour Ueno vers 9h45, à la place du musée, Shinkansen inchangé','op','Onibus Coffee Nakameguro',ONI,'Fiche']);
/* ---------- Trafic JR East et assurance (ajouts du 27/12) ---------- */
const JRT='https://traininfo.jreast.co.jp/train_info/e/';
if(!J[7][5].some(x=>/trafic JR East/i.test(x[1])))ajEv(7,['13h00','🚄 Regarder l\'état du trafic JR East, ligne Joetsu Shinkansen (en anglais). Si une suspension est annoncée pour demain, redescendre dormir à Tokyo ce soir : le vol suivant n\'est que le lundi 11','','',JRT,'Trafic JR East']);
if(!J[8][5].some(x=>/trafic JR East/i.test(x[1])))ajEv(8,['08h30','🚄 Avant de quitter l\'hôtel : état du trafic de la ligne Joetsu Shinkansen sur le site de JR East','','',JRT,'Trafic JR East']);
TA.forEach(g=>g[3].forEach(x=>{if(/^Assurance voyage/.test(x[0])){x[1]='Contrat souscrit (dit le 27 décembre)';x[4]=1}}));
if(!J[4][5].some(x=>/location de skis/.test(x[1])))ajEv(4,['07h30','🎿 À faire aujourd\'hui avant 15h (heure du Japon) : réserver en ligne la location de skis au Yuzawa Grand Hotel, pour les 5, 6 et 7. 9 000 ¥ par personne pour 3 jours au tarif client, et 10 % de remise en réservant en ligne la veille avant 15h','af','','https://yuzawagrandhotel.jp/en/winter/','Location de skis']);
ajEv(2,['09h00','☕ Café, en option : Onibus Coffee à Nakameguro, à l\'ouverture (9h d\'habitude, horaire du Nouvel An à vérifier), avant d\'aller voir l\'Empereur','op','Onibus Coffee Nakameguro',ONI,'Fiche']);
JP['Imperial Palace Seimon Gate']=['皇居 正門（二重橋）','東京都千代田区千代田1-1'];
{const e=J[2][5].find(x=>/^Palais impérial/.test(x[1]));if(e){const k=J[2][5].indexOf(e);J[2][5].splice(k,1);ajEv(2,['10h15','Palais impérial : le salut de l\'Empereur, seulement le 2 janvier. Entrée par la porte Seimon (Nijūbashi), de 9h30 à 14h10, sans gros sac','','Imperial Palace Seimon Gate'])}}
{const e=J[3][5].find(x=>/^Hōkoku-ji/.test(x[1]));if(e){e[1]='Hōkoku-ji, en option : la forêt de bambous et un matcha. Circulation restreinte de 9h à 17h ce jour-là, c\'est le plus difficile d\'accès : priorité au Grand Bouddha, à Hase-dera et à Enoshima';e[2]='op'}}
/* ---------- Grand dîner du 3 : Koubai (Skytree) abandonné (27/12) ---------- */
{const e=J[3][5].find(x=>/^Le grand dîner/.test(x[1]));if(e)e[1]=e[1].replace(/, Tenku Yakiniku Seiyuzan \(Shiodome, 25 min\) ou Koubai \([^)]*\)/,' ou Tenku Yakiniku Seiyuzan (Shiodome, 25 min)');
 const k=A.findIndex(a=>a[1]==='Koubai');if(k>=0)A.splice(k,1);
 TA.forEach(g=>g[3].forEach(x=>{x[1]=String(x[1]).replace(', Tenku Yakiniku Seiyuzan ou Koubai',' ou Tenku Yakiniku Seiyuzan')}));}
/* ---------- Dîner du 3 : grand dîner abandonné, dîner libre dans les petits quartiers (30/12) ---------- */
{const d=J[3],l=d[5];if(l.some(x=>/^Le grand dîner/.test(x[1]))){
 d[2]=d[2].replace(', le grand dîner',', les petits quartiers');
 for(let k=l.length-1;k>=0;k--)if(l[k][0]==='19h45')l.splice(k,1);
 ajEv(3,['19h45','Dîner libre dans les petits quartiers, sans réservation : Ebisu Yokochō, l\'allée de petits comptoirs à une station de l\'appartement, ou Omoide Yokochō à Shinjuku','','Ebisu Yokocho']);
 TA.forEach(g=>{g[3]=g[3].filter(x=>!/grand dîner du 3/.test(x[0]))});}}
/* ---------- Valises à l'arrivée du 1er (31/12) ---------- */
{const l=J[1][5],n=l.find(x=>x[0]==='17h19'),b=l.find(x=>x[0]==='18h50'&&/parcours bleu/.test(x[1]));
 if(n&&!/takky/i.test(n[1]))n[1]+='. Valises avec vous : espaces à bagages à bord, pas de livraison (takkyūbin), elle n\'arriverait que le lendemain';
 if(b&&!/escaliers sans ascenseur/.test(b[1]))b[1]+=' Avec les valises, prendre ce parcours bleu : le rouge a des escaliers sans ascenseur.';}
/* ---------- Sensō-ji et ses gardiens, le 4 (02/01) ---------- */
{const e=J[4][5].find(x=>x[0]==='16h30'&&/Sensō-ji/.test(x[1]));
 if(e&&!/Niō/.test(e[1]))e[1]+='. Entrer par la Kaminarimon (Fūjin et Raijin, dieux du vent et du tonnerre), puis la Hōzōmon, gardée par les deux Niō : l\'un bouche ouverte, l\'autre fermée';}
/* ---------- Calligraphie à Shinjuku, en option (31/12) ---------- */
if(!A.some(x=>/alligraphie/.test(x[1])))A.push(['À voir','Atelier de calligraphie','Expérience Airbnb vue par Cédric, une à deux heures. Rien de réservé : à prendre sur Airbnb si un créneau libre se présente','Shinjuku','Shinjuku Station','Sans date, en option','','','op']);
ajEv(4,['16h15','☕ Café, en option : omakase de cafés rares chez Lonich, à Kuramae, à 5 min d\'Asakusa, avant Sensō-ji et la Skytree','op','Lonich Kuramae',LO,'Fiche']);

const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const fmt=n=>Math.round(n).toLocaleString('fr-FR').replace(/[\u202f\u00a0]/g,'\u00a0');
const cfp=y=>fmt(Math.round(y*XY/10)*10)+'\u00a0CFP';
const ls={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const svg=p=>`<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const ICO={pin:'<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
 son:'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12"/>',
 fl:'<path d="M5 12h14M13 6l6 6-6 6"/>',
 train:'<rect x="6" y="3" width="12" height="14" rx="3"/><path d="M6 11h12M9 21l1.5-4M15 21l-1.5-4"/>',
 shink:'<path d="M3 15c0-4 4-8 12-8h3a3 3 0 0 1 3 3v5z"/><path d="M3 15h18M7 19l-1 2M17 19l1 2M14 7v4h7"/>',
 metro:'<circle cx="12" cy="12" r="9"/><path d="M8 16V8l4 5 4-5v8"/>',
 avion:'<path d="M10 3l2 0 3 7h5a1.5 1.5 0 0 1 0 3h-5l-3 7h-2l1.5-7H7l-1.5 2H4l1-3.5L4 8h1.5L7 10h4.5z"/>',
 marche:'<circle cx="13" cy="4" r="2"/><path d="M10 21l2-6 3 3v3M9 12l3-4 3 3 3 1M12 8l-2 5"/>',
 voit:'<path d="M4 16v-4l2-5h12l2 5v4zM4 16v3M20 16v3M9 4h6"/><circle cx="8" cy="13" r="1"/><circle cx="16" cy="13" r="1"/>',
 hotel:'<path d="M3 19v-9h18v9M3 15h18M7 10V7h5v3"/>',
 ski:'<path d="M2 21l7-13 4 6 3-4 6 11zM12 3v4M10 5h4"/>',
 ext:'<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>'};

/* ---------- temps : Tokyo UTC+9, Tahiti UTC-10 ---------- */
const now=()=>window.JAPON_NOW||Date.now();
const hh=(t,dec)=>{const d=new Date(t+dec*36e5);return String(d.getUTCHours()).padStart(2,'0')+'h'+String(d.getUTCMinutes()).padStart(2,'0')};
const DECOL=Date.UTC(2026,11,31,18,25),ARR=Date.UTC(2027,0,1,6,20),FIN=Date.UTC(2027,0,8,20,5);
const tsEv=(i,h)=>{const m=/^(\d\d)h(\d\d)/.exec(h);if(!m)return null;return i===0?Date.UTC(2026,11,31,+m[1]+10,+m[2]):Date.UTC(2027,0,i,+m[1]-9,+m[2])};
const jourEnCours=()=>{const t=now();if(t<DECOL-12*36e5||t>FIN)return -1;if(t<ARR)return t<DECOL?0:1;return Math.min(8,Math.max(1,new Date(t+9*36e5).getUTCDate()))};
const horloge=()=>{const t=now();$('horloge').textContent=`Tahiti ${hh(t,-10)} · Tokyo ${hh(t,9)}`};

/* ---------- trajets prévus, étape par étape ---------- */
// [id, jour, titre, départ, arrivée, couleur, étapes [mode, heure, titre, détail], plan B, origine Maps, destination Maps]
const TR=[
['narita',1,'L\'arrivée','Narita T2','Meguro','#c8102e',[
 ['avion','15h20','Atterrissage au terminal 2','Immigration, bagages, douane : compter environ une heure. Activer les données de l\'eSIM.'],
 ['marche','16h45','Descendre à la gare JR, au sous-sol','<span class="kj">空港第2ビル駅</span>. Billets N\'EX aux bornes vertes avec le QR code de la réservation, Welcome Suica au distributeur rouge.'],
 ['train','17h19','Narita Express, voiture verte','Jusqu\'à Shinagawa, arrivée 18h27. Le numéro de voiture et de place est sur le billet. Valises avec vous : espaces à bagages à bord, pas besoin de livraison.'],
 ['metro','18h35','Yamanote, 3 arrêts jusqu\'à Meguro','Ligne vert clair, avec la Suica : Ōsaki, Gotanda, Meguro.'],
 ['hotel','19h00','L\'appartement','2 min au sud de la gare de Meguro. Avec les valises, parcours bleu de l\'hôte : le rouge a des escaliers sans ascenseur.']],
 'N\'EX raté : demander au guichet JR une place dans le suivant, environ toutes les 30 min. Ou taxi avec l\'appli GO.','Narita Airport Terminal 2','Meguro Station'],
['meiji',2,'Le sanctuaire Meiji','Meguro','Harajuku','#c8102e',[
 ['metro','06h30','Yamanote, 3 arrêts jusqu\'à Harajuku','Direction Shibuya et Shinjuku : Ebisu, Shibuya, Harajuku.'],
 ['marche','06h50','Le grand torii, à la sortie de la gare','Le sanctuaire est à 10 min de marche dans la forêt.'],
 ['metro','09h15','Vers le Palais impérial','Ligne Chiyoda de Meiji-jingumae à Kasumigaseki, puis la porte Sakuradamon à pied. File dès 9h, salut de l\'Empereur à 10h10.']],
 'Trop de monde à Sakuradamon : suivre les agents, l\'entrée se fait par vagues.','Meguro Station','Meiji Jingu'],
['kamakura',3,'Kamakura et Enoshima','Meguro','Kita-Kamakura','#0b6e5a',[
 ['metro','07h45','Yamanote, 2 arrêts jusqu\'à Ōsaki','Gotanda, Ōsaki.'],
 ['train','08h00','Train direct Ōsaki → Kita-Kamakura','Ligne Yokosuka ou Shōnan-Shinjuku, environ 55 min, avec la Suica. Descendre une station avant Kamakura.'],
 ['marche','09h00','Engaku-ji, puis Kencho-ji','Engaku-ji juste en face de la gare, Kencho-ji à 15 min à pied. Hōkoku-ji en option, à la place de Kencho-ji.'],
 ['marche','11h00','Descente à pied vers Tsurugaoka Hachimangu et Komachi-dōri','Noir de monde le 3 : on passe sans s\'attarder, déjeuner sur le pouce, puis gare de Kamakura.'],
 ['train','13h00','Enoden jusqu\'à Hase','Le petit train vert, quelques minutes. Le grand Bouddha, environ 40 min sur place. Hase-dera en option, à 5 min à pied.'],
 ['train','14h00','Enoden le long de la mer jusqu\'à Enoshima','Arrêt photo à Kamakura-Kōkō-mae, le passage à niveau face à l\'océan.'],
 ['marche','14h45','L\'île d\'Enoshima','Le pont à pied, la rue commerçante, le sanctuaire, puis le jardin Samuel Cocking et la tour Sea Candle. Les escalators Escar (payants) évitent la montée.'],
 ['marche','16h20','La plage de Katase-Nishihama, au pied du pont','Coucher du soleil vers 16h40, derrière le Fuji par temps clair.'],
 ['train','16h50','Retour vers Ebisu','Odakyu de Katase-Enoshima jusqu\'à Fujisawa, puis ligne Shōnan-Shinjuku directe jusqu\'à Ebisu, environ 1h15. Arrivée vers 18h05.']],
 'Train raté : la ligne Odakyū va aussi de Katase-Enoshima à Shinjuku, puis Yamanote.','Meguro Station','Kita-Kamakura Station'],
['yuzawa',5,'La montée au ski','Meguro','Echigo-Yuzawa','#0b2f7a',[
 ['metro','08h00','Yamanote jusqu\'à Ueno, avec les valises','Environ 30 min par Shinagawa et Tokyo.'],
 ['marche','08h40','Valises à la consigne de la gare d\'Ueno','Puis le Musée national, 10 min à pied par le parc.'],
 ['shink','11h46','Shinkansen Toki 319, voiture verte','Quais du Shinkansen au sous-sol d\'Ueno : y être à 11h30. Arrivée à Echigo-Yuzawa 12h58.'],
 ['voit','13h05','Le Yuzawa Grand Hotel','Taxi ou navette depuis la gare. Montrer l\'adresse en japonais.']],
 'Shinkansen raté : avec un billet réservé, on monte le même jour dans une voiture non réservée d\'un train suivant.','Ueno Station','Yuzawa Grand Hotel'],
['gala',6,'La journée de ski','L\'hôtel','Gala Yuzawa','#1e7fd6',[
 ['shink','08h00','Navette ou Shinkansen jusqu\'à Gala','Quelques minutes depuis la gare d\'Echigo-Yuzawa.'],
 ['ski','08h30','Ski à Gala, chacun à son rythme','Vertes et bleues pour se remettre en jambes, les rouges quand ça revient.']],
 'Pas de navette : taxi depuis la gare d\'Echigo-Yuzawa.','Yuzawa Grand Hotel','Gala Yuzawa'],
['retour',8,'Le retour','Yuzawa','Narita T2','#3b3f48',[
 ['voit','09h30','Départ de l\'hôtel avant 10h','Taxi jusqu\'à la gare d\'Echigo-Yuzawa, sakés au Ponshukan.'],
 ['shink','10h15','Shinkansen Toki 314, voiture verte','Arrivée à la gare de Tokyo 11h28.'],
 ['marche','11h40','Déjeuner rapide sans sortir des portiques','Environ 40 min : Station Restaurant The Central, Gransta, au sous-sol. Ou un bento d\'Ekibenya Matsuri à manger à bord.'],
 ['train','12h33','Narita Express 25, voiture verte 6, places 3A et 3B','Arrivée Narita T2 13h23. Réservé et payé (réservation E23738). Billets aux bornes vertes de la gare de Tokyo.'],
 ['avion','14h00','Enregistrement, au plus tard à 15h25','Puis détaxe. Vol TN87 à 18h25.']],
 'N\'EX raté : le suivant environ 30 min plus tard, ou le Skyliner depuis Ueno ou Nippori.','Tokyo Station','Narita Airport Terminal 2'],
['marche',null,'Le vieux Tokyo à pied','Asakusa','Yanaka','#6b5b3e',[
 ['marche','08h00','Sensō-ji avant la foule','Bondé du 1er au 3 pour le Nouvel An.'],
 ['marche','','Le centre d\'information d\'Asakusa de Kengo Kuma','Face à Kaminarimon : terrasse gratuite au 8e.'],
 ['marche','','Kappabashi, la rue des ustensiles et des couteaux','Si les boutiques ont rouvert.'],
 ['metro','','Métro Ginza d\'Asakusa à Ueno','5 min.'],
 ['marche','','À l\'entrée du parc d\'Ueno','Le musée d\'Art occidental de Le Corbusier et le Tokyo Bunka Kaikan de Kunio Maekawa.'],
 ['marche','','Au Musée national, la galerie des trésors du Hōryū-ji de Yoshio Taniguchi','Le plus beau bâtiment du parcours (musée fermé le lundi).'],
 ['marche','','Fin à Yanaka','Le cimetière, SCAI The Bathhouse (anciens bains devenus galerie d\'art), Yanaka Ginza.']],
 'À vérifier avant : boutiques de Kappabashi et de Yanaka Ginza souvent fermées les premiers jours de janvier, Musée national rouvert en principe le 2. On saute Ameyoko et l\'étang Shinobazu.','Senso-ji','Yanaka Ginza','walking']];
const trDe=i=>TR.filter(t=>t[1]===i);
const dir=(o,d,m)=>'https://www.google.com/maps/dir/?api=1&travelmode='+(m||'transit')+'&origin='+encodeURIComponent(o)+'&destination='+encodeURIComponent(d);

/* ---------- boutons communs ---------- */
const bMaps=q=>q?`<a class="mini" href="${esc(M(q))}" target="_blank" rel="noopener">${svg(ICO.pin)}Maps</a>`:'';
const bJP=q=>JP[q]?`<button type="button" class="mini jp" data-jp="${esc(q)}">日本語</button>`:'';
const bRes=(l,t)=>l?`<a class="mini res" href="${esc(l)}" target="_blank" rel="noopener">${esc(t||'Réserver')}</a>`:'';
const pills={ok:'<span class="etat ok">réservé</span>',af:'<span class="etat af">à réserver</span>',op:'<span class="etat op">option</span>'};
const zone=j=>j[3]==='s'?'Yuzawa':j[3]==='t'?'Tokyo':'Avion';

/* ---------- Programme ---------- */
$('jchips').innerHTML=J.map((j,i)=>`<button type="button" class="${j[3]}" data-j="${i}"><b>${esc(j[0])}</b><span>${zone(j)}</span></button>`).join('');
const dessineJours=()=>{const t=now();
 $('jours').innerHTML=J.map((j,i)=>{const p=PH[i];
  return `<article class="jour ${j[3]}" id="jour-${i}"><header${p?` style="--ph:url(photos/${p[0]}.jpg)"`:''}><b class="num">${i===0?31:i}</b><span class="nuit">${esc(j[4])}</span><span>${esc(j[1])}</span><h3>${esc(j[2])}</h3>${p?`<small class="cr">${esc(p[1])}</small>`:''}</header>
  ${trDe(i).length?`<div class="tj" data-imp-noprint>${trDe(i).map(r=>`<button type="button" class="mini" data-tr="${r[0]}">${svg(ICO.train)}Trajet : ${esc(r[3])} → ${esc(r[4])}</button>`).join('')}</div>`:''}
  <ol class="tl">${j[5].map(e=>{const ts=tsEv(i,e[0]);const cl=[e[2]==='op'?'op':'',ts&&ts<t-30*6e4?'passe':''].join(' ');
   return `<li class="ev ${cl}" data-ts="${ts||''}"><time>${esc(e[0])}</time><div><p>${esc(e[1])}${e[2]?' '+pills[e[2]]:''}</p>${(e[3]||e[4])?`<div class="acts" data-imp-noprint>${bMaps(e[3])}${bJP(e[3])}${bRes(e[4],e[5])}</div>`:''}</div></li>`}).join('')}</ol></article>`}).join('');
 marqueMaintenant()};
const marqueMaintenant=()=>{const t=now();let fait=false;document.querySelectorAll('.ev').forEach(li=>{li.classList.remove('mnt');const ts=+li.dataset.ts;if(ts)li.classList.toggle('passe',ts<t-30*6e4);
 if(!fait&&ts&&ts>=t-30*6e4&&ts-t<12*36e5){li.classList.add('mnt');fait=true}})};
const allerJour=(i,doux)=>{const el=$('jour-'+i);if(!el)return;document.querySelectorAll('.jour').forEach(j=>j.classList.toggle('vu',j===el));
 $('jchips').querySelectorAll('button').forEach(b=>b.classList.toggle('on',+b.dataset.j===+i));
 const c=$('jchips').querySelector(`[data-j="${i}"]`);c&&c.scrollIntoView({inline:'center',block:'nearest'});
 if(!doux)el.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
$('jchips').addEventListener('click',e=>{const b=e.target.closest('button');if(b)allerJour(+b.dataset.j)});

/* Aujourd'hui */
const prochaineTache=()=>{for(const g of TA){if(g[0]==='Déjà fait')continue;const x=g[3].find(x=>!tacheFaite(x));if(x)return x}return null};
const dessineAuj=()=>{const t=now(),el=$('auj'),i=jourEnCours();
 if(t>FIN){el.style.setProperty('--ph','url(photos/d8.jpg)');el.innerHTML=`<div class="auj-in"><p class="sur">Le voyage est terminé</p><h3>おかえり, bon retour</h3><div class="pro"><b>Le carnet garde vos photos et vos notes.</b><div class="acts"><button class="mini res" data-go="carnet">Ouvrir le carnet</button></div></div></div>`;return}
 if(i<0){const d=Math.ceil((DECOL-t)/864e5),nt=prochaineTache();el.style.setProperty('--ph','url(photos/d1.jpg)');
  el.innerHTML=`<div class="soleil"></div><div class="auj-in"><p class="sur">Nouvel An au Japon, du 31 décembre au 8 janvier</p><h3>Tokyo, puis la neige</h3>
  <div class="compte"><div><b>${d}</b><span>jours avant le décollage</span></div><div><b>9</b><span>jours de voyage</span></div><div><b>4 + 3</b><span>nuits Tokyo, Yuzawa</span></div></div>
  <div class="pro"><small>Prochaine chose à faire</small><b>${esc(nt?nt[0]:'Tout est prêt')}</b>${nt&&nt[1]?`<span>${esc(nt[1])}</span>`:''}<div class="acts">${nt&&nt[2]?bRes(nt[2],nt[3]):''}<button class="mini" data-go="outils">Toute la liste</button></div></div></div>`;return}
 const j=J[i],dec=i===0?-10:9,p=PH[i];el.style.setProperty('--ph',p?`url(photos/${p[0]}.jpg)`:'none');
 const ev=j[5].map(e=>[e,tsEv(i,e[0])]).filter(x=>x[1]!=null);const k=ev.findIndex(x=>x[1]>=t-10*6e4);const pro=k>=0?ev[k]:null;
 const apres=k>=0?ev.slice(k+1).filter(x=>x[0][0]!==pro[0][0]).slice(0,3):[];
 const tr=trDe(i)[0];
 el.innerHTML=`<div class="auj-in"><p class="sur">Aujourd'hui · ${esc(j[1].replace(', heure de Tahiti',''))} · ${hh(t,dec)} ${i===0?'à Tahiti':'à Tokyo'}</p><h3>${esc(j[2])}</h3>
 ${pro?`<div class="pro"><span class="h">${esc(pro[0][0])}</span><small>À suivre</small><b>${esc(pro[0][1])}</b><div class="acts">${bMaps(pro[0][3])}${bJP(pro[0][3])}${bRes(pro[0][4],pro[0][5])}${tr?`<button class="mini" data-tr="${tr[0]}">${svg(ICO.train)}Trajet</button>`:''}<button class="mini" data-jj="${i}">Toute la journée</button></div></div>`
 :`<div class="pro"><b>Fin du programme du jour.</b><span>Bonne soirée. Demain : ${esc(J[i+1]?J[i+1][2]:'le retour')}</span></div>`}
 ${apres.length?`<div class="apres">${apres.map(x=>`<span><b>${esc(x[0][0])}</b>${esc(x[0][1].split(/[:,(]/)[0])}</span>`).join('')}</div>`:''}</div>`};
$('auj').addEventListener('click',e=>{const b=e.target.closest('[data-go],[data-jj],[data-tr]');if(!b)return;
 if(b.dataset.go)montre(b.dataset.go);else if(b.dataset.jj)allerJour(+b.dataset.jj)});

/* ---------- Trajets ---------- */
$('trl').innerHTML=TR.map(r=>`<article class="tr" id="tr-${r[0]}" style="--c:${r[5]}"><header><span>${esc(r[1]==null?'Option marche, sans date · 7 à 8 km, une journée':J[r[1]][1])}</span><h3>${esc(r[2])}</h3><div class="od">${esc(r[3])} <i>→</i> ${esc(r[4])}</div></header>
 <ol class="et">${r[6].map(s=>`<li><span class="ic ${s[0]}">${svg(ICO[s[0]])}</span><div><b>${s[1]?`<time>${esc(s[1])}</time>`:''}${esc(s[2])}</b><p>${s[3]}</p></div></li>`).join('')}</ol>
 <div class="b"><b>Plan B</b>${esc(r[7])}</div>
 <div class="acts" data-imp-noprint><a class="mini res" href="${esc(dir(r[8],r[9],r[10]))}" target="_blank" rel="noopener">${svg(ICO.pin)}Itinéraire dans Maps</a>${bJP(r[9])}</div></article>`).join('');
const allerTrajet=id=>{montre('trajets');const el=$('tr-'+id);if(!el)return;document.querySelectorAll('.tr').forEach(x=>x.classList.toggle('vu',x===el));el.scrollIntoView({block:'start'})};
document.addEventListener('click',e=>{const b=e.target.closest('[data-tr]');if(b){e.preventDefault();allerTrajet(b.dataset.tr)}});

/* ---------- Adresses ---------- */
const CATS=['Tout',...new Set(A.map(a=>a[0]))];let cat='Tout';
$('cats').innerHTML=CATS.map(c=>`<button type="button" style="--c:${CC[c]||'var(--ink)'}" data-cat="${esc(c)}" aria-pressed="${c==='Tout'}">${c!=='Tout'?'<i></i>':''}${esc(c)}</button>`).join('');
const dessineLieux=()=>{const q=$('q').value.trim().toLowerCase();const r=A.filter(a=>(cat==='Tout'||a[0]===cat)&&(!q||a.slice(0,6).join(' ').toLowerCase().includes(q)));
 $('lieux').innerHTML=(cat==='Torréfacteurs'?'<p class="lead" style="grid-column:1/-1;margin:0">Horaires d\'une semaine normale : ceux du Nouvel An ne sont pas encore publiés. Rien n\'est réservé.</p>':'')+(r.length?r.map(a=>`<article class="lieu" style="--c:${CC[a[0]]||'#888'}"><span class="cat">${esc(a[0])}${a[8]?' '+pills[a[8]]:''}</span><h3>${esc(a[1])}</h3><p>${esc(a[2])}</p><p class="ou">${esc(a[3])}</p>${a[5]?`<p class="qd">${esc(a[5])}</p>`:''}
 <div class="acts" data-imp-noprint>${bMaps(a[4])}${bJP(a[4])}${bRes(a[6],a[7])}</div></article>`).join(''):'<p class="vide">Aucune adresse ne correspond.</p>')};
dessineLieux();
$('q').addEventListener('input',dessineLieux);
$('cats').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;cat=b.dataset.cat;$('cats').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));dessineLieux()});

/* ---------- Carte taxi et voix japonaise ---------- */
const nomFR={};A.forEach(a=>{if(a[4]&&!nomFR[a[4]])nomFR[a[4]]=a[1]});
let taxiTexte='';
const parle=txt=>{try{const s=window.speechSynthesis;if(!s)return false;s.cancel();const u=new SpeechSynthesisUtterance(txt);u.lang='ja-JP';u.rate=.9;
 const v=s.getVoices().find(v=>/^ja/i.test(v.lang));if(v)u.voice=v;s.speak(u);return true}catch(e){return false}};
const ouvreTaxi=q=>{const v=JP[q];if(!v)return;taxiTexte=v[0]+'。'+v[1]+'。ここに行きたいです。';
 $('taxic').innerHTML=`<p class="q" lang="ja">ここに行きたいです</p><p class="n" lang="ja">${esc(v[0])}</p><p class="a" lang="ja">${esc(v[1])}</p><p class="f">${esc(nomFR[q]||q)} · Je voudrais aller ici</p>`;
 $('taxi').hidden=false;$('taxix').focus()};
document.addEventListener('click',e=>{const b=e.target.closest('[data-jp]');if(b){e.preventDefault();ouvreTaxi(b.dataset.jp)}});
$('taxix').addEventListener('click',()=>{$('taxi').hidden=true;try{speechSynthesis.cancel()}catch(e){}});
$('taxison').addEventListener('click',()=>parle(taxiTexte));
if(!('speechSynthesis' in window))$('taxison').hidden=true;

/* ---------- Phrases ---------- */
const PHR=[['ここに行きたいです','koko ni ikitai desu','Je voudrais aller ici'],['ありがとうございます','arigatō gozaimasu','Merci'],['すみません','sumimasen','Pardon, s\'il vous plaît (pour appeler)'],
 ['お会計お願いします','o-kaikei onegai shimasu','L\'addition, s\'il vous plaît'],['これをください','kore o kudasai','Je prends ceci'],['カードは使えますか','kādo wa tsukaemasu ka','La carte est acceptée ?'],
 ['二人です','futari desu','Nous sommes deux'],['予約しています','yoyaku shite imasu','Nous avons réservé'],['トイレはどこですか','toire wa doko desu ka','Où sont les toilettes ?'],
 ['英語のメニューはありますか','eigo no menyū wa arimasu ka','Avez-vous un menu en anglais ?'],['乾杯','kanpai','Santé !'],['助けてください','tasukete kudasai','À l\'aide, s\'il vous plaît']];
$('phrases').innerHTML=PHR.map((p,i)=>`<div role="button" tabindex="0" data-ph="${i}"><span class="jp" lang="ja">${esc(p[0])}</span><span class="fr">${esc(p[2])}</span><span class="ro">${esc(p[1])}</span>${svg(ICO.son)}</div>`).join('');
$('phrases').addEventListener('click',e=>{const b=e.target.closest('[data-ph]');if(!b)return;const p=PHR[+b.dataset.ph];
 if(!parle(p[0])){taxiTexte=p[0];$('taxic').innerHTML=`<p class="n" lang="ja">${esc(p[0])}</p><p class="f">${esc(p[2])} · ${esc(p[1])}</p>`;$('taxi').hidden=false}});
$('phrases').addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.closest('[data-ph]')){e.preventDefault();e.target.click()}});
$('phrases').addEventListener('contextmenu',e=>{const b=e.target.closest('[data-ph]');if(!b)return;e.preventDefault();const p=PHR[+b.dataset.ph];taxiTexte=p[0];$('taxic').innerHTML=`<p class="n" lang="ja">${esc(p[0])}</p><p class="f">${esc(p[2])} · ${esc(p[1])}</p>`;$('taxi').hidden=false});

/* ---------- Urgences ---------- */
const tel=(n,t,l)=>`<a href="tel:${n.replace(/[^0-9+]/g,'')}"><b>${esc(t)}</b><span>${esc(l)}</span></a>`;
$('urgences').innerHTML=`<p style="margin:0 0 10px"><a class="mini res" href="${JRT}" target="_blank" rel="noopener">🚄 Trafic des trains JR East</a> <span class="petit">Ligne Joetsu Shinkansen pour le retour de Yuzawa : regarder le 7 après-midi.</span></p><div class="nums">${tel('110','110','Police')}${tel('119','119','Ambulance, pompiers. Dire « English, please »')}${tel('+81503816 2787','050-3816-2787','Japan Visitor Hotline, 24 h sur 24')}${tel('+81357986000','03-5798-6000','Ambassade de France, Minami-Azabu')}</div>
<div class="cas">${[['Malade ou blessé','Appeler d\'abord l\'assistance de l\'assurance (Generali ou carte Visa) : elle trouve l\'hôpital et avance les frais.'],['Passeport perdu','Déclaration au kōban (poste de police de quartier) le plus proche, puis l\'ambassade pour un laissez-passer.'],['Shinkansen raté','Avec un billet réservé, on peut monter le même jour dans une voiture non réservée d\'un train suivant.'],['Narita Express raté le 8','Demander au guichet JR une place dans le suivant. Plan B : le Skyliner depuis Ueno ou Nippori.'],['Séisme','S\'abriter sous une table, loin des vitres, puis suivre l\'appli Safety tips.'],['Carte bancaire refusée','Les distributeurs des 7-Eleven et des bureaux de poste acceptent les cartes étrangères.']].map(c=>`<details><summary>${esc(c[0])}</summary><p>${esc(c[1])}</p></details>`).join('')}</div>`;

/* ---------- Convertisseur ---------- */
const conv=()=>{const y=Math.max(0,+$('yen').value||0);$('cfp').textContent=cfp(y)};
$('convp').innerHTML=[100,500,1000,3000,5000,10000].map(v=>`<button type="button" data-y="${v}">${fmt(v)} ¥</button>`).join('');
$('convp').addEventListener('click',e=>{const b=e.target.closest('button');if(b){$('yen').value=b.dataset.y;conv()}});
$('yen').addEventListener('input',conv);conv();

/* ============ Partage : magasin commun ou local ============ */
// Store.watch(coll, cb(rows)) ; Store.put(coll, id, obj) ; Store.del(coll, id)
const LOC={rows:c=>ls.get('japon-app-'+c,{}),save:(c,r)=>ls.set('japon-app-'+c,r)};
const watchers={};
const Store={db:null,assets:null,
 watch(c,cb){(watchers[c]=watchers[c]||[]).push(cb);cb(Object.entries(LOC.rows(c)).map(([id,v])=>({id,...v})))},
 async put(c,id,o){if(this.db){await this.db.doc(c+'/'+id).set(o);return}const r=LOC.rows(c);r[id]=o;LOC.save(c,r);(watchers[c]||[]).forEach(f=>f(Object.entries(r).map(([id,v])=>({id,...v}))))},
 async del(c,id){if(this.db){await this.db.doc(c+'/'+id).delete();return}const r=LOC.rows(c);delete r[id];LOC.save(c,r);(watchers[c]||[]).forEach(f=>f(Object.entries(r).map(([id,v])=>({id,...v}))))}};
const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);

/* Photos locales (sans partage) : IndexedDB */
const IDB={p:null,open(){return this.p||(this.p=new Promise((ok,ko)=>{try{const r=indexedDB.open('japon-photos',1);r.onupgradeneeded=()=>r.result.createObjectStore('p');r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)}catch(e){ko(e)}}))},
 async put(k,b){const d=await this.open();return new Promise((ok,ko)=>{const t=d.transaction('p','readwrite');t.objectStore('p').put(b,k);t.oncomplete=ok;t.onerror=()=>ko(t.error)})},
 async get(k){const d=await this.open();return new Promise(ok=>{const q=d.transaction('p').objectStore('p').get(k);q.onsuccess=()=>ok(q.result);q.onerror=()=>ok(null)})},
 async del(k){const d=await this.open();d.transaction('p','readwrite').objectStore('p').delete(k)}};
const urls={};
const srcPhoto=async r=>{if(r.asset)return'/_blob/'+r.asset;if(r.loc){if(urls[r.loc])return urls[r.loc];const b=await IDB.get(r.loc);return b?(urls[r.loc]=URL.createObjectURL(b)):''}return''};

/* Qui suis-je */
let moi=ls.get('japon-app-moi','');
const majMoi=()=>{$('moi').textContent=moi?moi.slice(0,12):'Moi ?';$('moi').setAttribute('aria-label','Utilisateur : '+(moi||'non choisi')+'. Changer')};
const noms=new Set(['Cédric']);
const ouvreQui=()=>{$('nom').value=moi;$('quis').innerHTML=[...noms].map(n=>`<button type="button">${esc(n)}</button>`).join('');$('qui').hidden=false;$('nom').focus()};
$('moi').addEventListener('click',ouvreQui);
$('quis').addEventListener('click',e=>{const b=e.target.closest('button');if(b)$('nom').value=b.textContent});
$('quiok').addEventListener('click',()=>{const n=$('nom').value.trim();if(!n){$('nom').focus();return}moi=n;ls.set('japon-app-moi',n);majMoi();$('qui').hidden=true;remplitQui()});
$('qui').addEventListener('click',e=>{if(e.target===$('qui')&&moi)$('qui').hidden=true});
majMoi();

/* ---------- Carnet ---------- */
let cj=Math.max(0,jourEnCours());
$('cjour').innerHTML=J.map((j,i)=>`<button type="button" data-c="${i}" aria-pressed="${i===cj}">${esc(j[0])}</button>`).join('');
$('cjour').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;cj=+b.dataset.c;$('cjour').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b))});
let CAR=[];
const msg=t=>{$('cmsg').textContent=t};
const dessineCarnet=async()=>{const par=J.map(()=>({p:[],n:[]}));CAR.forEach(r=>{const g=par[r.jour];if(!g)return;(r.type==='photo'?g.p:g.n).push(r)});
 par.forEach(g=>{g.p.sort((a,b)=>a.t-b.t);g.n.sort((a,b)=>a.t-b.t)});
 const html=J.map((j,i)=>{const g=par[i];if(!g.p.length&&!g.n.length)return'';
  return `<section class="cj"><h3>${esc(j[0])} <small>${esc(j[2])}</small></h3>${g.p.length?`<div class="ph">${g.p.map(r=>`<button type="button" data-v="${esc(r.id)}" aria-label="Photo de ${esc(r.auteur||'?')}"><img data-src="${esc(r.id)}" alt=""><span>${esc(r.auteur||'')}</span></button>`).join('')}</div>`:''}
  ${g.n.length?`<ul class="notes">${g.n.map(r=>`<li><small>${esc(r.auteur||'')} · ${hh(r.t,9)}</small>${esc(r.texte)}<button type="button" data-sup="${esc(r.id)}" aria-label="Retirer la note" data-imp-noprint>×</button></li>`).join('')}</ul>`:''}</section>`}).join('');
 $('car').innerHTML=html||'<p class="vide">Le carnet est vide pour l\'instant. Ajoutez une première photo ou une note : elle apparaîtra ici, sous le jour choisi.</p>';
 for(const img of $('car').querySelectorAll('img[data-src]')){const r=CAR.find(x=>x.id===img.dataset.src);if(r)img.src=await srcPhoto(r)}};
Store.watch('carnet',rows=>{CAR=rows;dessineCarnet()});

const reduit=f=>new Promise((ok,ko)=>{const u=URL.createObjectURL(f),im=new Image();im.onload=()=>{const m=1600,s=Math.min(1,m/Math.max(im.width,im.height));
 const c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);
 c.toBlob(b=>b?ok(b):ko(new Error('conversion')),'image/jpeg',.82)};im.onerror=()=>{URL.revokeObjectURL(u);ko(new Error('lecture'))};im.src=u});
const besoinMoi=()=>{if(!moi){ouvreQui();return true}return false};
$('photo').addEventListener('change',async e=>{const fs=[...e.target.files];e.target.value='';if(!fs.length||besoinMoi())return;
 let n=0;for(const f of fs){msg(`Envoi de la photo ${n+1} sur ${fs.length}…`);
  try{const b=await reduit(f);const id=nid();const o={type:'photo',jour:cj,auteur:moi,t:Date.now()};
   if(Store.assets){const a=await Store.assets.upload(b);o.asset=a.id}else{await IDB.put(id,b);o.loc=id}
   await Store.put('carnet',id,o);n++}catch(x){msg('Une photo n\'a pas pu être ajoutée : '+(x&&x.message||'erreur')+'. Réessayez avec du réseau.');return}}
 msg(n>1?n+' photos ajoutées.':'Photo ajoutée.')});
$('ajnote').addEventListener('click',async()=>{const t=$('note').value.trim();if(!t){$('note').focus();return}if(besoinMoi())return;
 try{await Store.put('carnet',nid(),{type:'note',jour:cj,auteur:moi,texte:t.slice(0,4000),t:Date.now()});$('note').value='';msg('Note ajoutée.')}catch(x){msg('La note n\'a pas pu être enregistrée. Elle reste dans le champ.')}});
let vueId=null,supArme=false;
$('car').addEventListener('click',async e=>{const v=e.target.closest('[data-v]');if(v){const r=CAR.find(x=>x.id===v.dataset.v);if(!r)return;vueId=r.id;supArme=false;$('vuesup').textContent='Retirer du carnet';
  $('vueimg').src=await srcPhoto(r);$('vuetxt').textContent=`${J[r.jour][0]} · ${r.auteur||''}`;$('vue').hidden=false;$('vuex').focus();return}
 const s=e.target.closest('[data-sup]');if(s){if(s.dataset.arme){Store.del('carnet',s.dataset.sup)}else{s.dataset.arme=1;s.textContent='Retirer ?';s.style.fontSize='13px';s.style.fontWeight='800'}}});
$('vuex').addEventListener('click',()=>{$('vue').hidden=true});
$('vuesup').addEventListener('click',async()=>{if(!supArme){supArme=true;$('vuesup').textContent='Confirmer le retrait';return}
 const r=CAR.find(x=>x.id===vueId);$('vue').hidden=true;if(!r)return;await Store.del('carnet',r.id);if(r.loc)IDB.del(r.loc)});
$('copiecarnet').addEventListener('click',async()=>{const txt=J.map((j,i)=>{const n=CAR.filter(r=>r.jour===i&&r.type==='note').sort((a,b)=>a.t-b.t),p=CAR.filter(r=>r.jour===i&&r.type==='photo').length;
  if(!n.length&&!p)return'';return`${j[1]} : ${j[2]}\n${n.map(r=>`- ${r.texte} (${r.auteur||''})`).join('\n')}${p?`\n(${p} photo${p>1?'s':''})`:''}`}).filter(Boolean).join('\n\n');
 try{await navigator.clipboard.writeText(txt||'Carnet vide');msg('Carnet copié : collez-le dans un mail ou une note.')}catch(x){msg('La copie a été refusée par le navigateur.')}});

/* ---------- Dépenses ---------- */
let DEP=[];
const remplitQui=()=>{CAR.concat(DEP).forEach(r=>{if(r.auteur)noms.add(r.auteur);if(r.qui)noms.add(r.qui)});if(moi)noms.add(moi);
 const s=$('dqui'),v=s.value||moi;s.innerHTML=[...noms].map(n=>`<option${n===v?' selected':''}>${esc(n)}</option>`).join('')+'<option value="">Autre…</option>'};
const dessineDep=()=>{const L=[...DEP].sort((a,b)=>b.t-a.t);const tot=L.reduce((s,d)=>s+d.yen,0);
 const parQui={};L.forEach(d=>{parQui[d.qui]=(parQui[d.qui]||0)+(d.part?d.yen/2:0)});
 const pers=[...new Set(L.map(d=>d.qui))];let bal='';
 if(pers.length===2){const[a,b]=pers,diff=parQui[a]-parQui[b];bal=Math.abs(diff)<1?'Comptes équilibrés.':`${diff>0?b:a} doit ${fmt(Math.abs(diff))} ¥ (${cfp(Math.abs(diff))}) à ${diff>0?a:b}.`}
 $('deptot').innerHTML=`<div><b>${fmt(tot)} ¥</b><span>dépensé en tout</span></div><div><b>${cfp(tot)}</b><span>en francs Pacifique</span></div>${bal?`<div class="bal"><b>${esc(bal)}</b><span>Pour les dépenses à partager</span></div>`:''}`;
 $('deps').innerHTML=L.slice(0,60).map(d=>`<li><span>${esc(d.lib)}<small>${esc(J[d.jour]?J[d.jour][0]:'')} · ${esc(d.qui)}${d.part?' · à deux':''}</small></span><b>${fmt(d.yen)} ¥<small><br>${cfp(d.yen)}</small></b><button type="button" data-d="${esc(d.id)}" aria-label="Retirer la dépense" data-imp-noprint>×</button></li>`).join('')};
Store.watch('depenses',rows=>{DEP=rows.filter(r=>typeof r.yen==='number');dessineDep();remplitQui()});
$('dqui').addEventListener('change',()=>{if($('dqui').value==='')ouvreQui()});
$('depf').addEventListener('submit',async e=>{e.preventDefault();const lib=$('dlib').value.trim(),y=Math.round(+$('dmt').value||0);if(!lib||!y){(lib?$('dmt'):$('dlib')).focus();return}
 if(besoinMoi())return;const qui=$('dqui').value||moi;
 try{await Store.put('depenses',nid(),{lib:lib.slice(0,120),yen:y,qui,part:$('dpart').checked,jour:Math.max(0,jourEnCours()),auteur:moi,t:Date.now()});$('dlib').value='';$('dmt').value='';$('dlib').focus()}catch(x){alertMsg('La dépense n\'a pas pu être enregistrée.')}});
const alertMsg=t=>{$('deptot').insertAdjacentHTML('afterend',`<p class="etatmsg">${esc(t)}</p>`)};
$('deps').addEventListener('click',e=>{const b=e.target.closest('[data-d]');if(!b)return;if(b.dataset.arme)Store.del('depenses',b.dataset.d);else{b.dataset.arme=1;b.textContent='Retirer ?';b.style.fontSize='13px';b.style.fontWeight='800'}});

/* ---------- Liste à cocher, commune ---------- */
const cle=s=>{let h=0;for(const c of s)h=(h*31+c.charCodeAt(0))|0;return 't'+(h>>>0).toString(36)};
let TK={};const ancien=ls.get('japon-taches2',{});
const tacheFaite=x=>{const k=cle(x[0]);return k in TK?!!TK[k]:(x[0] in ancien?!!ancien[x[0]]:!!x[4])};
const NT=TA.reduce((n,g)=>n+g[3].length,0);
const dessineTaches=()=>{$('taches').innerHTML=TA.map((g,gi)=>`<div class="etape"><h4>${esc(g[0])} <small>${esc(g[1])}</small></h4><ul class="todo">${g[3].map((x,xi)=>{const f=tacheFaite(x);
 return `<li class="${f?'fait':''}"><input type="checkbox" id="tk-${gi}-${xi}" ${f?'checked':''}><label for="tk-${gi}-${xi}">${esc(x[0])}${x[1]?`<small>${esc(x[1])}</small>`:''}</label></li>`}).join('')}</ul></div>`).join('');
 const n=TA.reduce((c,g)=>c+g[3].filter(tacheFaite).length,0);$('avance').innerHTML=`${n} sur ${NT} faites<span class="barre"><i style="width:${Math.round(n/NT*100)}%"></i></span>`;dessineAuj()};
Store.watch('taches',rows=>{TK={};rows.forEach(r=>{TK[r.id]=r.fait});dessineTaches()});
$('taches').addEventListener('change',e=>{const m=e.target.id.match(/^tk-(\d+)-(\d+)$/);if(!m)return;const x=TA[m[1]][3][m[2]];
 Store.put('taches',cle(x[0]),{fait:e.target.checked,nom:x[0].slice(0,200),par:moi||'',t:Date.now()}).catch(()=>{e.target.checked=!e.target.checked})});

/* ---------- Branchement du partage, quand l'artefact le permet ---------- */
const sync=t=>{$('sync').textContent=t};
sync('Photos et notes gardées sur ce téléphone. Pour partager avec ton compagnon de voyage, utilise le carnet commun, avec du réseau.');
(async()=>{try{if(!window.claude||!claude.use)return;const db=await claude.use('db');if(!db)return;
 const assets=await claude.use('assets').catch(()=>null);
 Store.db=db;Store.assets=assets;
 const minuteur=setTimeout(()=>sync('Le carnet commun ne répond pas encore : vérifiez le réseau.'),10000);
 for(const c of ['carnet','depenses','taches']){db.collection(c).onSnapshot(s=>{if(!s.metadata.fromCache)clearTimeout(minuteur);
   const rows=s.docs.map(d=>({id:d.id,...d.data()}));(watchers[c]||[]).forEach(f=>f(rows))},
  ()=>sync('Le carnet commun n\'est plus joignable. Rechargez l\'appli plus tard.'))}
 sync(assets?'Carnet commun : vos photos, notes et dépenses apparaissent chez chaque personne qui a l\'appli.':'Carnet commun : notes et dépenses partagées. Les photos demandent le droit de modifier l\'appli.');
 if(!assets)document.querySelector('.photo-b').hidden=true;
}catch(e){}})();

/* ---------- Navigation ---------- */
$('racc').addEventListener('click',e=>{const b=e.target.closest('[data-o]');if(b)$(b.dataset.o).scrollIntoView({block:'start'})});
const NOMS=['programme','trajets','adresses','carnet','outils'];
const montre=n=>{if(!NOMS.includes(n))n='programme';document.querySelectorAll('section.tab').forEach(s=>s.classList.toggle('on',s.id==='tab-'+n));
 document.querySelectorAll('.tabs button').forEach(b=>b.classList.toggle('on',b.dataset.tab===n));try{history.replaceState(null,'','#'+n)}catch(x){}scrollTo(0,0);requestAnimationFrame(()=>scrollTo(0,0))};
document.querySelector('.tabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b)montre(b.dataset.tab)});
addEventListener('hashchange',()=>montre(location.hash.slice(1)));
addEventListener('keydown',e=>{if(e.key==='Escape'){['voit','vue'].forEach(i=>$(i).hidden=true);if(moi)$('qui').hidden=true}});

dessineJours();dessineAuj();horloge();
montre(location.hash.slice(1));
{const ji=jourEnCours();if(ji>=0&&!location.hash)allerJour(ji,true)}
setInterval(()=>{horloge();dessineAuj();marqueMaintenant()},30000);
if(!moi)setTimeout(()=>{if(!moi&&document.visibilityState==='visible')$('moi').classList.add('appel')},1500);
addEventListener('claude:export',e=>{try{e.detail.setRows('#lieux',A.map(a=>({Catégorie:a[0],Nom:a[1],Description:a[2],Où:a[3],Quand:a[5]||'',Maps:M(a[4]),Réservation:a[6]||''})))}catch(x){}});
}
