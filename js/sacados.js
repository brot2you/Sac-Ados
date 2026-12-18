
(function () {
  'use strict';

  var DATA = JSON.parse(document.getElementById('catalogue').textContent);
  var CFG = DATA.config, WORLDS = DATA.mondes, TYPES = DATA.types, DISCS = DATA.disciplines.slice().sort(function(a,b){return a.nom.localeCompare(b.nom,'fr',{sensitivity:'base'});}), APPS = DATA.applis;
  var KEY = 'sacados_v1';
  var MAXFAV = CFG.maxRaccourcis || 6;

  var byId = {}, discById = {}, typeById = {}, worldByN = {};
  APPS.forEach(function (a) { byId[a.id] = a; });
  DISCS.forEach(function (d) { discById[d.id] = d; });
  TYPES.forEach(function (t) { typeById[t.id] = t; });
  WORLDS.forEach(function (w) { worldByN[w.n] = w; });

  var ui = { view: 'map', world: null, pocket: 'tout', disc: 'tout', query: '', preview: 'arena', allMode: false };
  var state = load();

  function load() {
    var d = { classe: null, favs: [], favorites: [], seen: {}, lexend: false, calme: false, sound: true, urls: {}, featuredLocal: null };
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var o = JSON.parse(raw);
        for (var k in o) { if (o.hasOwnProperty(k) && d.hasOwnProperty(k)) { d[k] = o[k]; } }
      }
    } catch (e) {}
    if (!(d.favs instanceof Array)) { d.favs = []; }
    // Fusion locale, sans perte : anciens raccourcis migrés vers les favoris.
    d.favs = d.favs.filter(function(id){return !!byId[id];});
    if (!(d.favorites instanceof Array)) d.favorites=[];
    d.favorites = d.favs.concat(d.favorites).filter(function(id, i, all){
      return !!byId[id] && all.indexOf(id) === i;
    });
    // Une fois migrés, les anciens raccourcis ne doivent jamais ressusciter après retrait.
    d.favs = [];
    return d;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function tint(hex, a) {
    var h = hex.replace('#', '');
    var r = parseInt(h.substr(0, 2), 16), g = parseInt(h.substr(2, 2), 16), b = parseInt(h.substr(4, 2), 16);
    return 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')';
  }
  function fold(s) {
    s = String(s).toLowerCase();
    if (s.normalize) { s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
    return s;
  }
  /* V3 pixel art : une image réelle par application, discipline et poche. Aucun texte n'est inclus dans les visuels. */
  function pixelImg(src, cls) {
    return '<img class="' + cls + '" src="' + src + '" alt="" loading="lazy" decoding="async" draggable="false">';
  }
  function appArt(a, cls) { if (a.id === 'link-it') return pixelImg('assets/link-it-sacados.webp?v=93', (cls || 'pixel-app-image') + ' link-it-cover'); if (a.id === 'zip-it') return pixelImg('assets/illustrations/applications/zip-it-sacados.webp?v=91', (cls || 'pixel-app-image') + ' zip-it-cover'); if (a.id === 'duo-pop') return pixelImg('https://brot2you.github.io/duo-pop/img/duo-pop-sacados.webp?v=89', (cls || 'pixel-app-image') + ' duo-pop-cover'); if (a.id === 'board-pop') return pixelImg('assets/illustrations/applications/board-pop-sacados.webp?v=87', (cls || 'pixel-app-image') + ' board-pop-cover'); if (a.id === 'decode-it') return pixelImg('assets/illustrations/applications/D%C3%A9codeurs%20en%20laboratoire%20pixel%20art.png?v=85', (cls || 'pixel-app-image') + ' decode-it-cover'); if (a.id === 'mind-the-mood') return pixelImg('assets/illustrations/applications/mind-the-mood-sacados.webp?v=82', (cls || 'pixel-app-image') + ' mind-the-mood-cover'); if (a.id === 'game-on') return pixelImg('assets/illustrations/applications/game-on-sacados.webp?v=80', (cls || 'pixel-app-image') + ' game-on-cover'); if (a.id === 'odyssee-3e') return pixelImg('assets/illustrations/applications/Odyssée 3e _ carte d’aventure pixel.png?v=77', (cls || 'pixel-app-image') + ' odyssee-3e-cover'); if (a.id === 'team-quest') return pixelImg('assets/illustrations/applications/team-quest-sacados.webp?v=78', (cls || 'pixel-app-image') + ' team-quest-cover'); if (a.id === 'flashpop') return pixelImg('assets/illustrations/applications/flashpop-pixel-art.webp?v=66', (cls || 'pixel-app-image') + ' flashpop-cover'); if (a.id === 'mind-the-map') return pixelImg('assets/illustrations/applications/mind-the-map-pixel-art.webp?v=63', (cls || 'pixel-app-image') + ' mind-the-map-cover'); if (a.id === 'dyspositif') return pixelImg('assets/dyspositif-pixel-art.webp?v=168', (cls || 'pixel-app-image') + ' dyspositif-cover'); if (a.id === 'par-coeur') return pixelImg('assets/illustrations/applications/par-coeur-pixel-art.webp?v=167', (cls || 'pixel-app-image') + ' par-coeur-cover'); if (a.id === 'dicteo') return pixelImg('assets/illustrations/applications/dicteo-pixel-art.webp?v=166', (cls || 'pixel-app-image') + ' dicteo-cover'); if (a.id === 'maths-irl') return pixelImg('assets/illustrations/applications/maths-irl.webp?v=165', (cls || 'pixel-app-image') + ' maths-irl-cover'); if (a.id === 'culture-corner') return pixelImg('assets/illustrations/applications/culture-corner.webp?v=162', (cls || 'pixel-app-image') + ' culture-corner-cover'); if (a.id === 'dinobuddy') return pixelImg('assets/illustrations/applications/dino-buddy-park.webp?v=159', (cls || 'pixel-app-image') + ' dino-buddy-cover'); if (a.id === 'move-up') return pixelImg('assets/illustrations/applications/move-up.webp?v=156', (cls || 'pixel-app-image') + ' move-up-cover'); if (a.id === 'agora') return pixelImg('assets/illustrations/applications/agora.webp?v=155', (cls || 'pixel-app-image') + ' agora-cover'); if (a.id === 'geopins') return pixelImg('assets/illustrations/applications/geopins.webp?v=153', (cls || 'pixel-app-image') + ' geopins-cover'); if (a.id === 'evalang' || a.id === 'mochi') { var file = a.id === 'evalang' ? 'evalang-quest.webp' : 'mochi-check.webp'; return '<img class="' + (cls || 'pixel-app-image') + '" src="assets/illustrations/applications/' + file + '?v=6" alt="" loading="eager" decoding="async" draggable="false" onerror="this.onerror=null;this.src=\'assets/illustrations/applications/' + file + '?v=152\'">'; } if (a.id === 'frise') return pixelImg('assets/illustrations/applications/la-frise-vivante.webp?v=151', (cls || 'pixel-app-image') + ' frise-cover'); if (a.id === 'bioquest') return pixelImg('assets/illustrations/applications/bioquest.webp?v=151', (cls || 'pixel-app-image') + ' bioquest-cover'); if (a.id === 'frise') return pixelImg('assets/illustrations/applications/la-frise-vivante.webp?v=150', (cls || 'pixel-app-image') + ' frise-cover'); if (a.id === 'chrono') return pixelImg('assets/illustrations/applications/chronogramme-pixel-art.webp?v=150', (cls || 'pixel-app-image') + ' chrono-cover'); if (a.id === 'boost') return pixelImg('assets/illustrations/applications/boost.webp?v=148', (cls || 'pixel-app-image') + ' boost-cover'); if (a.id === 'survival') return pixelImg('assets/illustrations/applications/my-survival-kit-final.webp?v=147', (cls || 'pixel-app-image') + ' my-survival-kit-cover'); if (a.id === 'objdev') return pixelImg('assets/illustrations/applications/objectif-devoirs-pixel-art-v2.webp?v=146', (cls || 'pixel-app-image') + ' objectif-devoirs-cover'); if (a.id === 'cogni') return pixelImg('assets/illustrations/applications/cognicoach.webp?v=145', (cls || 'pixel-app-image') + ' cognicoach-cover'); if (a.id === 'maths') return pixelImg('assets/illustrations/applications/le-kit-de-survie-en-maths-corrige.webp?v=144', (cls || 'pixel-app-image') + ' kit-survie-maths-cover'); if (a.id === 'geopolitik') return pixelImg('assets/illustrations/applications/geopolitik-sans-etoile.webp?v=143', (cls || 'pixel-app-image') + ' geopolitik-cover'); if (a.id === 'mtm') return pixelImg('assets/illustrations/applications/mind-the-mistake.webp?v=142', (cls || 'pixel-app-image') + ' mind-the-mistake-cover'); if (a.id === 'arbre') return pixelImg('assets/illustrations/applications/arbre-des-devoirs.webp?v=141', (cls || 'pixel-app-image') + ' arbre-des-devoirs-cover'); if (a.id === 'grimoire') return pixelImg('assets/illustrations/applications/le-grimoire-du-style.webp?v=140', (cls || 'pixel-app-image') + ' grimoire-cover'); if (a.id === 'mmr') return pixelImg('assets/illustrations/applications/make-me-read-laventure-pixelisee.webp?v=6', (cls || 'pixel-app-image') + ' make-me-read-cover'); if (a.id === 'books') return pixelImg('assets/illustrations/applications/books-of-heroes.webp?v=138', (cls || 'pixel-app-image') + ' books-of-heroes-cover'); if (a.id === 'brevet') return pixelImg('assets/illustrations/applications/swipe-ton-brevet.webp?v=137', (cls || 'pixel-app-image') + ' swipe-brevet-cover'); if (a.id === 'verbetes') return pixelImg('assets/illustrations/applications/verbetes.webp?v=137', (cls || 'pixel-app-image') + ' verbetes-cover'); if (a.id === 'swipeen') return pixelImg('assets/illustrations/applications/swipe-ton-english.webp?v=136', (cls || 'pixel-app-image') + ' swipe-english-cover'); if (a.id === 'phonix') return pixelImg('assets/illustrations/applications/phonix.webp?v=135', (cls || 'pixel-app-image') + ' phonix-cover'); if (a.id === 'wordup') return pixelImg('assets/illustrations/applications/word-up.webp?v=134', (cls || 'pixel-app-image') + ' word-up-cover'); if (a.id === 'ravensmoor') return pixelImg('assets/illustrations/applications/ravensmoor.webp?v=133', (cls || 'pixel-app-image') + ' ravensmoor-cover'); if (a.id === 'pastmasters') return pixelImg('assets/illustrations/applications/past-masters.webp?v=132', (cls || 'pixel-app-image') + ' past-masters-cover'); if (a.id === 'matheopolis') return pixelImg('assets/illustrations/applications/matheopolis-quete-mathematique-pixelisee.webp?v=6', (cls || 'pixel-app-image') + ' matheopolis-cover'); if (a.id === 'verbestias') return pixelImg('assets/illustrations/applications/verbestias-la-conjugaison-en-pixel-art.webp?v=6', (cls || 'pixel-app-image') + ' verbestias-cover'); if (a.id === 'globetrotter') return pixelImg('assets/illustrations/applications/globetrotter.webp?v=6', (cls || 'pixel-app-image') + ' globetrotter-cover'); if (a.id === 'class-reward-jar') return pixelImg('assets/illustrations/applications/class-reward-jar-illustration.webp?v=6', (cls || 'pixel-app-image') + ' class-reward-jar-cover'); if (a.id === 'mission-correction') return pixelImg('assets/illustrations/applications/mission-correction.webp?v=154', (cls || 'pixel-app-image') + ' mission-correction-cover'); if (a.id === 'palabras') return pixelImg('assets/illustrations/applications/palabras.webp?v=6', (cls || 'pixel-app-image') + ' palabras-cover'); if (a.id === 'verbcraft') return pixelImg('assets/illustrations/applications/verbcraft-illustration.webp?v=6', (cls || 'pixel-app-image') + ' verbcraft-cover'); if (a.id === 'grammarland') return pixelImg('assets/illustrations/applications/grammarland-icon.webp?v=6', (cls || 'pixel-app-image') + ' grammarland-cover'); if (a.id === 'citezen') return pixelImg('assets/illustrations/applications/citezen-illustration.webp?v=6', (cls || 'pixel-app-image') + ' citezen-cover'); if (a.id === 'technova') return pixelImg('assets/illustrations/applications/technova.webp?v=6', (cls || 'pixel-app-image') + ' technova-cover'); if (a.id === 'mind-the-sound') return pixelImg('assets/illustrations/applications/mind-the-sound.webp?v=6', (cls || 'pixel-app-image') + ' mind-sound-cover'); if (a.id === 'elementaire') return pixelImg('assets/illustrations/applications/elementaire-illustration.webp?v=6', (cls || 'pixel-app-image') + ' elementaire-cover'); if (a.id === 'musicollege') return pixelImg('assets/illustrations/applications/musicollege.webp?v=6', (cls || 'pixel-app-image') + ' musicollege-cover'); if (a.id === 'bioquest') return pixelImg('assets/illustrations/applications/bioquest.webp?v=150', (cls || 'pixel-app-image') + ' bioquest-cover'); if (a.id === 'arts-attack') return pixelImg('assets/illustrations/applications/arts-attack.webp?v=157', (cls || 'pixel-app-image') + ' arts-cover'); if (a.id === 'verbdojo') return pixelImg('assets/illustrations/applications/verbdojo.webp?v=149', (cls || 'pixel-app-image') + ' dojo-cover'); if (a.id === 'logic') return pixelImg('assets/illustrations/applications/case-files.webp?v=158', (cls || 'pixel-app-image') + ' case-files-cover'); if (a.id === 'arena') return pixelImg('assets/illustrations/applications/grammar-arena.webp?v=159', (cls || 'pixel-app-image') + ' arena-cover'); if (a.id === 'brick-it-up') return pixelImg('assets/illustrations/applications/brick-it-up.webp?v=160', (cls || 'pixel-app-image') + ' brick-cover'); return pixelImg('assets/illustrations/applications/' + a.id + '.webp?v=' + (a.id === 'evalang' ? '59' : (a.id === 'boost' ? '47' : '46')), (cls || 'pixel-app-image') + (a.id === 'evalang' ? ' evalang-pixel' : '') + (a.id === 'logic' ? ' case-files-cover' : '')); }
  function discIcon(id) {
    var individualIcons = ['anglais','arts','emc','eps','espagnol','francais','geo','histoire','maths','musique','physique','svt','technologie'];
    if (individualIcons.indexOf(id) !== -1) return pixelImg('assets/disciplines-v95/individual/' + id + '.png?v=110', 'pixel-small-icon sac-disc-icon sac-disc-individual');

    var labels = {espagnol:'ES',allemand:'DE',italien:'IT',emc:'EMC',toutes:'★'};
    var colors = {espagnol:'#b45d25',allemand:'#4b5088',italien:'#32835c',emc:'#7250a5',toutes:'#a67527'};
    if (!discIcon.cache) discIcon.cache = {};
    if (!discIcon.cache[id]) {
      var cv=document.createElement('canvas');cv.width=48;cv.height=48;
      var g=cv.getContext('2d');g.imageSmoothingEnabled=false;
      function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h);}
      rect(2,2,44,44,'#382314');rect(4,4,40,40,'#f7b93f');rect(6,6,36,36,'#ffe08c');
      rect(8,8,32,32,colors[id]||'#366caa');
      rect(11,11,26,26,'#ffffff20');
      g.fillStyle='#ffffff';g.font='bold '+((labels[id]||'?').length>2?'14':'21')+'px sans-serif';
      g.textAlign='center';g.textBaseline='middle';g.fillText(labels[id]||'?',24,25);
      discIcon.cache[id]=cv.toDataURL('image/png');
    }
    return '<img class="pixel-small-icon sac-disc-icon" src="'+discIcon.cache[id]+'" alt="" aria-hidden="true">';
  }
  function typeIcon(id) { return pixelImg('assets/premium/categories/' + id + '-v51.webp', 'pixel-small-icon sac-category-icon'); }
  function brevetIcon(cls) { return pixelImg('assets/ui/objectif-brevet-1.webp?v=72', cls || 'pixel-small-icon sac-category-icon'); }
  function uiIcon(id, cls) { return pixelImg(id === 'quest' ? 'assets/premium/icons/quest-gold-v49.webp?v=6' : 'assets/premium/icons/' + id + '.webp', cls || 'pixel-small-icon'); }
  function worldIcon(n) { return uiIcon('world' + n, 'pixel-world-icon'); }

  function urlOf(a) { if (a.id === 'agora') return 'https://brot2you.github.io/Agora/#home'; return (state.urls && state.urls[a.id]) || a.url || ''; }
  function isFav(id) { return state.favorites.indexOf(id) > -1; }
  function worldApps(n) { return APPS.filter(function (a) { return a.niveaux.indexOf(n) > -1; }); }
  function progress(list) {
    var av = list.filter(function (a) { return !!urlOf(a); });
    var s = av.filter(function (a) { return !!state.seen[a.id]; }).length;
    return { seen: s, total: av.length };
  }
  function pct(p) { return p.total ? Math.round(p.seen / p.total * 100) : 0; }
  function discStyle(a) {
    var c = discById[a.disc].c;
    return '--c:' + c + ';--t:' + tint(c, 0.14);
  }
  function sortApps(list) {
    var order = {};
    DISCS.forEach(function (d, i) { order[d.id] = i; });
    return list.slice().sort(function (x, y) {
      if (order[x.disc] !== order[y.disc]) { return order[x.disc] - order[y.disc]; }
      return x.nom.localeCompare(y.nom, 'fr');
    });
  }

  /* ---------- Carte du monde ---------- */
  var POS = { 6: { x: 96, y: 492 }, 5: { x: 262, y: 372 }, 4: { x: 98, y: 248 }, 3: { x: 258, y: 122 } };

  function tree(x, y) {
    return '<rect x="' + (x - 2.5) + '" y="' + y + '" width="5" height="10" rx="2" class="f-trunk"/>' +
      '<circle cx="' + x + '" cy="' + (y - 6) + '" r="11" class="f-leaf"/>' +
      '<circle cx="' + (x - 3.5) + '" cy="' + (y - 9.5) + '" r="4.5" class="f-leafl"/>';
  }
  function pine(x, y, s) {
    var w = 11 * s, h = 15 * s;
    return '<rect x="' + (x - 2) + '" y="' + (y - 3) + '" width="4" height="' + (6 * s) + '" class="f-trunk"/>' +
      '<polygon points="' + (x - w) + ',' + y + ' ' + x + ',' + (y - h) + ' ' + (x + w) + ',' + y + '" class="f-pine"/>' +
      '<polygon points="' + x + ',' + (y - h) + ' ' + (x + w) + ',' + y + ' ' + x + ',' + y + '" class="f-pine2"/>' +
      '<polygon points="' + (x - w * 0.75) + ',' + (y - h * 0.6) + ' ' + x + ',' + (y - h * 1.45) + ' ' + (x + w * 0.75) + ',' + (y - h * 0.6) + '" class="f-pine"/>' +
      '<polygon points="' + x + ',' + (y - h * 1.45) + ' ' + (x + w * 0.75) + ',' + (y - h * 0.6) + ' ' + x + ',' + (y - h * 0.6) + '" class="f-pine2"/>';
  }
  function cactus(x, y, s) {
    return '<rect x="' + (x - 4 * s) + '" y="' + (y - 26 * s) + '" width="' + (8 * s) + '" height="' + (26 * s) + '" rx="' + (4 * s) + '" class="f-cactus"/>' +
      '<rect x="' + (x - 11 * s) + '" y="' + (y - 20 * s) + '" width="' + (5 * s) + '" height="' + (11 * s) + '" rx="' + (2.5 * s) + '" class="f-cactus"/>' +
      '<rect x="' + (x - 11 * s) + '" y="' + (y - 12 * s) + '" width="' + (9 * s) + '" height="' + (4 * s) + '" rx="' + (2 * s) + '" class="f-cactus"/>' +
      '<rect x="' + (x + 6 * s) + '" y="' + (y - 23 * s) + '" width="' + (5 * s) + '" height="' + (10 * s) + '" rx="' + (2.5 * s) + '" class="f-cactus"/>' +
      '<rect x="' + (x + 2 * s) + '" y="' + (y - 16 * s) + '" width="' + (9 * s) + '" height="' + (4 * s) + '" rx="' + (2 * s) + '" class="f-cactus"/>';
  }

  function biome(n, x, y) {
    var s = '';
    if (n === 6) {
      s += '<ellipse cx="' + x + '" cy="' + y + '" rx="58" ry="24" class="f-grass2"/>';
      s += '<ellipse cx="' + x + '" cy="' + (y - 4) + '" rx="57" ry="22" class="f-grass"/>';
      s += tree(x + 28, y - 22);
      s += '<rect x="' + (x - 14) + '" y="' + (y - 16) + '" width="22" height="15" rx="2" class="f-wall"/>';
      s += '<polygon points="' + (x - 18) + ',' + (y - 15) + ' ' + (x - 3) + ',' + (y - 28) + ' ' + (x + 12) + ',' + (y - 15) + '" class="f-roof"/>';
      s += '<rect x="' + (x - 6) + '" y="' + (y - 9) + '" width="6" height="8" rx="1" class="f-win"/>';
      s += tree(x - 38, y - 10) + tree(x + 40, y - 4);
      s += '<circle cx="' + (x - 22) + '" cy="' + (y + 4) + '" r="2.4" class="f-fl1"/><circle cx="' + (x + 14) + '" cy="' + (y + 6) + '" r="2.4" class="f-fl2"/>';
      s += '<circle cx="' + (x + 22) + '" cy="' + (y + 1) + '" r="2.2" class="f-fl1"/><circle cx="' + (x - 30) + '" cy="' + (y - 2) + '" r="2.2" class="f-fl2"/>';
    } else if (n === 5) {
      s += '<ellipse cx="' + x + '" cy="' + y + '" rx="58" ry="24" class="f-dune2"/>';
      s += '<ellipse cx="' + x + '" cy="' + (y - 4) + '" rx="57" ry="22" class="f-dune"/>';
      s += '<polygon points="' + (x - 8) + ',' + (y - 4) + ' ' + (x + 14) + ',' + (y - 42) + ' ' + (x + 36) + ',' + (y - 4) + '" class="f-dune2"/>';
      s += '<polygon points="' + (x - 8) + ',' + (y - 4) + ' ' + (x + 14) + ',' + (y - 42) + ' ' + (x + 14) + ',' + (y - 4) + '" class="f-sand"/>';
      s += cactus(x - 32, y - 2, 1) + cactus(x + 46, y + 2, 0.7);
    } else if (n === 4) {
      s += '<ellipse cx="' + x + '" cy="' + y + '" rx="58" ry="24" class="f-pine2"/>';
      s += '<ellipse cx="' + x + '" cy="' + (y - 4) + '" rx="57" ry="22" class="f-grass2"/>';
      s += pine(x - 16, y - 14, 1.05) + pine(x + 8, y - 18, 1.25) + pine(x + 30, y - 10, 1) +
        pine(x - 38, y - 4, 0.9) + pine(x + 44, y, 0.8) + pine(x - 4, y + 2, 0.85);
      s += '<g class="mist"><ellipse cx="' + (x - 20) + '" cy="' + (y - 24) + '" rx="26" ry="6" class="f-mist"/>' +
        '<ellipse cx="' + (x + 26) + '" cy="' + (y - 34) + '" rx="20" ry="5" class="f-mist"/></g>';
    } else {
      s += '<ellipse cx="' + x + '" cy="' + y + '" rx="58" ry="24" class="f-rock2"/>';
      s += '<ellipse cx="' + x + '" cy="' + (y - 4) + '" rx="57" ry="22" class="f-rock"/>';
      s += '<polygon points="' + (x - 56) + ',' + (y - 2) + ' ' + (x - 28) + ',' + (y - 52) + ' ' + (x - 4) + ',' + (y - 2) + '" class="f-rock2"/>';
      s += '<polygon points="' + (x - 36) + ',' + (y - 38) + ' ' + (x - 28) + ',' + (y - 52) + ' ' + (x - 20) + ',' + (y - 38) + ' ' + (x - 24) + ',' + (y - 35) + ' ' + (x - 28) + ',' + (y - 39) + ' ' + (x - 32) + ',' + (y - 35) + '" class="f-snow"/>';
      var cx = x + 16;
      s += '<rect x="' + (cx - 16) + '" y="' + (y - 28) + '" width="32" height="24" class="f-castle"/>';
      s += '<rect x="' + (cx - 24) + '" y="' + (y - 40) + '" width="11" height="36" class="f-castle"/>';
      s += '<rect x="' + (cx + 13) + '" y="' + (y - 40) + '" width="11" height="36" class="f-castle"/>';
      s += '<rect x="' + (cx - 24) + '" y="' + (y - 45) + '" width="3.5" height="5" class="f-castle"/><rect x="' + (cx - 16.5) + '" y="' + (y - 45) + '" width="3.5" height="5" class="f-castle"/>';
      s += '<rect x="' + (cx + 13) + '" y="' + (y - 45) + '" width="3.5" height="5" class="f-castle"/><rect x="' + (cx + 20.5) + '" y="' + (y - 45) + '" width="3.5" height="5" class="f-castle"/>';
      s += '<path d="M' + (cx - 5) + ' ' + (y - 4) + ' v-9 a5 5 0 0 1 10 0 v9 z" class="f-win"/>';
      s += '<rect x="' + (cx - 21) + '" y="' + (y - 31) + '" width="5" height="7" rx="2" class="f-win"/><rect x="' + (cx + 16) + '" y="' + (y - 31) + '" width="5" height="7" rx="2" class="f-win"/>';
      s += '<line x1="' + cx + '" y1="' + (y - 28) + '" x2="' + cx + '" y2="' + (y - 50) + '" stroke="currentColor" stroke-width="2" class="f-pole"/>';
      s += '<polygon points="' + cx + ',' + (y - 50) + ' ' + (cx + 14) + ',' + (y - 45) + ' ' + cx + ',' + (y - 40) + '" class="f-flag"/>';
    }
    return s;
  }

  function islandSVG(w) {
    var n = w.n, p = POS[n], x = p.x, y = p.y;
    var prog = progress(worldApps(n));
    var home = state.classe === n;
    var s = '<g class="island" data-act="world" data-n="' + n + '" tabindex="0" role="button" aria-label="' +
      esc(w.monde + ', ' + w.nom + ', ' + n + 'e, ' + prog.seen + ' objets découverts sur ' + prog.total) + '">';
    if (home) {
      s += '<ellipse cx="' + x + '" cy="' + (y + 6) + '" rx="84" ry="42" fill="none" stroke="var(--pack)" stroke-width="4" class="pulse"/>';
    }
    s += '<g class="lift">';
    s += '<ellipse cx="' + x + '" cy="' + (y + 16) + '" rx="80" ry="32" class="f-sea2"/>';
    s += '<ellipse cx="' + x + '" cy="' + (y + 8) + '" rx="76" ry="35" class="f-foam"/>';
    s += '<ellipse cx="' + x + '" cy="' + (y + 6) + '" rx="71" ry="32" class="f-sand2"/>';
    s += '<ellipse cx="' + x + '" cy="' + (y + 1) + '" rx="69" ry="30" class="f-sand"/>';
    s += biome(n, x, y);
    s += '</g>';
    s += '<rect x="' + (x - 40) + '" y="' + (y + 32) + '" width="80" height="22" rx="7" class="f-wood plate-bg"/>';
    s += '<text x="' + (x - 32) + '" y="' + (y + 47) + '" class="plate-t">' + n + 'e</text>';
    s += '<text x="' + (x + 33) + '" y="' + (y + 47.5) + '" text-anchor="end" class="plate-s">★ ' + prog.seen + '/' + prog.total + '</text>';
    s += '</g>';
    return s;
  }

  function cloud(cls, x, y, k) {
    return '<g class="cloud ' + cls + '"><g transform="translate(' + x + ' ' + y + ') scale(' + k + ')">' +
      '<ellipse cx="0" cy="0" rx="22" ry="11" class="f-cloud"/><ellipse cx="-14" cy="4" rx="14" ry="8" class="f-cloud"/>' +
      '<ellipse cx="16" cy="4" rx="15" ry="8" class="f-cloud"/><ellipse cx="4" cy="-7" rx="13" ry="9" class="f-cloud"/></g></g>';
  }

  function mapSVG() {
    var s = '<svg viewBox="0 0 360 600" role="group" aria-label="Carte des quatre mondes du collège">';
    s += '<rect width="360" height="600" fill="var(--ocean)"/>';
    var waves = [[300, 560], [200, 572], [160, 440], [320, 480], [26, 392], [196, 256], [326, 262], [24, 150], [150, 54], [326, 36], [176, 176], [60, 330], [300, 190], [230, 470]];
    waves.forEach(function (v) {
      s += '<path class="wave" d="M' + v[0] + ' ' + v[1] + ' q5 -5 10 0 q5 -5 10 0"/>';
    });
    var path = 'M40 574 Q60 540 96 520 Q190 470 262 398 Q200 330 98 274 Q170 210 258 148';
    s += '<path d="' + path + '" class="f-path"/><path d="' + path + '" class="f-pathdot"/>';
    s += '<g><line x1="34" y1="584" x2="34" y2="556" stroke="var(--wood)" stroke-width="2.5"/>' +
      '<polygon points="34,556 52,562 34,568" class="f-flag"/><text x="20" y="596" class="start-t">DÉPART</text></g>';
    var order = [6, 5, 4, 3];
    order.forEach(function (n) { if (worldByN[n]) { s += islandSVG(worldByN[n]); } });
    if (state.classe && POS[state.classe]) {
      var p = POS[state.classe];
      s += '<g transform="translate(' + (p.x + 56) + ' ' + (p.y - 46) + ')" aria-hidden="true"><g class="bob">' +
        '<circle cx="0" cy="0" r="17" fill="var(--paper)" stroke="var(--pack-2)" stroke-width="3"/>' +
        '<text x="0" y="7" text-anchor="middle" font-size="19">🎒</text>' +
        '<polygon points="-6,15 6,15 0,24" fill="var(--pack-2)"/></g></g>';
    }
    s += cloud('c1', 300, 300, 1) + cloud('c2', 60, 52, 0.8) + cloud('c3', 190, 520, 0.7);
    s += '</svg>';
    return s;
  }

  function worldArtwork(n) {
    return {6:'prairie',5:'desert',4:'forest',3:'mountain'}[n] || 'prairie';
  }
  /* V4: illustrated dashboard, with independently clickable real HTML controls. */
  function featuredCard(id) {
    var a = byId[id] || byId.arena, d = discById[a.disc], url = urlOf(a);
    var poster = appArt(a,'v4-feature-art');
    return '<div class="v4-feature">' +
      '<div class="v4-feature-image">' + poster + '</div>' +
      '<div class="v4-feature-copy"><div class="v4-feature-top"><span class="v4-medal" aria-hidden="true">✦</span><div>' +
      '<h3>' + esc(a.nom) + '</h3><span class="v4-feature-meta">' + esc(d.nom) + ' · '+a.niveaux.map(function(n){return n+'e';}).join(' · ') + '</span></div></div>' +
      '<p class="v4-feature-text">' + esc(a.desc) + '</p>' +
      (url ? '<a class="v4-launch" href="' + esc(url) + '" target="_blank" rel="noopener" data-act="launch" data-id="'+a.id+'">▶ &nbsp; LANCER L’APPLICATION</a>' :
      '<button class="v4-launch" disabled>LIEN À VENIR</button>') +
      '<div class="v4-feature-actions"><button type="button" data-act="quickfav" data-id="'+a.id+'">' + (isFav(a.id)?'★ Retirer des favoris':'☆ Mettre en favori') + '</button>' +
      '<button type="button" data-act="item" data-id="'+a.id+'">ⓘ &nbsp; Voir les détails</button></div></div></div>';
  }
  function v4Card(a) {
    return '<button type="button" class="v4-game-card'+(ui.preview===a.id?' selected':'')+'" data-act="preview" data-id="'+a.id+'" aria-label="Prévisualiser '+esc(a.nom)+'" aria-pressed="'+(ui.preview===a.id)+'">'+
      '<span class="v4-game-picture">'+appArt(a,'v4-game-art')+'<span class="v4-card-star" aria-hidden="true">★</span></span>'+
      '<strong>'+esc(a.nom)+'</strong><span class="v4-game-pill">'+esc(discById[a.disc].nom)+'</span></button>';
  }
  function v4InventoryPreview() {
    var sample=['arena','books','geopins','mochi','survival','mtm','dinobuddy','cogni'];
    var html='<aside class="v4-inventory" aria-label="Mon sac d’aventurier"><div class="v4-inventory-banner">'+
      '<h2>MON SAC D’AVENTURIER</h2></div><div class="v4-inventory-body">'+
      '<div class="v4-filter-preview" aria-label="Accéder aux matières">';
    [['Tout','tout'],['Anglais','anglais'],['Français','francais'],['Maths','maths'],['Histoire','histoire'],['Géographie','geo']].forEach(function(x,i){
      html+='<button type="button" class="v4-filter-short'+(i===0?' active':'')+'" data-act="preview-disc" data-d="'+x[1]+'">'+x[0]+'</button>';
    });
    html+='</div><button type="button" data-act="bag" class="v4-search-preview" aria-label="Ouvrir le sac et rechercher une application">⌕ &nbsp; Rechercher une application…</button>';
    html+='<div class="v4-preview-grid">'+sample.filter(function(id){return !!byId[id];}).map(function(id){return v4Card(byId[id]);}).join('')+'</div>'+
      '<div id="v4Feature">'+featuredCard(ui.preview)+'</div></div></aside>';
    return html;
  }
  function v4Subjects() {
    var cls=state.classe || 6;
    var html='<section class="v4-subjects" aria-label="Choisis ta discipline"><div class="v4-scroll-title">Choisis ta discipline !</div><div class="v4-subject-grid">';
    DISCS.forEach(function(d){
      html+='<button type="button" class="v4-subject" data-act="go-disc" data-d="'+d.id+'" style="--disc-color:'+d.c+'">'+
        discIcon(d.id)+'</button>';
    });
    return html+'</div></section>';
  }
  function v4Extras() {
    var n=state.classe||6,q=questFor(n), all=progress(APPS);
    var qtxt=q ? esc(q.nom) : 'Explore une application de ton sac';
    return '<div class="v4-extra-row">'+v4Subjects()+
      '<section class="v4-sidequest"><div class="v4-scroll-title">Quête du jour</div><div class="v4-parchment"><p>'+qtxt+'</p>'+
      '<div class="v4-progress"><span style="width:'+(q&&state.seen[q.id]?'100':'0')+'%"></span></div>'+
      '<button type="button" data-act="quests">★ &nbsp; Voir ma quête →</button></div></section>'+
      '<section class="v4-tracker"><div class="v4-scroll-title">Mes découvertes</div><div class="v4-parchment"><p><strong>'+all.seen+' / '+all.total+'</strong> applications ouvertes</p>'+
      '<div class="v4-progress"><span style="width:'+pct(all)+'%"></span></div>'+
      '<button type="button" data-act="discoveries">Découvrir mon album →</button></div></section></div>';
  }
  /* V4.4 : accueil épuré. La carte reste l’unique contenu principal.
     Le sac et tous les outils sont accessibles uniquement par la navigation RPG.
     Les zones d’îles restent interactives pour un accès direct à chaque niveau. */

  /* Sélection éditoriale : valeurs publiques dans le catalogue, aperçu local facultatif. */
  function featuredItems() {
    // Automatic: newest catalog entries come first and push the last featured card out.
    // The public editorial selection is the starting point; older catalog entries are not recycled.
    // A local preview, when explicitly saved in Settings, can override this on one device.
    var source;
    if (Array.isArray(state.featuredLocal)) {
      source = state.featuredLocal;
    } else {
      var initial = DATA.a_la_une || [];
      var marker = DATA.a_la_une_auto_depuis;
      var markerIndex = APPS.findIndex(function(a){ return a.id === marker; });
      var newcomers = markerIndex < 0 ? [] : APPS.slice(markerIndex + 1).reverse().map(function(a){
        return { id:a.id, texte:a.desc };
      });
      source = newcomers.concat(initial);
    }
    var used = {};
    return source.filter(function(x){
      if(!x || !byId[x.id] || !urlOf(byId[x.id]) || used[x.id]) return false;
      used[x.id] = true;
      return true;
    }).slice(0, 3);
  }
  function renderFeatured() {
    var list = featuredItems();
    if (!list.length) return '';
    var html = '<section class="sac-featured" aria-labelledby="sac-featured-title">' +
      '<div class="sac-featured-heading"><span class="sac-featured-kicker">✦ À DÉCOUVRIR</span>' +
      '<h2 id="sac-featured-title">Les applications à la une</h2>' +
      '<p>Trois découvertes à essayer dans ton Sac’Ados !</p></div><div class="sac-featured-grid">';
    list.forEach(function(f){
      var a = byId[f.id], d = discById[a.disc];
      html += '<button type="button" class="sac-featured-card" data-act="item" data-id="'+esc(a.id)+'" aria-label="Découvrir '+esc(a.nom)+'">' +
        '<span class="sac-featured-art">'+appArt(a, 'sac-featured-img')+'</span>' +
        '<span class="sac-featured-info"><span class="sac-featured-topic">'+esc(d.nom)+' · '+esc(a.duree)+'</span>' +
        '<strong>'+esc(a.nom)+'</strong><span class="sac-featured-text">'+esc(f.texte || a.desc)+'</span>' +
        '<span class="sac-featured-cta">Découvrir l’application →</span></span></button>';
    });
    return html+'</div></section>';
  }
  function showFeaturedEditor() {
    var list = featuredItems(), html = '<button class="close-x" data-act="close" aria-label="Fermer">✕</button>' +
      '<h3>Applications à la une</h3><p>Choisis jusqu’à trois applications et écris une accroche pour donner envie de les découvrir. ' +
      'Par défaut, les nouvelles applications ajoutées au catalogue passent automatiquement en première position. « Prévisualiser ici » remplace temporairement cette sélection sur cet appareil seulement. Utilise « Revenir à la sélection publique » pour réactiver la rotation automatique.</p>';
    for (var i=0;i<3;i++) {
      var item=list[i] || {id:'',texte:''};
      html += '<div class="sac-featured-edit"><label for="feature-app-'+i+'"><b>À la une '+(i+1)+'</b></label>' +
        '<select id="feature-app-'+i+'" class="feature-app"><option value="">— Aucune —</option>';
      sortApps(APPS).forEach(function(a){
        html += '<option value="'+esc(a.id)+'"'+(a.id===item.id?' selected':'')+'>'+esc(a.nom)+'</option>';
      });
      html += '</select><label for="feature-text-'+i+'">Accroche</label>' +
        '<textarea id="feature-text-'+i+'" class="feature-text" rows="3" maxlength="230" placeholder="Pourquoi découvrir cette application ?">'+esc(item.texte)+'</textarea></div>';
    }
    html += '<div class="actions"><button class="btn primary" data-act="featured-save">Prévisualiser ici</button>' +
      '<button class="btn" data-act="featured-json">Exporter le catalogue</button>' +
      '<button class="btn" data-act="featured-reset">Revenir à la sélection publique</button></div>' +
      '<div id="featureExport"></div>';
    openModal(html);
  }
  function readFeaturedEditor() {
    var modal = $('modal'), items=[], used={};
    for(var i=0;i<3;i++) {
      var id=modal.querySelector('#feature-app-'+i).value;
      var txt=modal.querySelector('#feature-text-'+i).value.trim().slice(0,230);
      if(id && byId[id] && !used[id]) {items.push({id:id,texte:txt});used[id]=true;}
    }
    return items;
  }

  function renderMap() {
    var html = '<div class="v4-worldside v44-home">' +
      '<section class="v4-map-panel v44-world-map" aria-label="Carte interactive des quatre mondes de Sac’Ados">' +
      '<img src="assets/worlds/kingdom-map.webp" alt="Carte illustrée de Sac’Ados avec les mondes de 6e, 5e, 4e et 3e" width="1536" height="875" fetchpriority="high" draggable="false">';
    WORLDS.forEach(function (w) {
      var pr = progress(w.n === 3 ? APPS : worldApps(w.n));
      var mine = state.classe === w.n;
      html += '<button type="button" class="map-hit hit-' + w.n + (mine ? ' is-mine' : '') + '" data-act="world" data-n="' + w.n + '" aria-label="Entrer dans le monde de ' + w.n + 'e : ' + esc(w.nom) + (mine ? ' (ton île)' : '') + ' ; ' + pr.seen + ' applications découvertes sur ' + pr.total + '">' +
        '<span class="v44-zone-label" aria-hidden="true">' + w.n + 'e</span>' + (mine ? '<span class="v6-mine" aria-hidden="true">📍 Ton île</span>' : '') + '</button>';
    });
    html += '</section><p class="sr" id="mapHelp">Choisis une île sur la carte pour explorer ses applications, ou touche Mon sac dans le menu inférieur.</p></div>';
    $('view').innerHTML = html;
  }

  /* ---------- Monde : le sac ---------- */
  function questFor(n) {
    var list = worldApps(n).filter(function (a) { return !!urlOf(a); });
    if (!list.length) { return null; }
    var fresh = list.filter(function (a) { return !state.seen[a.id]; });
    var pool = sortApps(fresh.length ? fresh : list);
    var d = new Date();
    var seed = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate() + n * 7;
    return pool[seed % pool.length];
  }

  function slotHTML(a) {
    var d=discById[a.disc], tag='';
    if(a.bientot) tag='<span class="tag soon">Bientôt</span>';
    else if(state.seen[a.id]) tag='<span class="tag seen">✓ Ouverte</span>';
    else if(a.nouveau) tag='<span class="tag new">Nouveau</span>';
    var fav=isFav(a.id)?'<span class="tag fav" aria-label="Dans tes favoris">★</span>':'';
    return '<button type="button" class="slot" data-act="item" data-id="'+a.id+'" style="'+discStyle(a)+'" aria-label="Voir '+esc(a.nom)+', '+esc(d.nom)+'">'+
      '<span class="slot-art">'+appArt(a,'pixel-poster')+'</span>'+
      fav+tag+'<span class="slot-card-info"><span class="slot-name">'+esc(a.nom)+'</span>'+
      '<span class="slot-sub">'+esc(d.nom)+' · '+esc(a.duree)+'</span>' +
      (a.brevet ? '<span class="brevet-card-label">🎓 SPÉCIAL BREVET</span>' : '') + '</span></button>';
  }

  /* V130 — recherche globale, tolérante aux accents, mots multiples et synonymes. */
  var searchAliases = {
    anglais: 'english langue vocabulaire grammaire verbs verbes',
    espagnol: 'spanish espanol conjugaison conjuguer verbes',
    maths: 'mathematiques mathematique calcul geometrie nombres fractions equations',
    francais: 'français orthographe conjugaison lecture ecriture',
    histoire: 'historique chronologie passe',
    geo: 'geographie pays cartes monde',
    svt: 'biologie sciences nature',
    physique: 'chimie sciences experiences',
    emc: 'citoyennete citoyen',
    jouer: 'jeu jeux ludique gaming aventure',
    entrainer: 'exercice exercices revision reviser entrainement pratiquer',
    comprendre: 'cours lecon methode apprendre explication',
    lire: 'lecture textes livres',
    soin: 'bien etre sante'
  };
  function searchWords(q) {
    return fold(q).replace(/[^a-z0-9]+/g, ' ').trim().split(/\s+/).filter(Boolean);
  }
  function searchText(a) {
    var d=discById[a.disc], t=typeById[a.type];
    return fold([a.id,a.nom,a.desc,d.nom,t.nom,searchAliases[a.disc]||'',searchAliases[a.type]||''].join(' '));
  }
  function searchMatches(a, words) {
    var hay=searchText(a), parts=hay.split(/[^a-z0-9]+/).filter(Boolean);
    return words.every(function(word){
      if(hay.indexOf(word)!==-1)return true;
      if(word.length<4)return false;
      return parts.some(function(part){
        if(Math.abs(part.length-word.length)>2)return false;
        var prev=Array.from({length:part.length+1},function(_,i){return i;});
        for(var i=1;i<=word.length;i++){
          var cur=[i];
          for(var k=1;k<=part.length;k++)cur[k]=Math.min(cur[k-1]+1,prev[k]+1,prev[k-1]+(word[i-1]===part[k-1]?0:1));
          prev=cur;
        }
        return prev[part.length]<=(word.length>=7?2:1);
      });
    });
  }
  function filtered() {
    var words=searchWords(ui.query);
    if(words.length) return APPS.filter(function(a){return searchMatches(a,words);});
    return (ui.allMode ? APPS : worldApps(ui.world)).filter(function(a){
      if(ui.pocket==='brevet' && !a.brevet)return false;
      if(ui.pocket!=='tout' && ui.pocket!=='brevet' && a.type!==ui.pocket)return false;
      if(ui.disc!=='tout' && a.disc!==ui.disc)return false;
      return true;
    });
  }

  function renderGrid() {
    var list = filtered(), html = '';
    if (!list.length) {
      html = ui.query.trim() ? '<div class="empty"><b>Aucun résultat pour « '+esc(ui.query)+' »</b>Essaie un autre mot, une matière ou un nom d’application.</div>' : '<div class="empty"><b>Cette poche est vide</b>Choisis une autre poche ou une autre matière.</div>';
    } else if (ui.pocket === 'brevet') {
      html += '<div class="brevet-results-head"><span class="brevet-kicker">🎓 OBJECTIF BREVET</span><h2>Prépare ton DNB, une mission à la fois !</h2><p>Révise les matières du brevet et découvre des outils pour mémoriser et t’organiser. Une application ouverte ne signifie pas qu’un exercice est réussi.</p></div>';
      var brevetSubjects = [{id:'toutes',nom:'Toutes matières'},{id:'francais',nom:'Français'},{id:'maths',nom:'Mathématiques'},{id:'histoire',nom:'Histoire'},{id:'geo',nom:'Géographie'}];
      brevetSubjects.forEach(function(sub) {
        var part = sortApps(list.filter(function(a){return a.disc===sub.id;}));
        if (!part.length) return;
        html += '<h3 class="sec-h">🎓 '+esc(sub.nom)+'</h3><div class="grid">'+part.map(slotHTML).join('')+'</div>';
      });
    } else if (ui.pocket === 'tout') {
      TYPES.forEach(function (t) {
        var part = sortApps(list.filter(function (a) { return a.type === t.id; }));
        if (!part.length) { return; }
        html += '<h3 class="sec-h">' + typeIcon(t.id) + esc(t.nom) + ' <small>' + esc(t.desc) + '</small></h3>';
        html += '<div class="grid">' + part.map(slotHTML).join('') + '</div>';
      });
    } else {
      html = '<div class="grid">' + sortApps(list).map(slotHTML).join('') + '</div>';
    }
    if (ui.query.trim()) html = '<p class="search-results-count" role="status">🔎 '+list.length+' application'+(list.length>1?'s':'')+' trouvée'+(list.length>1?'s':'')+' dans tout Sac’Ados</p>' + html;
    $('grid').innerHTML = html;
  }

  function progressText(p) {
    if (!p.seen) return 'Tu n’as encore ouvert aucune des '+p.total+' applis. Choisis-en une et lance-toi !';
    if (p.seen >= p.total) return 'Bravo, tu as ouvert les '+p.total+' applis ! 🏆';
    return 'Tu as ouvert '+p.seen+' appli'+(p.seen>1?'s':'')+' sur '+p.total+'. Continue l’exploration !';
  }

  function renderWorld() {
    var n=ui.world,w=worldByN[n],all=ui.allMode ? APPS : worldApps(n),p=progress(all);
    var html='<div class="v4-world-intro"><button class="v4-return" data-act="map">← CARTE DES MONDES</button>'+
      '<div><span class="v4-world-kicker">'+(ui.allMode ? (n === 3 ? 'MONDE 3e · '+esc(w.nom)+' · TOUT LE SAC' : 'TOUT LE SAC · TOUS NIVEAUX') : 'MONDE '+(7-n)+' · CLASSE DE '+n+'e')+'</span>'+
      '<h1>'+(ui.allMode && n !== 3 ? 'Tout mon sac' : esc(w.nom))+'</h1><p>'+progressText(p)+'</p>'+
      (ui.allMode && n !== 3 ? '<button type="button" class="v6-scope" data-act="world" data-n="'+n+'">Voir seulement les applis de '+n+'e →</button>' :
       (!ui.allMode ? '<button type="button" class="v6-scope" data-act="bag">Voir tout le sac →</button>' : ''))+
      '</div></div>'+
      
      '<section class="pack" aria-label="Ton inventaire"><div class="v4-inventory-banner"><h2>MON SAC D’AVENTURIER</h2><span>'+(ui.allMode ? 'TOUS NIVEAUX' : 'CLASSE DE '+n+'e')+' · '+all.length+' APPLICATIONS</span></div>'+
      '<div class="pack-body">';
    var q=ui.allMode ? null : questFor(n);
    if(q) html+='<div class="v4-quest-inline"><span>★ &nbsp; QUÊTE DU JOUR : '+esc(q.nom)+'</span><button type="button" data-act="item" data-id="'+q.id+'">DÉCOUVRIR →</button></div>';
    if(n===3) html+='<div class="brevet-promo"><span class="brevet-promo-icon">'+brevetIcon('brevet-promo-image')+'</span><div><strong>Objectif Brevet</strong><p>Prépare le DNB avec des outils de révision choisis pour toi.</p></div><button type="button" data-act="brevet-open">Découvrir →</button></div>';
    html+='<div class="pockets" role="tablist" aria-label="Types d’applications">'+
      '<button class="pocket" role="tab" data-act="pocket" data-p="tout" aria-selected="'+(ui.pocket==='tout')+'">Toutes <span class="n">'+all.length+'</span></button>';
    if(ui.allMode || n===3){
      var brevetCount=all.filter(function(a){return !!a.brevet;}).length;
      html+='<button class="pocket brevet-pocket" role="tab" data-act="pocket" data-p="brevet" aria-selected="'+(ui.pocket==='brevet')+'">'+brevetIcon('pixel-small-icon sac-category-icon')+'<span>Objectif Brevet</span><span class="n">'+brevetCount+'</span></button>';
    }
    TYPES.forEach(function(t){var count=all.filter(function(a){return a.type===t.id;}).length;
      if(count)html+='<button class="pocket" role="tab" data-act="pocket" data-p="'+t.id+'" aria-selected="'+(ui.pocket===t.id)+'">'+typeIcon(t.id)+'<span>'+esc(t.nom)+'</span><span class="n">'+count+'</span></button>';
    });
    html+='</div><div class="v4-inventory-controls"><label class="search"><span aria-hidden="true">⌕</span><span class="sr">Rechercher une application</span>'+
      '<input id="q" type="search" placeholder="Nom, matière, thème, activité…" value="'+esc(ui.query)+'" autocomplete="off"></label>'+
      '<div class="chips" role="group" aria-label="Matières">'+
      '<button class="chip" data-act="disc" data-d="tout" aria-pressed="'+(ui.disc==='tout')+'">Toutes</button>';
    DISCS.forEach(function(d){if(!all.some(function(a){return a.disc===d.id;}))return;
      html+='<button class="chip" data-act="disc" data-d="'+d.id+'" aria-pressed="'+(ui.disc===d.id)+'">'+discIcon(d.id)+'</button>';
    });
    html+='</div></div><div id="grid"></div></div></section>';
    $('view').innerHTML=html;renderGrid();
    var inp=$('q');inp.addEventListener('input',function(){ui.query=inp.value;renderGrid();});
  }

  /* ---------- Barre de raccourcis ---------- */
  function renderHotbar() {
    var html = '<div class="hb-inner"><span class="hb-label">Mes favoris · '+state.favorites.length+'</span>';
    for (var i = 0; i < MAXFAV; i++) {
      var id = state.favorites[i], a = id ? byId[id] : null;
      if (a && urlOf(a)) {
        html += '<button class="hb-remove" data-act="remove-shortcut" data-id="' + a.id + '" aria-label="Retirer ' + esc(a.nom) + ' des favoris" title="Retirer ce favori">×</button>';
        html += '<a class="hb-slot lnk" href="' + esc(urlOf(a)) + '" target="_blank" rel="noopener" data-act="launch" data-id="' + a.id + '" title="Lancer ' + esc(a.nom) + '" aria-label="Lancer ' + esc(a.nom) + '">' + appArt(a, 'pixel-shortcut-art') + '</a>';
      } else if (a) {
        html += '<button class="hb-remove" data-act="remove-shortcut" data-id="' + a.id + '" aria-label="Retirer ' + esc(a.nom) + ' des favoris" title="Retirer ce favori">×</button>';
        html += '<button class="hb-slot" data-act="item" data-id="' + a.id + '" title="' + esc(a.nom) + '" aria-label="' + esc(a.nom) + '">' + appArt(a, 'pixel-shortcut-art') + '</button>';
      } else {
        html += '<button class="hb-slot empty-s" data-act="hot-empty" aria-label="Emplacement libre">＋</button>';
      }
    }
    html += '</div>';
    $('hotbar').innerHTML = html;
  }

  function renderHeader() {
    $('appName').textContent = CFG.nom;
    $('appSub').textContent = CFG.sousTitre;
    var p = progress(APPS);
    $('loot').innerHTML = '★ ' + p.seen + ' / ' + p.total;
    $('loot').setAttribute('aria-label', p.seen + ' objets découverts sur ' + p.total);
    var soundButton = $('soundToggle');
    if (soundButton) { soundButton.textContent = state.sound ? '♫' : '♩'; soundButton.setAttribute('aria-pressed', String(!!state.sound)); soundButton.setAttribute('aria-label', state.sound ? 'Désactiver les sons rétro' : 'Activer les sons rétro'); }
    document.documentElement.className = (state.lexend ? 'lexend ' : '') + (state.calme ? 'calme' : '');
  }

  var lastView = null;
  function render() {
    var viewKey = ui.view + ':' + ui.world + ':' + ui.allMode;
    if (lastView !== null && viewKey !== lastView && $('toast')) { clearTimeout(toastTimer); $('toast').innerHTML = ''; }
    if (lastView !== null && viewKey !== lastView && window.SacAdosStats) {
      window.SacAdosStats.sectionViewed(ui.view);
    }
    lastView = viewKey;
    // Preserve the real RPG navigation between HTML rerenders, including when it
    // lives inside the overworld panel on desktop.
    var nav = document.querySelector('.rpg-bottom-nav');
    if (nav && nav.parentElement !== document.body) document.body.appendChild(nav);
    renderHeader();
    if ($('hotbar')) $('hotbar').setAttribute('data-open','false');
    if ($('shortcutToggle')) $('shortcutToggle').setAttribute('aria-expanded','false');
    if (ui.view === 'world' && ui.world) { renderWorld(); }
    else if (ui.view === 'quests') { renderQuests(); }
    else if (ui.view === 'discoveries') { renderDiscoveries(); }
    else { renderMap(); }
    renderHotbar();
    if (ui.view === 'map' && nav && document.querySelector('.v4-worldside')) {
      document.querySelector('.v4-worldside').appendChild(nav);
    }
    document.querySelectorAll('.main-tab').forEach(function(tab){
      var on = tab.getAttribute('data-tab') === ui.view;
      if (on) tab.setAttribute('aria-current','page');
      else tab.removeAttribute('aria-current');
    });
  }

  /* ---------- Journal & découvertes ---------- */
  function renderDaily(q, n, w) {
    var where = '<span class="daily-world">Monde '+n+'e · '+esc(w.nom)+'</span>';
    if (!q) {
      return '<section class="daily-card daily-empty" aria-labelledby="daily-title"><div class="daily-body">' +
        '<div class="daily-top"><span class="daily-pill">✦ Découverte du jour</span>'+where+'</div>' +
        '<h2 id="daily-title">Pas encore d’appli ici</h2><p class="daily-desc">Aucune application de ce monde n’a encore de lien. Fouille dans ton sac en attendant !</p>' +
        '<button type="button" class="daily-cta" data-act="bag">Ouvrir mon sac →</button></div></section>';
    }
    var d = discById[q.disc] || {nom:'', emoji:''}, t = typeById[q.type] || {nom:'', emoji:''}, seen = !!state.seen[q.id];
    return '<section class="daily-card'+(seen?' is-seen':'')+'" aria-labelledby="daily-title">' +
      '<button type="button" class="daily-art" data-act="item" data-id="'+esc(q.id)+'" tabindex="-1" aria-hidden="true">'+appArt(q, 'daily-img')+'</button>' +
      '<div class="daily-body">' +
        '<div class="daily-top"><span class="daily-pill">✦ Découverte du jour</span>'+where+'</div>' +
        '<h2 id="daily-title">'+esc(q.nom)+'</h2>' +
        '<ul class="daily-chips" aria-label="Infos">' +
          (d.nom ? '<li>'+d.emoji+' '+esc(d.nom)+'</li>' : '') +
          (t.nom ? '<li>'+t.emoji+' '+esc(t.nom)+'</li>' : '') +
          (q.duree ? '<li>⏱ '+esc(q.duree)+'</li>' : '') +
          (seen ? '<li class="daily-seen">✓ Déjà ouverte</li>' : '') +
        '</ul>' +
        '<p class="daily-desc">'+esc(q.desc)+'</p>' +
        '<button type="button" class="daily-cta" data-act="item" data-id="'+esc(q.id)+'">'+(seen ? 'Y retourner →' : 'Je découvre →')+'</button>' +
      '</div></section>';
  }

  function renderQuests() {
    var n=state.classe || 6, q=questFor(n), w=worldByN[n];
    var html='<div class="page-intro"><span class="eyebrow">JOURNAL DE L’AVENTURIER</span>' +
      '<h1 class="h1">Mes quêtes</h1><p class="lede">Chaque jour, une application à explorer dans ton monde. Une application ouverte n’est pas un exercice validé.</p></div>';
    html += renderFeatured();
    html += renderDaily(q, n, w);
    html+='<div class="section-line"><div><span class="eyebrow">AUTRES AVENTURES</span><h2>Explorer un autre monde</h2></div></div><div class="mini-worlds">';
    WORLDS.forEach(function(ww){
      html+='<button class="mini-world" data-act="world" data-n="'+ww.n+'"><img src="assets/worlds/'+worldArtwork(ww.n)+'.webp" alt="" loading="lazy">' +
        '<strong>'+ww.n+'e</strong><span>'+esc(ww.nom)+'</span> →</button>';
    });
    html+='</div>';
    html+='<section class="quest-category-section" aria-labelledby="quest-category-heading">'+
      '<div class="section-line"><div><span class="eyebrow">CHOISIS TON AVENTURE</span><h2 id="quest-category-heading">Les cinq catégories</h2></div></div>'+
      '<div class="quest-category-grid">';
    TYPES.forEach(function(t){
      html+='<button class="quest-category-button" type="button" data-act="quest-category" data-p="'+t.id+'" aria-label="Explorer : '+esc(t.nom)+'">'+
        typeIcon(t.id)+'<span>'+esc(t.nom)+'</span></button>';
    });
    html+='</div></section>';
    $('view').innerHTML=html;
  }
  function renderDiscoveries() {
    var available=APPS.filter(function(a){return !!urlOf(a);});
    var seen=sortApps(available.filter(function(a){return !!state.seen[a.id];}));
    var p=progress(APPS);
    var html='<div class="page-intro"><span class="eyebrow">CARNET DE COLLECTION</span><h1 class="h1">🏅 Mes découvertes</h1>' +
      '<p class="lede">Retrouve les applications que tu as ouvertes et celles qui restent à explorer.</p></div>' +
      '<div class="discover-totals"><strong>'+p.seen+' <small>/ '+p.total+'</small></strong>' +
      '<div><h2>Applications ouvertes</h2><span class="bar" aria-hidden="true"><i style="width:'+pct(p)+'%"></i></span>' +
      '<p>Le compteur indique les applications lancées, pas les activités terminées.</p></div></div>';
    var favList=state.favorites.map(function(id){return byId[id];}).filter(function(a){return a && !!urlOf(a);});
    html+='<div class="section-line"><div><span class="eyebrow">MA SÉLECTION</span><h2>⭐ Mes favoris ('+favList.length+')</h2></div></div>';
    html+='<p class="lede">Ajoute autant d’applications que tu veux avec l’étoile. Les six premiers favoris sont dans la barre rapide.</p>';
    if(favList.length) html+='<div class="grid">'+favList.map(slotHTML).join('')+'</div>';
    else html+='<div class="empty pixel-empty"><b>Pas encore de favoris !</b>Ouvre une fiche et sélectionne « Mettre en favori ».</div>';
    html+='<div class="section-line"><div><span class="eyebrow">MON ALBUM</span><h2>'+(seen.length?'Mes trouvailles':'Aucune découverte pour le moment')+'</h2></div></div>';
    if(seen.length) html+='<div class="grid">'+seen.map(slotHTML).join('')+'</div>';
    else html+='<div class="empty pixel-empty"><b>Ton album attend ses premières découvertes !</b>Ouvre une application depuis ton sac pour la retrouver ici.</div>';
    html+='<div class="bottom-action"><button class="btn primary" data-act="bag">🎒 Explorer mon sac →</button></div>';
    $('view').innerHTML=html;
  }

  /* ---------- Fenêtres ---------- */
  var lastFocus = null;
  function openModal(html, locked) {
    lastFocus = document.activeElement;
    $('modal').innerHTML = '<div class="overlay" data-locked="' + (locked ? '1' : '0') + '"><div class="sheet" role="dialog" aria-modal="true">' + html + '</div></div>';
    var f = $('modal').querySelector('button, a, input');
    if (f) { f.focus(); }
  }
  function closeModal() {
    $('modal').innerHTML = '';
    if (lastFocus && lastFocus.focus && document.body.contains(lastFocus)) { lastFocus.focus(); }
  }
  function modalOpen() { return !!$('modal').firstChild; }

  function showItem(id) {
    var a = byId[id]; if (!a) { return; }
    var d = discById[a.disc], t = typeById[a.type], url = urlOf(a);
    var grades=a.niveaux.map(function(n){return '<span class="v42-grade">'+n+'e</span>';}).join('');
    var html = '<button type="button" class="close-x v42-close" data-act="close" aria-label="Fermer cette fenêtre">✕</button>';
    html += '<div class="v42-detail">'+
      '<div class="v42-detail-cover" role="img" aria-label="Illustration de '+esc(a.nom)+'">'+appArt(a, 'pixel-modal-poster')+'</div>'+
      '<div class="v42-detail-info"><span class="v42-overline">✦ FICHE DE L’AVENTURIER</span>'+
      '<h3 id="v42-modal-heading">'+esc(a.nom)+'</h3>'+
      '<div class="v42-badges"><span class="v42-tag">'+discIcon(d.id)+esc(d.nom)+'</span><span class="v42-tag">'+typeIcon(t.id)+esc(t.nom)+'</span></div>'+
      '<p class="v42-detail-desc">'+esc(a.desc)+'</p>'+
      '<div class="v42-grades"><strong>Pour les classes :</strong> '+grades+'</div>'+
      '<p class="v42-duration">◷ Durée indicative : '+esc(a.duree)+'</p>';
    if (url) {
      html += '<a class="v42-play" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer" data-act="launch" data-id="'+a.id+'">▶ &nbsp; LANCER L’APPLICATION</a>';
    } else {
      html += '<button type="button" class="v42-play" disabled>'+(a.bientot?'Bientôt disponible':'Lien à venir')+'</button>';
    }
    html += '<button type="button" class="v42-favorite" data-act="quickfav" data-id="'+a.id+'">'+(isFav(a.id)?'★ Retirer des favoris':'☆ Mettre en favori')+'</button>';
    html += '<p class="v42-favorite-hint">★ Favoris illimités · les 6 premiers apparaissent dans la barre rapide.</p>';
    if (state.seen[a.id]) html += '<p class="v42-opened">✓ Application déjà ouverte</p>';
    html += '</div></div>';
    openModal(html);
    var box=$('modal').querySelector('.sheet');
    if(box) box.setAttribute('aria-labelledby','v42-modal-heading');
  }

  function classPickHTML() {
    var h = '<div class="class-pick">';
    WORLDS.forEach(function (w) {
      h += '<button data-act="setclass" data-n="' + w.n + '" class="' + (state.classe === w.n ? 'on' : '') + '">' +
        '<span class="e" aria-hidden="true">' + worldIcon(w.n) + '</span><span class="l">' + w.n + 'e</span><span class="s">' + esc(w.nom) + '</span></button>';
    });
    return h + '</div>';
  }

  function showWelcome() {
    var html = '<h3>Bienvenue dans ton ' + esc(CFG.nom) + ' 🎒</h3>' +
      '<p>Toutes les applis du collège sont rangées ici, île par île. Pour commencer, dis-nous en quelle classe tu es.</p>' +
      classPickHTML() + '<p class="note">Tu pourras changer de classe à tout moment dans les réglages ⚙️.</p>';
    openModal(html, true);
  }

  function showSettings() {
    var html = '<button class="close-x" data-act="close" aria-label="Fermer">✕</button><h3>Réglages</h3>';
    html += '<p style="margin-bottom:0"><b>Ma classe</b></p>' + classPickHTML();
    html += '<div class="row"><span><b>Police très lisible</b><small>Lexend, plus aérée</small></span>' +
      '<button class="switch" role="switch" data-act="toggle" data-k="lexend" aria-checked="' + !!state.lexend + '" aria-label="Police très lisible"></button></div>';
    html += '<div class="row"><span><b>Mode calme</b><small>Sans animations</small></span>' +
      '<button class="switch" role="switch" data-act="toggle" data-k="calme" aria-checked="' + !!state.calme + '" aria-label="Mode calme"></button></div>';
    html += '<div class="row"><span><b>Sons de jeux vidéo</b><small>Petites notes rétro au clic</small></span>' +
      '<button class="switch" role="switch" data-act="toggle" data-k="sound" aria-checked="' + !!state.sound + '" aria-label="Sons de jeux vidéo"></button></div>';
    html += '<div class="row"><span><b>Recommencer</b><small>Efface tes découvertes et tes favoris</small></span>' +
      '<button class="btn" data-act="reset">Tout effacer</button></div>';
    html += '<div class="row"><span><b>À la une</b><small>Choisir les applications mises en avant et leurs accroches</small></span>' +
      '<button class="btn dark" data-act="featured-edit">Configurer</button></div>';
    html += '<div class="row"><span><b>Espace prof</b><small>Ajouter les liens des applis</small></span>' +
      '<button class="btn dark" data-act="prof">Ouvrir</button></div>';
    openModal(html);
  }

  function showProf() {
    var html = '<button class="close-x" data-act="close" aria-label="Fermer">✕</button><h3>Espace prof</h3>';
    html += '<p>Colle l’adresse de chaque appli. « Tester ici » enregistre les liens sur cet appareil seulement. Pour que tous les élèves les voient, génère le catalogue et remplace le bloc <code>catalogue</code> du fichier.</p>';
    html += '<div class="prof-list">';
    sortApps(APPS).forEach(function (a) {
      html += '<div class="prof-item"><label for="u-' + a.id + '">' + appArt(a, 'pixel-prof-art') + ' ' + esc(a.nom) + '</label>' +
        '<input id="u-' + a.id + '" data-id="' + a.id + '" type="url" placeholder="https://brot2you.github.io/…" value="' + esc(urlOf(a)) + '"></div>';
    });
    html += '</div><div class="actions"><button class="btn" data-act="prof-save">Tester ici</button><button class="btn primary" data-act="prof-json">Générer le catalogue</button></div>';
    html += '<div id="jsonOut"></div>';
    openModal(html);
  }

  function readProfInputs() {
    var inputs = $('modal').querySelectorAll('.prof-item input');
    var urls = {};
    for (var i = 0; i < inputs.length; i++) {
      var v = inputs[i].value.trim();
      if (v) { urls[inputs[i].getAttribute('data-id')] = v; }
    }
    return urls;
  }

  var toastTimer = null;
  function toast(msg) {
    var t = $('toast');
    t.innerHTML = '<div class="toast">' + esc(msg) + '</div>';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.innerHTML = ''; }, 2600);
  }

  /* Original 8-bit menu effects synthesized locally: no download, no external library.
     Audio starts only after a user interaction; the persistent mute switch is respected. */
  var sfxCtx = null;
  function playSfx(mode) {
    if (!state.sound) return;
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!sfxCtx) sfxCtx = new Ctx();
      if (sfxCtx.state === 'suspended') sfxCtx.resume().catch(function(){});
      var notes = mode === 'open' ? [[523,.0,.045],[659,.06,.045],[784,.12,.10]] :
                  mode === 'star' ? [[659,0,.05],[880,.055,.095]] :
                  mode === 'back' ? [[520,0,.045],[390,.06,.06]] :
                  [[520,0,.055],[680,.055,.045]];
      notes.forEach(function(note){
        var osc=sfxCtx.createOscillator(),gain=sfxCtx.createGain(),t=sfxCtx.currentTime+note[1];
        osc.type='square';osc.frequency.setValueAtTime(note[0],t);
        gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.035,t+.007);
        gain.gain.exponentialRampToValueAtTime(.0001,t+note[2]);
        osc.connect(gain);gain.connect(sfxCtx.destination);osc.start(t);osc.stop(t+note[2]+.007);
      });
    } catch(err) { /* no sound device / blocked by browser -> silently continue */ }
  }

  /* ---------- Actions ---------- */
  function openWorld(n, showAll) {
    ui.view = 'world'; ui.world = n; ui.allMode = !!showAll || n === 3; ui.pocket = 'tout'; ui.disc = 'tout'; ui.query = '';
    render();
    window.scrollTo(0, 0);
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-act]') : null;
    if (!t) {
      var ov = e.target.className === 'overlay' ? e.target : null;
      if (ov && ov.getAttribute('data-locked') !== '1') { closeModal(); }
      return;
    }
    var act = t.getAttribute('data-act');
    var id = t.getAttribute('data-id');
    if (act === 'sound-toggle') {
      state.sound = !state.sound; save(); renderHeader();
      if (state.sound) playSfx('star');
      toast(state.sound ? 'Sons rétro activés' : 'Sons coupés');
      return;
    }
    playSfx(act === 'launch' ? 'open' : (act === 'fav' || act === 'quickfav' ? 'star' : (act === 'map' || act === 'close' ? 'back' : 'tap')));

    if (act === 'remove-shortcut') {
      var pos=state.favorites.indexOf(id);
      if(pos!==-1){
        state.favorites.splice(pos,1);
        if(window.SacAdosStats)window.SacAdosStats.favoriteChanged(id,false);
        save();render();toast('Favori retiré');
      }
      return;
    }
    if (act === 'hot-toggle') {
      var panel=$('hotbar'), trigger=$('shortcutToggle');
      var open=panel.getAttribute('data-open') !== 'true';
      panel.setAttribute('data-open', String(open));
      trigger.setAttribute('aria-expanded', String(open));
      return;
    }
    if (act === 'preview') {
      ui.preview = id;
      var pane=$('v4Feature'); if(pane)pane.innerHTML=featuredCard(id);
      document.querySelectorAll('.v4-game-card').forEach(function(b){
        var on=b.getAttribute('data-id')===id;
        b.classList.toggle('selected',on);b.setAttribute('aria-pressed',String(on));
      });return;
    }
    if (act === 'preview-disc') {
      ui.view='world';ui.world=state.classe||6;ui.disc=t.getAttribute('data-d');ui.pocket='tout';ui.query='';render();window.scrollTo(0,0);return;
    }
    if (act === 'go-disc') {
      ui.view='world';ui.world=state.classe||6;ui.disc=t.getAttribute('data-d');ui.pocket='tout';ui.query='';render();window.scrollTo(0,0);return;
    }
    if (act === 'quickfav') {
      var wasFavorite = isFav(id);
      if(wasFavorite)state.favorites.splice(state.favorites.indexOf(id),1);
      else state.favorites.push(id);
      if (window.SacAdosStats) window.SacAdosStats.favoriteChanged(id, !wasFavorite);
      save();render();
      var pane=$('v4Feature');if(pane)pane.innerHTML=featuredCard(id);
      if(modalOpen())showItem(id);
      toast(isFav(id)?'Ajouté aux favoris ⭐':'Favori retiré');return;
    }
    if (act === 'world') { openWorld(parseInt(t.getAttribute('data-n'), 10)); }
    else if (act === 'map') { ui.view = 'map'; render(); window.scrollTo(0, 0); }
    else if (act === 'bag') { ui.allMode = true; openWorld(state.classe || ui.world || 6, true); }
    else if (act === 'quests') { ui.view = 'quests'; render(); window.scrollTo(0, 0); }
    else if (act === 'discoveries') { ui.view = 'discoveries'; render(); window.scrollTo(0, 0); }
    else if (act === 'quest-category') {
      var category=t.getAttribute('data-p');
      if(!typeById[category])return;
      ui.view='world'; ui.world=state.classe||6; ui.pocket=category;ui.disc='tout';ui.query='';
      render();window.scrollTo(0,0);
    }
    else if (act === 'brevet-open') {
      ui.view='world';ui.world=3;ui.allMode=true;ui.pocket='brevet';ui.disc='tout';ui.query='';render();window.scrollTo(0,0);
    }
    else if (act === 'pocket') { ui.pocket = t.getAttribute('data-p'); ui.disc='tout'; renderWorld(); }
    else if (act === 'disc') { ui.disc = t.getAttribute('data-d'); renderWorld(); }
    else if (act === 'item') {
      if (window.SacAdosStats) window.SacAdosStats.appViewed(id);
      showItem(id);
    }
    else if (act === 'launch') {
      if (window.SacAdosStats) window.SacAdosStats.appLaunched(id);
      var first = !state.seen[id];
      state.seen[id] = 1; save();
      setTimeout(function () {
        if (modalOpen()) { closeModal(); }
        render();
        if (first) { toast('Nouvel objet découvert : ' + byId[id].nom + ' 🏅'); }
      }, 350);
    }
    else if (act === 'hot-empty') { toast('Pour remplir cette place, ajoute des favoris depuis les fiches ★'); }
    else if (act === 'close') { closeModal(); }
    else if (act === 'settings') { showSettings(); }
    else if (act === 'setclass') {
      var wasNew = !state.classe;
      state.classe = parseInt(t.getAttribute('data-n'), 10); save();
      closeModal();
      if (wasNew) { ui.view = 'map'; render(); toast('C’est parti ! Ton île t’attend sur la carte.'); }
      else { render(); toast('Classe enregistrée : ' + state.classe + 'e'); }
    }
    else if (act === 'toggle') {
      var k = t.getAttribute('data-k');
      state[k] = !state[k]; save();
      t.setAttribute('aria-checked', String(!!state[k]));
      renderHeader();
    }
    else if (act === 'reset') {
      state.seen = {}; state.favs = []; state.favorites = []; save(); closeModal(); render(); toast('Ton sac est comme neuf');
    }
    else if (act === 'featured-edit') { showFeaturedEditor(); }
    else if (act === 'featured-save') { state.featuredLocal = readFeaturedEditor(); save(); closeModal(); render(); toast('À la une : aperçu enregistré sur cet appareil'); }
    else if (act === 'featured-reset') { state.featuredLocal = null; save(); closeModal(); render(); toast('Sélection publique rétablie'); }
    else if (act === 'featured-json') { var copyFeatured = JSON.parse(JSON.stringify(DATA)); copyFeatured.a_la_une = readFeaturedEditor(); var exportBox = $('featureExport'); exportBox.innerHTML = '<p class="note">Ce catalogue JSON contient tes choix. Pour les publier pour tous, remplace le bloc catalogue dans index.html ou demande-moi de les publier.</p><textarea class="json" rows="8" readonly></textarea>'; exportBox.querySelector('textarea').value = JSON.stringify(copyFeatured, null, 2); }
    else if (act === 'prof') { showProf(); }
    else if (act === 'prof-save') {
      state.urls = readProfInputs(); save(); render(); toast('Liens enregistrés sur cet appareil');
    }
    else if (act === 'prof-json') {
      var urls = readProfInputs();
      var copy = JSON.parse(JSON.stringify(DATA));
      copy.applis.forEach(function (a) { a.url = urls[a.id] || ''; });
      var out = $('jsonOut');
      out.innerHTML = '<p class="note">Copie tout ce texte et colle-le à la place du contenu du bloc <code>&lt;script id="catalogue"&gt;</code>.</p><textarea class="json" readonly></textarea>';
      var ta = out.querySelector('textarea');
      ta.value = JSON.stringify(copy, null, 2);
      ta.focus(); ta.select();
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && modalOpen()) {
      var ov = $('modal').querySelector('.overlay');
      if (ov && ov.getAttribute('data-locked') !== '1') { closeModal(); }
      return;
    }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.getAttribute && e.target.getAttribute('role') === 'button' && e.target.tagName.toLowerCase() === 'g') {
      e.preventDefault();
      openWorld(parseInt(e.target.getAttribute('data-n'), 10));
    }
  });

  render();
  if (!state.classe) { showWelcome(); }
})();
