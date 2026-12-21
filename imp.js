/*! imp.js — impression propre des artefacts CPS — Affaires juridiques de direction — v1 (19/10/2026)
 * Imprime la page entière : tous les onglets, chacun sur une nouvelle page, en A4, avec en-tête,
 * numérotation « Page n sur N », tableaux non coupés (en-têtes répétés quand un tableau dépasse une page),
 * titres solidaires du paragraphe qui suit, encadrés et cartes non coupés, fresques déroulées avec leurs légendes.
 * Configuration facultative, à déclarer avant le module :
 *   window.IMP_CONFIG = {titre, entete, contexte: 'cps'|'perso', onglets: 'sélecteur', exclure: 'sélecteur'}
 * Une partie à ne pas imprimer porte l'attribut data-imp-noprint. API : IMP.imprimer(), IMP.document().
 */
(function () {
  'use strict';
  if (window.IMP && window.IMP.version) return;
  var CFG = window.IMP_CONFIG || {};
  var D = document;
  function $(s, r) { try { return (r || D).querySelector(s); } catch (e) { return null; } }
  function $$(s, r) { try { return Array.prototype.slice.call((r || D).querySelectorAll(s)); } catch (e) { return []; } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]; }); }
  function txt(el) { return el ? (el.textContent || '').replace(/\s+/g, ' ').trim() : ''; }
  /* intitulé d'un bouton sans ses compteurs et pastilles numériques (« 01 », « 0/7 », « 52 ») */
  function libelle(b) {
    if (!b) return '';
    var c = b.cloneNode(true);
    Array.prototype.slice.call(c.querySelectorAll('*')).forEach(function (x) { if (x.parentNode && /^[\s\d\/·.,%()+-]*$/.test(x.textContent || '')) x.remove(); });
    return txt(c) || txt(b);
  }
  function memeIntitule(a, b) { a = (a || '').toLowerCase(); b = (b || '').toLowerCase(); return !!a && !!b && (a.indexOf(b) >= 0 || b.indexOf(a) >= 0); }
  function pause(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function cssStr(s) { return '"' + String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/[\r\n]+/g, ' ') + '"'; }

  var CPS = (CFG.contexte || 'cps') !== 'perso';
  var UI = '#imp-btn,#imp-toast,[data-imp-noprint],#cpsx-bar,#cpsx-panel,.cpsx-copy,.pv-bar,.pv-fmt,.pv-hist,.pv-alerte,.pv-props,.pv-ponglet,#pv-toast,#pv-presence';
  var SEL_ONGLETS = CFG.onglets || '[role="tabpanel"],section.pane,section.tab,section.vue,section.onglet,section.view,.tab-pane,.tabpanel,.tab-panel,section.panel,[data-panel],[data-tab-content],[data-vue-contenu]';
  var RETIRER = 'script,noscript,template,nav,[role="tablist"],button,dialog,video,audio,iframe,object,embed,.rail,.toolbar,.copybtn,.fctl,.thumbs,.toast,' + UI + (CFG.exclure ? ',' + CFG.exclure : '');

  function titreDoc() {
    if (CFG.titre) return CFG.titre;
    var h = $('h1');
    if (h) { var c = h.cloneNode(true); $$('small,.sub', c).forEach(function (x) { x.remove(); }); var t = txt(c); if (t) return t; }
    return D.title || 'Document';
  }
  function sousTitre() { var s = $('h1 small'); return s ? txt(s) : ''; }
  function entete() { return CFG.entete || (CPS ? 'Caisse de prévoyance sociale de la Polynésie française' : ''); }

  /* ---------- repérage des onglets ---------- */
  function sommets(all) { return all.filter(function (el) { return !all.some(function (o) { return o !== el && o.contains(el); }); }); }
  /* boutons qui désignent un panneau par un attribut (aria-controls, href="#…", data-*) */
  var PREF = ['', 'p-', 'tab-', 'panel-', 'pane-', 'vue-', 'v-', 'onglet-', 't-', 's-', 'sec-', 'section-'], SUFF = ['', '-panel', '-pane', '-tab', '-vue'];
  function cibleDe(b) {
    var attrs = Array.prototype.slice.call(b.attributes);
    for (var k = 0; k < attrs.length; k++) {
      var a = attrs[k];
      if (!(a.name === 'aria-controls' || a.name === 'href' || a.name.indexOf('data-') === 0)) continue;
      var v = (a.value || '').trim();
      if (a.name === 'href') { if (v.charAt(0) !== '#') continue; }
      v = v.replace(/^#/, '');
      if (!v || v.length > 80 || !/^[\w\-:.]+$/.test(v)) continue;
      for (var i = 0; i < PREF.length; i++) for (var j = 0; j < SUFF.length; j++) {
        var el = D.getElementById(PREF[i] + v + SUFF[j]);
        if (el && el !== b && !el.contains(b) && !b.contains(el) && !/^(BUTTON|A|INPUT|SELECT|TEXTAREA|LABEL|SPAN|IMG|SVG|SCRIPT|STYLE)$/i.test(el.tagName)) return el;
      }
    }
    return null;
  }
  function groupesRenvois(root) {
    var bs = $$('button,[role="tab"],nav a[href^="#"],[role="tablist"] a[href^="#"],.tabs a[href^="#"]', root).filter(function (b) { return !b.closest(UI); });
    var parents = [], groupes = [];
    bs.forEach(function (b) {
      var el = cibleDe(b); if (!el || el.closest(UI)) return;
      if (root && root !== D && !root.contains(el)) return;
      var k = parents.indexOf(el.parentNode);
      if (k < 0) { parents.push(el.parentNode); groupes.push({els: [], btns: []}); k = parents.length - 1; }
      if (groupes[k].els.indexOf(el) < 0) { groupes[k].els.push(el); groupes[k].btns.push(b); }
    });
    // un groupe d'onglets a au moins un panneau masqué ; des ancres vers des sections toutes visibles n'en sont pas
    function visible(e) { if (e.hidden) return false; var cs = getComputedStyle(e); return cs.display !== 'none' && cs.visibility !== 'hidden'; }
    return groupes.filter(function (g) { return g.els.length >= 2 && g.els.some(function (e) { return !visible(e); }); });
  }
  var RENVOIS = [];
  function ongletsParRenvois() {
    var gs = groupesRenvois(D); RENVOIS = gs;
    var tous = []; gs.forEach(function (g) { tous = tous.concat(g.els); });
    var top = sommets(tous);
    var g = gs.filter(function (g) { return g.els.every(function (e) { return top.indexOf(e) >= 0; }); })
      .sort(function (a, b) { return b.els.length - a.els.length; })[0];
    return g ? g.els : [];
  }
  /* boutons d'onglets sans renvoi : autant de sections sœurs que de boutons, une seule visible */
  function ongletsParFratrie() {
    var bs = boutonsVues(); if (bs.length < 2) return [];
    var cands = $$('main,.wrap,#app,.page,body').concat($$('main > *'));
    for (var i = 0; i < cands.length; i++) {
      var kids = Array.prototype.slice.call(cands[i].children).filter(function (e) { return /^(SECTION|ARTICLE|DIV)$/.test(e.tagName) && !e.closest(UI) && !e.contains(bs[0]); });
      var cls = {};
      kids.forEach(function (e) { (e.className && typeof e.className === 'string' ? e.className.split(/\s+/) : []).forEach(function (c) { if (c) cls[c] = (cls[c] || 0) + 1; }); });
      for (var c in cls) {
        if (cls[c] !== bs.length) continue;
        var g = kids.filter(function (e) { return e.classList.contains(c); });
        var vis = g.filter(function (e) { return !e.hidden && getComputedStyle(e).display !== 'none'; });
        if (vis.length === 1) return g;
      }
    }
    return [];
  }
  var MODE_ONGLETS = '';
  function onglets() {
    var top = sommets($$(SEL_ONGLETS).filter(function (el) { return !el.closest(UI); }));
    if (CFG.onglets) { MODE_ONGLETS = 'sel'; return top.length >= 2 ? top : []; }
    var ren = ongletsParRenvois();
    // les panneaux désignés par les boutons l'emportent s'ils englobent ceux trouvés par sélecteur
    if (ren.length >= 2 && (top.length < 2 || top.every(function (t) { return ren.some(function (r) { return r !== t && r.contains(t); }); }))) { MODE_ONGLETS = 'renvois'; return ren; }
    if (top.length >= 2) { MODE_ONGLETS = 'sel'; return top; }
    var fr = ongletsParFratrie();
    if (fr.length >= 2) { MODE_ONGLETS = 'fratrie'; return fr; }
    MODE_ONGLETS = ''; return [];
  }
  var ATTRS = ['data-tab', 'data-vue', 'data-view', 'data-onglet', 'data-section', 'data-target', 'data-panel-id', 'data-t', 'data-pane', 'data-panel', 'data-sub', 'data-scene'];
  function boutonsOnglets() {
    var l = $$('[role="tab"]');
    if (!l.length) { var n = $('[role="tablist"]') || $('nav.tabs') || $('nav'); if (n) l = $$('button,a', n); }
    return l.filter(function (b) { return !b.closest(UI); });
  }
  function boutonOnglet(sec, i, secs) {
    var id = sec.id, b = null;
    if (id) {
      b = $('[aria-controls="' + id + '"]') || $('[href="#' + id + '"]') || $('[data-target="#' + id + '"]');
      if (!b) $$('[' + ATTRS.join('],[') + ']').some(function (x) {
        if (x.closest(UI) || sec.contains(x)) return false;
        return ATTRS.some(function (a) {
          var v = x.getAttribute(a); if (!v) return false; v = v.replace(/^#/, '');
          if (id === v || id === 'p-' + v || id === 'tab-' + v || id === 'panel-' + v || id === 'vue-' + v || id === 'v-' + v || id === 'onglet-' + v || id === v + '-panel') { b = x; return true; }
          return false;
        });
      });
    }
    if (!b) RENVOIS.some(function (g) { var k = g.els.indexOf(sec); if (k >= 0) { b = g.btns[k]; return true; } return false; });
    if (!b && secs) { var l = boutonsOnglets(); if (l.length === secs.length) b = l[i]; else { l = boutonsVues(); if (l.length === secs.length) b = l[i]; } }
    return b;
  }
  function libelleOnglet(sec, i, secs) {
    var b = boutonOnglet(sec, i, secs), lab = libelle(b);
    var h = $('h1,h2,h3', sec);
    return {onglet: lab, titre: h ? txt(h) : (sec.dataset.titre || lab || 'Partie ' + (i + 1))};
  }
  function boutonsVues() {
    var l = $$('button[role="tab"]');
    if (l.length < 2) { var n = $('[role="tablist"]') || $('nav.tabs') || $('#tabs') || $('.tabs'); l = n ? $$('button', n) : []; }
    var EXCL = /(supprim|effac|réinitialis|reinitialis|déconnex|thème|theme|imprim|télécharg|telecharg|export|copier|plein écran|enregistr|ajouter|nouveau|nouvelle)/i;
    l = l.filter(function (b) { return !b.closest(UI) && txt(b) && !EXCL.test(txt(b)); });
    if (l.length < 2) {
      var nv = $$('nav').filter(function (n) { return !n.closest(UI) && !(principal() && principal().contains(n)); })[0];
      l = nv ? $$('button', nv).filter(function (b) { return !b.closest(UI) && txt(b) && !EXCL.test(txt(b)); }) : [];
    }
    return l.length >= 2 ? l : [];
  }
  function ongletActif(secs) {
    var l = boutonsOnglets();
    return l.filter(function (b) { return b.getAttribute('aria-selected') === 'true' || b.classList.contains('active') || b.classList.contains('on') || b.getAttribute('aria-current') === 'page'; })[0] || null;
  }

  /* ---------- préparation de l'état vivant (graphiques, fresques) ---------- */
  function montrer(sec) {
    var st = {hidden: sec.hidden, style: sec.getAttribute('style')};
    if (sec.offsetParent !== null && !sec.hidden) return null;
    sec.hidden = false;
    sec.style.cssText += ';display:block!important;position:absolute!important;left:-20000px!important;top:0!important;width:1040px!important;visibility:visible!important';
    return st;
  }
  function restaurer(sec, st) {
    if (!st) return;
    sec.hidden = st.hidden;
    if (st.style == null) sec.removeAttribute('style'); else sec.setAttribute('style', st.style);
  }
  function boutonTexte(root, re) { return $$('button', root).filter(function (b) { return re.test(txt(b)); })[0] || null; }
  function derouler(root) {
    var stage = $('#stage,.stage,[data-fresque]', root);
    if (!stage || !$('.node', stage)) return Promise.resolve(null);
    var next = $('#next', root) || boutonTexte(root, /^(Dérouler|Suivant|Étape suivante|Avancer)/i) || $('#next') || boutonTexte(D, /^(Dérouler|Suivant)/i);
    var reset = $('#reset', root) || boutonTexte(root, /Recommencer/i) || $('#reset');
    var cap = $('#caption,.fcap,.caption,#cap', root) || $('#caption,.fcap');
    var etapes = [], vus = {};
    function noter() {
      if (!cap) return;
      var t = (cap.innerText || cap.textContent || '').replace(/\s*\n\s*/g, '\n').trim();
      if (t && !vus[t]) { vus[t] = 1; etapes.push(t); }
    }
    var p = Promise.resolve();
    if (reset) p = p.then(function () { try { reset.click(); } catch (e) {} return pause(40); });
    p = p.then(function () { noter(); });
    for (var i = 0; i < 40; i++) {
      p = p.then(function () {
        var nodes = $$('.node', stage);
        if (!next || nodes.every(function (n) { return n.classList.contains('on'); })) return;
        try { next.click(); } catch (e) {}
        return pause(30).then(noter);
      });
    }
    return p.then(function () { return pause(750); }).then(function () {
      return {stage: stage, etapes: etapes, w: stage.clientWidth, h: stage.clientHeight, restaurer: function () { if (reset) { try { reset.click(); } catch (e) {} } }};
    });
  }

  /* ---------- clonage et nettoyage ---------- */
  function cloner(live, extra) {
    var c = live.cloneNode(true);
    // valeurs saisies
    var li = $$('input,select,textarea', live), ci = $$('input,select,textarea', c);
    ci.forEach(function (el, k) {
      var src = li[k], v = '', span = D.createElement('span');
      if (!src) { el.remove(); return; }
      var type = (src.type || '').toLowerCase();
      if (type === 'hidden' || type === 'file' || type === 'button' || type === 'submit' || type === 'search') { el.remove(); return; }
      if (type === 'checkbox' || type === 'radio') { span.textContent = src.checked ? (type === 'radio' ? '◉ ' : '☑ ') : (type === 'radio' ? '○ ' : '☐ '); span.className = 'imp-coche'; el.replaceWith(span); return; }
      if (src.tagName === 'SELECT') v = src.selectedIndex >= 0 ? txt(src.options[src.selectedIndex]) : '';
      else v = src.value;
      span.textContent = v || (src.placeholder ? '' : '');
      span.className = src.tagName === 'TEXTAREA' ? 'imp-val imp-multi' : 'imp-val';
      el.replaceWith(span);
    });
    // graphiques sur canevas
    var lc = $$('canvas', live), cc = $$('canvas', c);
    cc.forEach(function (el, k) {
      var src = lc[k];
      try { if (src && src.width > 0 && src.height > 0) { var img = D.createElement('img'); img.src = src.toDataURL('image/png'); img.className = 'imp-canvas'; img.style.width = (src.clientWidth || src.width) + 'px'; el.replaceWith(img); return; } } catch (e) {}
      el.remove();
    });
    // éléments fixes ou collants
    var le = $$('*', live), ce = $$('*', c);
    if (le.length === ce.length && le.length < 20000) {
      le.forEach(function (el, k) {
        var cs = getComputedStyle(el), pos = cs.position;
        if (pos === 'fixed' || pos === 'sticky') ce[k].style.setProperty('position', 'static', 'important');
        // contenus révélés pas à pas (opacité nulle tant que l'étape n'est pas atteinte)
        if (pos !== 'absolute' && pos !== 'fixed' && (parseFloat(cs.opacity) < 0.3 || cs.visibility === 'hidden') && !el.closest(UI) && (txt(el) || el.querySelector('img,svg,canvas'))) {
          ce[k].style.setProperty('opacity', '1', 'important'); ce[k].style.setProperty('visibility', 'visible', 'important'); ce[k].style.setProperty('transform', 'none', 'important');
        }
      });
    }
    // sous-onglets : chaque panneau imbriqué est imprimé, précédé de son intitulé s'il n'a pas de titre
    groupesRenvois(live).forEach(function (g) {
      if (g.els.indexOf(live) >= 0) return;
      g.els.forEach(function (el, k) {
        if (!el.id) return;
        var cl = null; try { cl = c.querySelector('#' + (window.CSS && CSS.escape ? CSS.escape(el.id) : el.id)); } catch (e) {}
        if (!cl) return;
        var lab = libelle(g.btns[k]), h = cl.querySelector('h1,h2,h3,h4,h5');
        cl.hidden = false; cl.removeAttribute('aria-hidden'); cl.style.setProperty('display', 'block', 'important');
        cl.classList.add('imp-sousonglet');
        if (lab && (!h || !memeIntitule(txt(h), lab))) {
          var o = D.createElement(h ? 'div' : 'h3'); o.className = h ? 'imp-onglet' : 'imp-soustitre'; o.textContent = lab; cl.insertBefore(o, cl.firstChild);
        }
      });
    });
    // fresque déroulée
    if (extra && extra.fresque) {
      var st = $('#stage,.stage,[data-fresque]', c);
      if (st) {
        st.classList.add('imp-stage');
        $$('.node', st).forEach(function (n) { n.classList.add('on'); n.classList.remove('active'); });
        st.style.setProperty('width', extra.fresque.w + 'px', 'important');
        st.style.setProperty('height', extra.fresque.h + 'px', 'important');
        st.setAttribute('data-imp-w', extra.fresque.w);
        if (extra.fresque.etapes.length) {
          var ol = D.createElement('ol'); ol.className = 'imp-etapes';
          extra.fresque.etapes.forEach(function (t) {
            var lignes = t.split('\n').filter(Boolean), li2 = D.createElement('li');
            var deb = /^étape\s+\d+/i.test(lignes[0] || '') ? 1 : 0;
            var b = D.createElement('b'); b.textContent = lignes[deb] || ''; li2.appendChild(b);
            if (lignes.length > deb + 1) { var s = D.createElement('span'); s.textContent = ' — ' + lignes.slice(deb + 1).join(' '); li2.appendChild(s); }
            ol.appendChild(li2);
          });
          var h = D.createElement('h3'); h.textContent = 'Les étapes de la fresque';
          st.parentNode.insertBefore(ol, st.nextSibling); st.parentNode.insertBefore(h, ol);
        }
        $$('#caption,.fcap,.caption,#cap', c).forEach(function (x) { x.remove(); });
      }
    }
    // diaporama : toutes les diapositives
    $$('.viewer', c).forEach(function (v) {
      var imgs = $$('.thumbs img', live.ownerDocument === D ? live : D);
      if (!imgs.length) return;
      var box = D.createElement('div'); box.className = 'imp-slides';
      imgs.forEach(function (im) { var f = D.createElement('figure'); var i2 = D.createElement('img'); i2.src = im.src; f.appendChild(i2); box.appendChild(f); });
      v.replaceWith(box);
    });
    $$(RETIRER, c).forEach(function (x) { if (x.closest && x.closest('.imp-stage') && x.tagName !== 'SCRIPT' && x.tagName !== 'BUTTON') return; x.remove(); });
    $$('details', c).forEach(function (d) { d.setAttribute('open', ''); });
    $$('[role="tabpanel"][hidden],.tab-pane[hidden]', c).forEach(function (x) { x.hidden = false; });
    $$('a[href]', c).forEach(function (a) { try { a.setAttribute('href', new URL(a.getAttribute('href'), location.href).href); } catch (e) {} });
    $$('img[src]', c).forEach(function (im) { try { im.setAttribute('src', new URL(im.getAttribute('src'), location.href).href); } catch (e) {} im.removeAttribute('loading'); });
    $$('*', c).forEach(function (el) { Array.prototype.slice.call(el.attributes).forEach(function (a) { if (/^on/i.test(a.name)) el.removeAttribute(a.name); }); });
    return c;
  }

  /* ---------- feuille de style d'impression ---------- */
  function cssImpression(titre) {
    var ent = entete(), pied = '"Page " counter(page) " sur " counter(pages)';
    var marge = '@bottom-center{content:' + pied + ';font:8.5pt Calibri,Carlito,Arial,sans-serif;color:#6E747A}' +
      (ent ? '@top-left{content:' + cssStr(ent) + ';font:8pt Calibri,Carlito,Arial,sans-serif;color:#6E747A}' : '') +
      '@top-right{content:' + cssStr(titre.length > 70 ? titre.slice(0, 68) + '…' : titre) + ';font:8pt Calibri,Carlito,Arial,sans-serif;color:#6E747A}';
    return '@page{size:A4;margin:18mm 16mm 20mm;' + marge + '}' +
      '@page paysage{size:A4 landscape;margin:14mm 14mm 16mm;' + marge + '}' +
      '@page :first{@top-left{content:none}@top-right{content:none}}' +
      ':root{color-scheme:light}html,body{background:#fff!important;color:#16202A!important;margin:0!important;padding:0!important;height:auto!important;min-height:0!important;max-height:none!important;overflow:visible!important;position:static!important;transform:none!important;zoom:1!important}body{display:block!important}' +
      'body{font-size:10.5pt;line-height:1.45}' +
      '*,*::before,*::after{-webkit-print-color-adjust:exact;print-color-adjust:exact;animation:none!important;transition:none!important}' +
      '@media screen{body{background:#E9EEF1!important}.imp-root{width:178mm;margin:0 auto;background:#fff;padding:14mm 0 20mm;box-shadow:0 2px 14px rgba(0,0,0,.12)}.imp-sec{padding-top:10mm;margin-top:10mm;border-top:1px dashed #C9D3DA}.imp-sec.paysage{width:269mm;margin-left:calc((178mm - 269mm)/2)}}' +
      '@media print{.imp-top{display:none!important}}' +
      '.imp-top{position:sticky;top:0;z-index:9;font:13px/1.4 Calibri,Carlito,Arial,sans-serif;background:#16202A;color:#fff;padding:10px 16px;display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap}' +
      '.imp-top button{font:inherit;font-weight:700;border:0;border-radius:999px;padding:7px 16px;background:#00C1DE;color:#06232A;cursor:pointer}' +
      '.imp-root{max-width:none!important}' +
      '.imp-root *{max-height:none!important}' +
      '.imp-root [hidden]{display:none!important}' +
      '.imp-cover{margin:0 0 8mm}.imp-ent{font:600 8.5pt Calibri,Carlito,Arial,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#0A8CA3}' +
      '.imp-tri{display:flex;height:4px;width:60mm;margin:6px 0 10px}.imp-tri i{flex:1}.imp-tri i:nth-child(1){background:#00C1DE}.imp-tri i:nth-child(2){background:#F39200}.imp-tri i:nth-child(3){background:#48B276}' +
      '.imp-cover{display:block!important;position:static!important;text-align:left}.imp-cover .imp-h1{display:block;font:700 20pt/1.2 Calibri,Carlito,Arial,sans-serif;color:#1F3864;margin:0 0 4px}.imp-cover .imp-st{display:block;font:12pt/1.35 Calibri,Carlito,Arial,sans-serif;color:#5B6B7B;margin:0 0 4px}.imp-cover .imp-st2{display:block;font:10pt Calibri,Carlito,Arial,sans-serif;color:#6E747A;margin:0 0 6px}' +
      '.imp-fr{font-family:Calibri,Carlito,Arial,sans-serif;color:#16202A}.imp-fr h2{font:700 16pt/1.2 Calibri,Carlito,Arial,sans-serif;color:#1F3864;margin:0 0 4mm}.imp-fr h3{font:700 12pt Calibri,Carlito,Arial,sans-serif;color:#1F3864;margin:5mm 0 2mm}' +
      '.imp-fr-rang{display:grid;grid-template-columns:repeat(auto-fit,minmax(52mm,1fr));gap:4mm;margin:0 0 5mm}.imp-fr-jalons{grid-template-columns:repeat(auto-fit,minmax(38mm,1fr))}' +
      '.imp-fr-n{border:1px solid #D7E0E6;border-left:4px solid #6E747A;border-radius:4px;padding:3mm 3.5mm;background:#fff;break-inside:avoid}.imp-fr-n p{margin:1mm 0 0;font-size:10pt;line-height:1.4}.imp-fr-n ul{margin:1mm 0 0;padding-left:4.5mm;font-size:10pt}' +
      '.imp-fr-n.c-bleu{border-left-color:#00C1DE}.imp-fr-n.c-orange{border-left-color:#F39200}.imp-fr-n.c-vert{border-left-color:#48B276}.imp-fr-n.c-rouge{border-left-color:#C73E3E}' +
      '.imp-fr-k,.imp-fr-d{font:700 8.5pt Calibri,Carlito,Arial,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#0A8CA3}.imp-fr-v{font:700 18pt/1.1 Calibri,Carlito,Arial,sans-serif;color:#1F3864;margin:1mm 0}.imp-fr-t{font:700 11pt/1.3 Calibri,Carlito,Arial,sans-serif;color:#16202A}' +
      '.imp-fr-p{display:inline-block;font:700 8pt Calibri,Carlito,Arial,sans-serif;color:#2E8A57;background:#E4F3EA;border-radius:3px;padding:0 4px;vertical-align:1px}.imp-fr-final{font-size:11pt;line-height:1.5}.imp-fr-final li{margin:0 0 2mm}' +
      '.imp-meta{font:9pt Calibri,Carlito,Arial,sans-serif;color:#6E747A;margin:0 0 6mm}' +
      '.imp-som{font:10.5pt/1.5 Calibri,Carlito,Arial,sans-serif;margin:0;padding-left:6mm}.imp-som li{break-inside:avoid}.imp-som-t{font:700 11pt Calibri,Carlito,Arial,sans-serif;color:#1F3864;margin:4mm 0 2mm}' +
      '.imp-cover.imp-seule{break-after:page}' +
      '.imp-sec{display:block!important;position:static!important;visibility:visible!important;opacity:1!important;transform:none!important;padding:0!important;max-width:none!important;width:auto!important;left:auto!important}' +
      '.imp-sec + .imp-sec{break-before:page}' +
      '.imp-sec.paysage{page:paysage}' +
      '.imp-sousonglet{margin-top:6mm!important}.imp-sousonglet + .imp-sousonglet{border-top:1px solid #D7E0E6;padding-top:4mm!important}.imp-root .reveal,.imp-root .fade-in,.imp-root [data-aos]{opacity:1!important;transform:none!important;visibility:visible!important}' +
      '.imp-onglet{font:600 8pt Calibri,Carlito,Arial,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#0A8CA3;margin:0 0 2mm}' +
      '.imp-root h1,.imp-root h2,.imp-root h3,.imp-root h4,.imp-root h5,.imp-root h6{break-after:avoid;page-break-after:avoid;break-inside:avoid}' +
      '.imp-keep{break-inside:avoid;page-break-inside:avoid}' +
      '.imp-root p,.imp-root li,.imp-root dd{orphans:3;widows:3}' +
      '.imp-root table{width:100%!important;min-width:0!important;max-width:100%!important;font-size:9pt;break-inside:avoid;page-break-inside:avoid}' +
      '.imp-root table.imp-long{break-inside:auto;page-break-inside:auto}' +
      '.imp-root table.imp-serre{font-size:7.8pt!important;table-layout:auto}.imp-root table.imp-serre th,.imp-root table.imp-serre td{white-space:normal!important;padding:2pt 3pt!important}' +
      '.imp-root thead{display:table-header-group}.imp-root tfoot{display:table-footer-group}' +
      '.imp-root tr,.imp-root th,.imp-root td{break-inside:avoid;page-break-inside:avoid}' +
      '.imp-root .tablewrap,.imp-root .table-wrap,.imp-root .tbl,.imp-root [class*="scroll"]{overflow:visible!important;max-height:none!important}' +
      '.imp-root img,.imp-root svg,.imp-root figure,.imp-root blockquote,.imp-root pre,.imp-root li,.imp-root .card,.imp-root .callout,.imp-root .step,.imp-root .phase,.imp-root .decision,.imp-root .lvl,.imp-root .msg,.imp-root .fiche,.imp-root .kpi > *,.imp-root .grid > *,.imp-root .imp-avoid{break-inside:avoid;page-break-inside:avoid}' +
      '.imp-root .imp-grand{break-inside:auto!important;page-break-inside:auto!important}' +
      '.imp-root img{max-width:100%!important;height:auto!important}' +
      '.imp-val{display:inline-block;min-width:2em;padding:0 3px;border-bottom:1px dotted #9AA7B1;font-weight:600}.imp-multi{display:block;white-space:pre-wrap;border:1px solid #D7E0E6;padding:4px 6px;min-height:1.4em}' +
      '.imp-stage{position:relative!important;break-inside:avoid;margin:0 auto 6mm!important;border-radius:6px}' +
      '.imp-stage .node{opacity:1!important}' +
      '.imp-etapes{font-size:10pt;margin:0 0 4mm;padding-left:6mm}.imp-etapes li{margin:0 0 2mm}' +
      '.imp-slides{display:grid;grid-template-columns:1fr 1fr;gap:5mm}.imp-slides figure{margin:0;break-inside:avoid}.imp-slides img{width:100%;border:1px solid #D7E0E6}' +
      '.imp-fin{font:8.5pt Calibri,Carlito,Arial,sans-serif;color:#6E747A;border-top:1px solid #D7E0E6;margin-top:8mm;padding-top:2mm;break-inside:avoid}';
  }

  /* ---------- script exécuté dans le document imprimable (aussi utilisé par pv.js) ---------- */
  function scriptMiseEnPage(auto) {
    return '(function(){' +
      'var mm=96/25.4,PH=259*mm;' +
      'var R=document.querySelector(".imp-root")||document.body;' +
      'function $$(s,r){return Array.prototype.slice.call((r||R).querySelectorAll(s));}' +
      'function H(el){return el.getBoundingClientRect().height;}' +
      'function estTitre(el){if(!el||!el.tagName)return false;if(/^H[1-6]$/.test(el.tagName))return true;if(el.classList.contains("imp-onglet"))return true;' +
      'if(el.tagName==="P"&&el.children.length===1&&/^(B|STRONG)$/.test(el.children[0].tagName)&&el.textContent.trim()===el.children[0].textContent.trim()&&el.textContent.trim().length<120)return true;return false;}' +
      'function mettreEnPage(){' +
      'var w0=R.style.width;if(R===document.body||!R.classList.contains("imp-root"))R.style.width="178mm";' +
      '$$(".imp-sec").forEach(function(s){if(s.querySelector(".imp-stage"))s.classList.add("paysage");$$("table",s).forEach(function(t){if(t.scrollWidth>s.clientWidth+12){t.classList.add("imp-serre");if(t.scrollWidth>s.clientWidth+12)s.classList.add("paysage");}});});' +
      '$$(".imp-stage").forEach(function(st){var w=+st.getAttribute("data-imp-w")||st.scrollWidth,lim=(st.closest(".paysage")?250:166)*mm;if(w>lim)st.style.zoom=(lim/w).toFixed(3);});' +
      '$$("table").forEach(function(t){if(H(t)>PH*0.92)t.classList.add("imp-long");});' +
      '$$(".card,.callout,.step,.phase,.decision,.lvl,.msg,.fiche,.grid>*,.kpi>*,figure,blockquote,pre,li").forEach(function(b){if(H(b)>PH*0.85)b.classList.add("imp-grand");});' +
      '$$("div,aside,article,section").forEach(function(b){if(b.classList.contains("imp-sec")||b.classList.contains("pp")||b.closest(".imp-stage")||b.classList.contains("imp-keep"))return;var cs=getComputedStyle(b);if(cs.display.indexOf("inline")===0||cs.display==="none")return;' +
      'var bg=cs.backgroundColor,encadre=(cs.borderTopStyle!=="none"&&parseFloat(cs.borderTopWidth)>0)||(cs.borderLeftStyle!=="none"&&parseFloat(cs.borderLeftWidth)>1)||(bg&&bg!=="rgba(0, 0, 0, 0)"&&bg!=="transparent"&&bg!=="rgb(255, 255, 255)");' +
      'var h=H(b);if(encadre&&h<PH*0.6&&h>8)b.classList.add("imp-avoid");});' +
      '$$("h1,h2,h3,h4,h5,h6,p,.imp-onglet").forEach(function(h){' +
      'if(!h.parentNode||h.closest(".imp-keep")||h.closest(".imp-stage")||h.closest(".imp-cover")||!estTitre(h))return;' +
      'var prev=h.previousElementSibling;if(prev&&estTitre(prev)&&!prev.closest(".imp-keep"))return;' +
      'var grp=[h],n=h.nextElementSibling;while(n&&estTitre(n)&&grp.length<4){grp.push(n);n=n.nextElementSibling;}' +
      'if(!n)return;var tot=grp.reduce(function(a,e){return a+H(e);},0)+H(n);' +
      'if(tot<PH*0.8)grp.push(n);else if(grp.length<2)return;' +
      'var w=document.createElement("div");w.className="imp-keep";grp[0].parentNode.insertBefore(w,grp[0]);grp.forEach(function(e){w.appendChild(e);});});' +
      'R.style.width=w0;}' +
      'function fini(){document.documentElement.classList.add("imp-pret");' + (auto ? 'setTimeout(function(){try{window.print();}catch(e){}},350);' : '') + '}' +
      'function go(){try{mettreEnPage();}catch(e){}fini();}' +
      'var imgs=Array.prototype.slice.call(document.images).filter(function(i){return !i.complete;});' +
      'var att=Promise.all(imgs.map(function(i){return new Promise(function(r){i.onload=i.onerror=r;setTimeout(r,4000);});}));' +
      'var f=document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve();' +
      'Promise.all([att,f]).then(function(){requestAnimationFrame(function(){requestAnimationFrame(go);});});' +
      '})();';
  }
  var CSS_REGLES = '.imp-keep{break-inside:avoid;page-break-inside:avoid}table{break-inside:avoid;page-break-inside:avoid}table.imp-long{break-inside:auto;page-break-inside:auto}thead{display:table-header-group}tfoot{display:table-footer-group}tr,th,td{break-inside:avoid;page-break-inside:avoid}h1,h2,h3,h4,h5,h6{break-after:avoid;page-break-after:avoid;break-inside:avoid}p,li,dd{orphans:3;widows:3}img,svg,figure,blockquote,pre,li,.card,.callout,.step,.phase,.decision,.lvl,.msg,.fiche,.imp-avoid{break-inside:avoid;page-break-inside:avoid}.imp-grand{break-inside:auto!important;page-break-inside:auto!important}';

  /* ---------- images incorporées (le fichier imprimable s\'ouvre hors ligne) ---------- */
  function incorporer(html) {
    var urls = [], re = /<img\b[^>]*\bsrc="(https?:[^"]+)"/g, m;
    while ((m = re.exec(html))) if (urls.indexOf(m[1]) < 0 && m[1].indexOf(location.origin) === 0) urls.push(m[1]);
    var total = 0, map = {};
    return Promise.all(urls.slice(0, 80).map(function (u) {
      return fetch(u).then(function (r) { return r.ok ? r.blob() : null; }).then(function (b) {
        if (!b || total + b.size > 30e6) return;
        total += b.size;
        return new Promise(function (res) { var fr = new FileReader(); fr.onload = function () { map[u] = fr.result; res(); }; fr.onerror = function () { res(); }; fr.readAsDataURL(b); });
      }).catch(function () {});
    })).then(function () {
      return html.replace(/(<img\b[^>]*\bsrc=")(https?:[^"]+)(")/g, function (a, p1, u, p3) { return map[u] ? p1 + map[u] + p3 : a; });
    });
  }

  /* ---------- fresques autonomes décrites par une constante F (scènes, rangs, nœuds) ---------- */
  function donneesFresque() {
    try { if (typeof F !== 'undefined' && F && Array.isArray(F.scenes) && F.scenes.length) return F; } catch (e) {}
    return null;
  }
  function md(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'); }
  function fresqueHTML(fr) {
    var n = fr.scenes.length, out = '';
    function noeud(x) {
      var c = String(x.couleur || 'gris').toLowerCase();
      return '<div class="imp-fr-n c-' + esc(c) + '">' +
        (x.num ? '<div class="imp-fr-k">Hypothèse ' + esc(x.num) + '</div>' : '') +
        (x.date ? '<div class="imp-fr-d">' + esc(x.date) + '</div>' : '') +
        (x.valeur ? '<div class="imp-fr-v">' + esc(x.valeur) + '</div>' : '') +
        (x.titre ? '<div class="imp-fr-t">' + md(x.titre) + (x.propose ? ' <span class="imp-fr-p">Proposé</span>' : '') + '</div>' : '') +
        (x.texte ? '<p>' + md(x.texte) + '</p>' : '') +
        (Array.isArray(x.items) && x.items.length ? '<ul>' + x.items.map(function (it) { return '<li>' + md(typeof it === 'string' ? it : (it.texte || it.titre || '')) + '</li>'; }).join('') + '</ul>' : '') +
        '</div>';
    }
    fr.scenes.forEach(function (sc, i) {
      out += '<section class="imp-sec imp-fr"><div class="imp-onglet">Scène ' + (i + 1) + ' sur ' + n + '</div><h2>' + md(sc.nom || ('Scène ' + (i + 1))) + '</h2>';
      (sc.rangs || []).forEach(function (r) {
        if (r.titre) out += '<h3>' + md(r.titre) + '</h3>';
        if (r.texte) out += '<p>' + md(r.texte) + '</p>';
        out += '<div class="imp-fr-rang' + (r.type === 'jalons' ? ' imp-fr-jalons' : '') + '">' + (r.noeuds || []).map(noeud).join('') + '</div>';
      });
      out += '</section>';
    });
    var f = fr.final;
    if (f && (f.titre || f.points || f.texte)) {
      out += '<section class="imp-sec imp-fr"><div class="imp-onglet">Conclusion</div><h2>' + md(f.titre || 'Conclusion') + '</h2>' +
        (f.texte ? '<p>' + md(f.texte) + '</p>' : '') +
        (Array.isArray(f.points) ? '<ul class="imp-fr-final">' + f.points.map(function (pt) { return '<li>' + md(typeof pt === 'string' ? pt : (pt.texte || '')) + '</li>'; }).join('') + '</ul>' : '') + '</section>';
    }
    return out;
  }

  /* ---------- construction du document imprimable ---------- */
  function documentImprimable(opts) {
    opts = opts || {};
    var fr = donneesFresque();
    var secs = fr ? [] : onglets(), titre = (fr && fr.titre) || titreDoc(), st = fr ? (fr.sous_titre || '') : sousTitre();
    var vues = (!fr && !secs.length && $('main')) ? boutonsVues().filter(function (b) { return !cibleDe(b); }) : [];
    if (vues.length < 2) vues = [];
    if (vues.length) return documentVues(vues, titre, st, opts);
    var cibles = fr ? [] : (secs.length ? secs : [principal()]);
    cibles = cibles.filter(function (s) { return !s.hasAttribute('data-imp-noprint'); });
    var corps = fr ? fresqueHTML(fr) : '';
    var items = fr ? fr.scenes.map(function (sc) { return sc.nom; }).concat(fr.final && fr.final.titre ? [fr.final.titre] : []) : [];
    var actif = secs.length ? ongletActif(secs) : null, clique = false;
    var p = Promise.resolve();
    cibles.forEach(function (s, i) {
      p = p.then(function () {
        var b = secs.length ? boutonOnglet(s, secs.indexOf(s), secs) : null;
        // onglets dont le contenu n'est construit qu'à l'ouverture : on les ouvre
        var vide = txt(s).length < 60 || (s.hidden && !$('table,p,li', s));
        if (b && (vide || $('canvas', s))) { try { b.click(); clique = true; } catch (e) {} }
        return pause(b && clique ? 160 : 0).then(function () {
          var avecGraph = $('canvas', s), avecFresque = $('#stage .node,.stage .node,[data-fresque] .node', s);
          var etat = (avecGraph || avecFresque) ? montrer(s) : null;
          if (etat) { try { window.dispatchEvent(new Event('resize')); } catch (e) {} }
          return pause(etat ? 450 : (avecGraph || avecFresque ? 60 : 0))
            .then(function () { return avecFresque ? derouler(s) : null; })
            .then(function (f) {
              var lib = secs.length ? libelleOnglet(s, i, secs) : {onglet: '', titre: titre};
              var c = cloner(s, {fresque: f});
              if (etat) { if (etat.style == null) c.removeAttribute('style'); else c.setAttribute('style', etat.style); }
              c.removeAttribute('hidden'); c.removeAttribute('id');
              c.classList.add('imp-sec');
              if (secs.length) {
                items.push(lib.titre || lib.onglet);
                if (lib.onglet && lib.titre && lib.onglet.toLowerCase() !== lib.titre.toLowerCase()) {
                  var o = D.createElement('div'); o.className = 'imp-onglet'; o.textContent = lib.onglet; c.insertBefore(o, c.firstChild);
                } else if (!$('h1,h2,h3', c)) {
                  var hh = D.createElement('h2'); hh.textContent = lib.onglet || lib.titre; c.insertBefore(hh, c.firstChild);
                }
              } else {
                $$('h1', c).slice(0, 1).forEach(function (x) { if (txt(x).indexOf(titre) === 0) x.remove(); });
              }
              corps += c.outerHTML;
              if (f) f.restaurer();
              restaurer(s, etat);
              if (etat) { try { window.dispatchEvent(new Event('resize')); } catch (e) {} }
            });
        });
      });
    });
    return p.then(function () {
      if (clique && actif) { try { actif.click(); } catch (e) {} }

      return finaliser(corps, items, titre, st, fr, opts);
    });
  }
  function finaliser(corps, items, titre, st, fr, opts) {
      var now = new Date(), date = now.toLocaleDateString('fr-FR', {day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Pacific/Tahiti'}) + ' à ' + now.toLocaleTimeString('fr-FR', {hour: '2-digit', minute: '2-digit', timeZone: 'Pacific/Tahiti'}).replace(':', ' h ');
    var cover = '<div class="imp-cover' + (items.length >= 3 ? ' imp-seule' : '') + '">' +
      (entete() ? '<div class="imp-ent">' + esc(entete()) + '</div>' : '') + (CPS ? '<div class="imp-tri"><i></i><i></i><i></i></div>' : '') +
      '<div class="imp-h1">' + esc(titre) + '</div>' + (st ? '<div class="imp-st">' + esc(st) + '</div>' : '') +
      (fr && (fr.dossier || fr.date) ? '<div class="imp-st2">' + esc([fr.dossier, fr.date].filter(Boolean).join(' · ')) + '</div>' : '') +
      '<div class="imp-meta">Imprimé le ' + esc(date) + ' (heure de Tahiti)' + (CPS ? ' · ' + esc(CFG.service || 'Affaires juridiques de direction') : '') + '</div>' +
      (items.length >= 3 ? '<div class="imp-som-t">Sommaire</div><ol class="imp-som">' + items.map(function (t) { return '<li>' + md(t) + '</li>'; }).join('') + '</ol>' : '') +
      '</div>';
    var styles = $$('style').filter(function (s) { return !s.hasAttribute('data-imp-noprint') && !s.hasAttribute('data-pv-noprint') && s.id !== 'cpsx-style'; })
      .map(function (s) { return s.textContent; }).join('\n')
      .replace(/prefers-color-scheme\s*:\s*dark/g, 'prefers-color-scheme: imp-jamais');
    var liens = $$('link[rel="stylesheet"][href]').map(function (l) { return '<link rel="stylesheet" href="' + esc(l.href) + '">'; }).join('');
    var auto = opts.auto !== false;
    var html = '<!doctype html><html lang="fr" data-theme="light"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
      '<title>' + esc(titre) + ' — impression</title>' + liens + '<style>' + styles + '</style><style>' + cssImpression(titre) + '</style></head><body>' +
      '<div class="imp-top"><span>Version imprimable du document complet' + (auto ? ' : la fenêtre d’impression s’ouvre d’elle-même. Choisir « Enregistrer au format PDF » pour obtenir un PDF.' : '.') + '</span><button type="button" onclick="window.print()">Imprimer</button></div>' +
      '<div class="imp-root">' + cover + corps + '<div class="imp-fin">' + esc(titre) + (entete() ? ' — ' + esc(entete()) : '') + '</div></div>' +
      '<script>' + scriptMiseEnPage(opts.autoPrint !== false) + '<\/script></body></html>';
    return incorporer(html);
  }
  function documentVues(vues, titre, st, opts) {
    var main = $('main'), corps = '', items = [], actif = ongletActif() || $$('[aria-current="true"],[aria-current="page"],.active,.on').filter(function (x) { return vues.indexOf(x) >= 0; })[0] || vues[0], p = Promise.resolve(), vus = {};
    vues.forEach(function (b) {
      p = p.then(function () {
        try { b.click(); } catch (e) {}
        return pause(260).then(function () {
          var empreinte = txt(main).slice(0, 4000);
          if (vus[empreinte]) return; vus[empreinte] = 1;
          var c = cloner(main, {});
          c.removeAttribute('id'); c.removeAttribute('hidden'); c.classList.add('imp-sec');
          var lab = libelle(b), h = $('h1,h2,h3', c);
          if (!h || txt(h).toLowerCase() !== lab.toLowerCase()) { var o = D.createElement('div'); o.className = 'imp-onglet'; o.textContent = lab; c.insertBefore(o, c.firstChild); }
          items.push(h ? txt(h) : lab);
          corps += c.outerHTML.replace(/^<main\b/, '<section').replace(/<\/main>$/, '</section>');
        });
      });
    });
    return p.then(function () {
      try { actif.click(); } catch (e) {}
      return finaliser(corps, items, titre, st, null, opts);
    });
  }

  function principal() { return $('main') || $('.wrap') || $('#app') || $('.page') || D.body; }

  /* ---------- lancement ---------- */
  function encadre() { try { return window.self !== window.top; } catch (e) { return true; } }
  function toast(t) {
    var el = $('#imp-toast');
    if (!el) { el = D.createElement('div'); el.id = 'imp-toast'; el.setAttribute('role', 'status'); el.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:2147483000;background:#16202A;color:#fff;font:13px/1.4 system-ui,sans-serif;padding:10px 16px;border-radius:10px;box-shadow:0 6px 24px rgba(0,0,0,.25);max-width:min(92vw,520px)'; D.body.appendChild(el); }
    el.textContent = t; el.hidden = false; clearTimeout(toast._t); toast._t = setTimeout(function () { el.hidden = true; }, 5200);
  }
  var dl = null;
  function telecharger() {
    if (dl) return Promise.resolve(dl);
    if (window.claude && typeof window.claude.use === 'function') return window.claude.use('downloads').then(function (d) { dl = d; return d; }, function () { return null; });
    return Promise.resolve(null);
  }
  function nomFichier(titre) { return (titre + ' - impression').replace(/[\\\/:*?"<>|#%]+/g, '-').replace(/\s+/g, ' ').trim().slice(0, 150) + '.html'; }
  var enCours = false;
  function imprimer() {
    if (enCours) return Promise.resolve('en cours');
    enCours = true; toast('Préparation de la version imprimable du document complet…');
    var titre = titreDoc();
    return documentImprimable({auto: true}).then(function (html) {
      if (!encadre()) {
        var f = D.createElement('iframe'); f.setAttribute('aria-hidden', 'true'); f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
        f.srcdoc = html; D.body.appendChild(f);
        toast('Ouverture de la fenêtre d’impression…');
        setTimeout(function () { f.remove(); }, 120000);
        return 'direct';
      }
      return telecharger().then(function (d) {
        if (!d) { toast('Impression indisponible dans cette vue : ouvrez la page dans claude.ai ou téléchargez-la puis imprimez-la.'); return 'indisponible'; }
        return d.save({filename: nomFichier(titre), data: new Blob([html], {type: 'text/html'})}).then(function () {
          toast('Fichier enregistré : ouvrez-le, la fenêtre d’impression s’affiche (« Enregistrer au format PDF » pour un PDF).'); return 'fichier';
        }, function (e) { var c = e && e.code; toast(c === 'declined' ? 'Enregistrement annulé.' : c === 'rate_limited' ? 'Une demande d’enregistrement est déjà ouverte.' : 'Impression indisponible dans cette vue.'); return c || 'erreur'; });
      });
    }).catch(function () { toast('La préparation de l’impression a échoué.'); return 'erreur'; })
      .then(function (r) { enCours = false; return r; });
  }

  /* ---------- impression native (Ctrl+P) sur une copie hors ligne ---------- */
  var live = D.createElement('style'); live.id = 'imp-style'; live.setAttribute('data-imp-noprint', '');
  live.textContent = '@media print{' +
    '@page{size:A4;margin:18mm 16mm 20mm;@bottom-center{content:"Page " counter(page) " sur " counter(pages);font:8.5pt Calibri,Carlito,Arial,sans-serif;color:#6E747A}}' +
    'html.imp-natif ' + SEL_ONGLETS.split(',').join(',html.imp-natif ') + '{display:block!important}' +
    'html.imp-natif [role="tabpanel"][hidden]{display:block!important}' +
    UI + ',nav,[role="tablist"],.toolbar,.copybtn{display:none!important}' +
    'h1,h2,h3,h4,h5,h6{break-after:avoid;break-inside:avoid}p,li{orphans:3;widows:3}table{break-inside:avoid}thead{display:table-header-group}tr{break-inside:avoid}' +
    '.card,.callout,.step,.phase,figure,img,svg,blockquote,pre{break-inside:avoid}}' +
    '#imp-btn.imp-flottant{position:fixed;left:14px;bottom:14px;z-index:2147482000;display:inline-flex;align-items:center;gap:6px;font:600 12.5px/1 system-ui,sans-serif;color:#16202A;background:#fff;border:1px solid #D7E0E6;border-radius:999px;padding:8px 12px;box-shadow:0 4px 14px rgba(0,0,0,.12);cursor:pointer}' +
    '#imp-btn svg{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}' +
    '@media print{#imp-btn{display:none!important}}';
  (D.head || D.documentElement).appendChild(live);
  window.addEventListener('beforeprint', function () { D.documentElement.classList.add('imp-natif'); });
  window.addEventListener('afterprint', function () { D.documentElement.classList.remove('imp-natif'); });

  /* ---------- bouton « Imprimer » ---------- */
  var ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/></svg>';
  function bouton() {
    if ($('#imp-btn') || CFG.bouton === false || window.PV) return;
    if ($$('button').some(function (x) { return x.id !== 'imp-btn' && /(tout imprimer|imprimer le dossier|imprimer tout|dossier à imprimer|imprimer en pdf)/i.test(txt(x)); })) return;
    var b = D.createElement('button'); b.type = 'button'; b.id = 'imp-btn'; b.title = 'Imprimer le document complet (tous les onglets)';
    b.innerHTML = ICON + '<span>Imprimer</span>';
    b.addEventListener('click', function () { imprimer(); });
    var cps = $('#cpsx-bar .cpsx-tools'), tb = $('header .toolbar') || $('.toolbar[aria-label]');
    if (cps) { var ref = $('#cpsx-dl', cps); if (ref && ref.nextSibling) cps.insertBefore(b, ref.nextSibling); else cps.appendChild(b); }
    else if (tb) { var proto = $('button', tb); if (proto) b.className = proto.className.replace(/\bprimary\b/, '').trim(); var v = $('#tb-valid', tb); tb.insertBefore(b, v || null); }
    else { b.className = 'imp-flottant'; D.body.appendChild(b); }
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', bouton); else bouton();
  setTimeout(function () { var b = $('#imp-btn'); var autre = $$('button').some(function (x) { return x.id !== 'imp-btn' && /(tout imprimer|imprimer le dossier|imprimer tout|dossier à imprimer|imprimer en pdf)/i.test(txt(x)); }); if ((window.PV || autre) && b) b.remove(); else bouton(); }, 1500);

  window.IMP = {version: '1.3', imprimer: imprimer, document: documentImprimable, onglets: onglets, scriptMiseEnPage: scriptMiseEnPage, cssRegles: CSS_REGLES};
})();
