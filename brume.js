/* Norma Access – démo "handicap moteur".
   Boutique fictive MAISON BRUME (thés et chocolats) en deux versions : inaccessible / accessible.
   Outils : Clavier seulement (souris désactivée), Main qui tremble (clics décalés), Explications.
   Le conteneur #na-brume peut porter data-files (JSON nom -> URL) ou data-base (préfixe d'URL). */
(function () {
  "use strict";
  var root = document.getElementById("na-brume");
  if (!root) return;
  var fileMap = {};
  try { fileMap = JSON.parse(root.getAttribute("data-files") || "{}"); } catch (e) { fileMap = {}; }
  var base = root.getAttribute("data-base") || "";
  function F(name) { return fileMap[name] || base + name; }
  function fr(s) { return String(s).replace(/ ([:;?!»%])/g, "\u00a0$1").replace(/« /g, "«\u00a0"); }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }

  /* ---------- Données ---------- */
  var TEAS = [
    { id: "camomille", name: "Camomille douce", sub: "Infusion · sans théine", img: "img/the-camomille.jpg", alt: "Fleurs de camomille séchées dans une cuillère" },
    { id: "earlgrey", name: "Earl Grey bleu", sub: "Thé noir · bergamote", img: "img/the-earl-grey.jpg", alt: "Thé noir aux pétales de bleuet dans une cuillère" },
    { id: "menthe", name: "Menthe poivrée", sub: "Infusion · fraîche", img: "img/the-menthe.jpg", alt: "Feuilles de menthe séchées dans une cuillère" },
    { id: "rooibos", name: "Rooibos fruits rouges", sub: "Rooibos · sans théine", img: "img/the-rooibos.jpg", alt: "Rooibos avec des fruits et des pétales dans une cuillère" },
    { id: "sencha", name: "Sencha", sub: "Thé vert · Japon", img: "img/the-sencha.jpg", alt: "Feuilles de thé vert roulées dans une cuillère" },
    { id: "ceylan", name: "Ceylan", sub: "Thé noir · Sri Lanka", img: "img/the-ceylan.jpg", alt: "Longues feuilles de thé noir dans une tasse en terre cuite" }
  ];
  var LEVELS = { 50: "Doux", 55: "Doux", 60: "Équilibré", 65: "Équilibré", 70: "Noir intense", 75: "Noir intense", 80: "Très noir", 85: "Très noir", 90: "Extrême" };
  var MONTHS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
  var WD = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"];
  // deux semaines à partir du lundi 21 décembre 2026
  var DAYS = [];
  (function () {
    var closed = { "2026-12-21": "trop tard pour une livraison aujourd’hui", "2026-12-25": "Noël, pas de livraison", "2027-1-1": "Jour de l’an, pas de livraison" };
    for (var i = 0; i < 14; i++) {
      var dt = new Date(2026, 11, 21 + i), key = dt.getFullYear() + "-" + (dt.getMonth() + 1) + "-" + dt.getDate();
      var why = closed[key] || (i % 7 === 6 ? "dimanche, pas de livraison" : "");
      DAYS.push({ id: "d" + i, n: dt.getDate(), wd: WD[i % 7], month: MONTHS[dt.getMonth()], avail: !why, why: why });
    }
  })();
  var CARDS = [
    { id: "coffret", name: "Coffret Dégustation", sub: "3 thés et 1 tablette", price: "39 €", img: "img/coffret-degustation.jpg", alt: "Six cuillères remplies de thés et d’infusions différents, sur du marbre blanc" },
    { id: "tablette", name: "Tablette noire 70 %", sub: "Cacao du Pérou · 100 g", price: "8,50 €", img: "img/DSC_1184.jpg", alt: "Tablette de chocolat noir saupoudrée de cacao en poudre" },
    { id: "ceylan", name: "Thé noir Ceylan", sub: "Vrac · 100 g", price: "12 €", img: "img/DSC_1176.jpg", alt: "Feuilles de thé noir dans une tasse en terre cuite, au soleil" },
    { id: "eclats", name: "Éclats & nougatine", sub: "Chocolat blanc et lait · 150 g", price: "14 €", img: "img/DSC_1219.jpg", alt: "Morceaux de chocolat blanc, de chocolat au lait et de nougatine sur un tissu bordeaux" }
  ];
  var NAV = ["Thés", "Chocolats", "Coffrets", "Théières & tasses", "Notre maison", "Ateliers"];
  var TIMER = 45;

  /* ---------- Explications ---------- */
  var PINS = {
    skip: { label: "le lien d’évitement",
      bad: "Pas de lien « Aller au contenu » : au clavier, il faut traverser tout le menu, lien par lien, à chaque page (RGAA 12.7).",
      good: "Dès la première touche Tab, un lien « Aller au coffret » permet de sauter le menu." },
    teas: { label: "le choix des thés",
      bad: "Les thés sont des cases qu’on ne peut cliquer qu’à la souris : au clavier, la touche Tab les saute. Impossible de composer le coffret (RGAA 7.3, WCAG 2.1.1).",
      good: "Chaque thé est une vraie case à cocher : Tab pour y aller, Espace pour la cocher. Le nombre de thés choisis est annoncé." },
    level: { label: "le curseur d’intensité",
      bad: "Le curseur ne se règle qu’en le faisant glisser, avec une poignée de 14 pixels. Sans souris, ou avec une main qui tremble, c’est presque impossible (WCAG 2.5.7).",
      good: "Le curseur se règle aussi avec les flèches du clavier, ou avec les boutons − et +. La poignée est grande." },
    qty: { label: "les boutons de quantité",
      bad: "Les boutons − et + font 18 pixels : avec une main qui tremble, on clique à côté (WCAG 2.5.8).",
      good: "Boutons de 44 pixels, bien espacés, et un champ où l’on peut taper le nombre." },
    date: { label: "le calendrier",
      bad: "Les jours font 28 pixels, collés les uns aux autres, et on ne peut pas les atteindre au clavier (RGAA 7.3, WCAG 2.5.8).",
      good: "Grandes cases espacées, de vrais boutons, et le jour choisi est écrit en toutes lettres." },
    timer: { label: "le délai de réservation",
      bad: "Le créneau n’est gardé que 45 secondes, sans prévenir et sans pouvoir prolonger. Une personne qui navigue lentement le perd à chaque fois (RGAA 13.1, WCAG 2.2.1).",
      good: "On est prévenu 20 secondes avant la fin, et un bouton permet de prolonger de 10 minutes." },
    focus: { label: "le contour de focus",
      bad: "Au clavier, rien ne montre où l’on se trouve : le contour de focus a été supprimé (RGAA 10.7, WCAG 2.4.7).",
      good: "Un contour épais et contrasté montre toujours l’élément actif." },
    quick: { label: "l’ajout rapide",
      bad: "Le bouton « + » n’apparaît qu’au survol de la souris, et il fait 24 pixels. Au clavier, il n’existe pas (RGAA 7.3).",
      good: "Un vrai bouton « Ajouter au panier », toujours visible et assez grand." }
  };
  var K = function (k) { return "<kbd>" + k + "</kbd>"; };
  var GUIDE = {
    none_ko: "<strong>Comment tester :</strong> activez « Main qui tremble » ou « Clavier seulement » ci-dessus, puis essayez de composer le coffret.",
    none_ok: "<strong>Version accessible :</strong> activez « Main qui tremble » ou « Clavier seulement » et composez le coffret, pour voir la différence.",
    tremor_ko: "<strong>Main qui tremble :</strong> cliquez 3 fois sur les petits boutons + et − du nombre de coffrets (étape 3), et regardez où tombe votre clic : le point orange.",
    tremor_ok: "<strong>Main qui tremble, version accessible :</strong> recliquez 3 fois sur + et − (étape 3) : vos clics tombent juste. Et si la souris est trop difficile, tout se fait aussi au clavier : activez « Clavier seulement ».",
    kbd_ko: "<strong>Clavier seulement :</strong> appuyez plusieurs fois sur " + K("Tab") + " pour descendre jusqu’aux thés, et essayez d’en choisir un avec " + K("Espace") + ". Regardez bien : voyez-vous où vous êtes ? " + K("Échap") + " pour revenir à la souris.",
    kbd_ok: "<strong>Clavier seulement :</strong> " + K("Tab") + " pour avancer, " + K("Maj") + " + " + K("Tab") + " pour reculer, " + K("Espace") + " pour cocher un thé, les flèches pour le curseur, " + K("Entrée") + " pour valider. " + K("Échap") + " pour revenir à la souris."
  };
  var DIALOGS = {
    tremorKo: { tag: "Ce que vous venez de vivre", title: "Vos clics tombent à côté",
      paras: ["C’est le quotidien de beaucoup de personnes : maladie de Parkinson, tremblement essentiel, sclérose en plaques, séquelles d’AVC, paralysie cérébrale, arthrose ou polyarthrite des mains, myopathies. Pour elles, la souris est imprécise, fatigante, parfois impossible à utiliser. Beaucoup naviguent au clavier, avec un contacteur ou à la voix.",
        "<strong>Ce que dit la loi :</strong> depuis juin 2025, la loi européenne sur l’accessibilité (EAA) demande que les boutiques en ligne soient utilisables par tous. Concrètement, tout doit fonctionner au clavier (RGAA), et les normes demandent des boutons assez grands pour être touchés sans précision (WCAG 2.2)."],
      steps: ["Passez en version accessible avec le bouton ci-dessous.", "Recliquez sur + et − : ils font 44 pixels, vos clics tombent juste.", "Puis activez « Clavier seulement » et composez le coffret sans souris."],
      actions: [["toOk", "Passer en version accessible", true], ["close", "Rester ici"]] },
    tremorOk: { tag: "Version accessible", title: "Cette fois, vos clics touchent",
      paras: ["Les boutons font 44 pixels et sont bien espacés : même avec une main qui tremble, on clique au bon endroit.",
        "Et pour les personnes qui ne peuvent pas du tout utiliser de souris, tout le site fonctionne aussi au clavier. C’est le deuxième test à faire."],
      steps: ["Activez « Clavier seulement » avec le bouton ci-dessous.", "Appuyez sur " + K("Tab") + " : un lien « Aller au coffret » apparaît. Validez avec " + K("Entrée") + ".", "Cochez 3 thés avec " + K("Tab") + " et " + K("Espace") + ", réglez l’intensité avec les flèches, puis ajoutez au panier."],
      actions: [["toKbd", "Essayer le clavier seulement", true], ["close", "Fermer"]] },
    kbdKo: { tag: "Ce que vous venez de vivre", title: "Sans souris, impossible de commander",
      paras: ["La touche Tab a sauté les thés, le calendrier et les boutons de quantité. Et rien ne montrait où vous étiez sur la page.",
        "C’est ce que vivent les personnes qui naviguent sans souris : paralysie ou amputation d’un bras, tétraplégie (avec un contacteur ou à la voix), SLA (maladie de Charcot), tremblements importants. Mais aussi les personnes aveugles, qui utilisent le clavier avec leur lecteur d’écran.",
        "<strong>Ce que dit la loi :</strong> la loi européenne sur l’accessibilité (EAA) et le RGAA demandent que chaque fonction du site soit utilisable au clavier, avec un repère visible de l’endroit où l’on se trouve."],
      steps: ["Passez en version accessible avec le bouton ci-dessous.", "Appuyez sur " + K("Tab") + " : un lien « Aller au coffret » apparaît. Validez avec " + K("Entrée") + ".", "Avancez avec " + K("Tab") + ", cochez 3 thés avec " + K("Espace") + " et regardez le contour qui vous suit."],
      actions: [["toOk", "Passer en version accessible", true], ["close", "Rester ici"]] },
    kbdOk: { tag: "Version accessible", title: "Vous avez commandé sans souris",
      paras: ["Lien pour sauter le menu, vraies cases à cocher, curseur réglable aux flèches, grands boutons, délai que l’on peut prolonger : chaque détail compte pour qu’une personne qui ne peut pas utiliser de souris achète seule, sans aide.",
        "C’est exactement ce que Norma Access corrige sur les boutiques en ligne."],
      steps: [],
      actions: [["close", "Fermer", true], ["toKo", "Revoir la version inaccessible"]] }
  };
  function pin(id) { return '<button type="button" class="pd-pin" data-pin="' + id + '" aria-label="Explication de la démo : ' + PINS[id].label + '">?</button>'; }

  function svg(path, size) { return '<svg viewBox="0 0 24 24" width="' + (size || 22) + '" height="' + (size || 22) + '" aria-hidden="true" focusable="false">' + path + "</svg>"; }
  var IC = {
    bag: '<path fill="currentColor" d="M7.5 7.5V7a4.5 4.5 0 0 1 9 0v.5H20l-1 13.5H5L4 7.5h3.5Zm1.6 0h5.8V7a2.9 2.9 0 0 0-5.8 0v.5Zm-3.4 1.6.8 10.3h11l.8-10.3H5.7Z"/>',
    user: '<path fill="currentColor" d="M12 12.2a4.6 4.6 0 1 1 0-9.2 4.6 4.6 0 0 1 0 9.2Zm0-1.6a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM4 21c0-4.2 3.6-6.9 8-6.9s8 2.7 8 6.9h-1.6c0-3.1-2.8-5.3-6.4-5.3S5.6 17.9 5.6 21H4Z"/>',
    search: '<path fill="currentColor" d="M10.5 4a6.5 6.5 0 0 1 5.1 10.5l4.5 4.5-1.1 1.1-4.5-4.5A6.5 6.5 0 1 1 10.5 4Zm0 1.6a4.9 4.9 0 1 0 0 9.8 4.9 4.9 0 0 0 0-9.8Z"/>',
    burger: '<path fill="currentColor" d="M3 6.2h18v1.6H3zm0 5h18v1.6H3zm0 5h18v1.6H3z"/>',
    check: '<path fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" d="m5 12.5 4.5 4.5L19 7.5"/>',
    warn: '<path fill="currentColor" d="M12 2.5 23 21.5H1L12 2.5Z"/><path fill="#fff" d="M11 9h2v6.2h-2zm0 7.8h2v2h-2z"/>',
    ok: '<circle cx="12" cy="12" r="10" fill="currentColor"/><path fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="m7.5 12.3 3 3 6-6.3"/>',
    clock: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M12 7v5l3 2"/>'
  };

  var state = { ok: false, cart: 0, teas: [], level: 70, qty: 1, date: null, left: 0, warned: false, expired: false, keyboard: false, tremor: false, expl: true };
  function cartLabel() { return state.cart + (state.cart > 1 ? " articles" : " article"); }
  function dayById(id) { return DAYS.filter(function (d) { return d.id === id; })[0]; }
  function fmtTime(s) { var m = Math.floor(s / 60), r = s % 60; return m + ":" + (r < 10 ? "0" : "") + r; }

  /* ---------- La boutique ---------- */
  function store(ok) {
    var h = "";
    h += ok ? '<a class="b-skip" href="#b-coffret">Aller au coffret</a><a class="b-skip b-skip--2" href="#b-main">Aller au contenu</a>' : "";
    h += '<div class="b-announce">' + (ok ? "<p>" : "<div>") + "Coffrets de Noël expédiés sous 24 h · Livraison offerte dès 45 €" + (ok ? "</p>" : "</div>") + "</div>";
    if (ok) {
      h += '<header class="b-head"><div class="b-head__in">' +
        '<button type="button" class="b-burger" data-burger aria-expanded="false" aria-controls="b-nav">' + svg(IC.burger) + '<span class="b-sr">Menu</span></button>' +
        '<a class="b-logo" href="#b-main">Maison Brume<span>Thés &amp; chocolats · Bordeaux</span></a>' +
        '<nav class="b-nav" id="b-nav" aria-label="Menu principal"><ul>' + NAV.map(function (n) { return '<li><a href="#b-best">' + n + "</a></li>"; }).join("") + "</ul></nav>" +
        '<div class="b-icons"><a class="b-ico" href="#b-best">' + svg(IC.search) + '<span class="b-sr">Rechercher</span></a>' +
        '<a class="b-ico" href="#b-best">' + svg(IC.user) + '<span class="b-sr">Mon compte</span></a>' +
        '<button type="button" class="b-ico" data-cart-btn aria-label="Panier, ' + cartLabel() + '">' + svg(IC.bag) + '<span class="b-count" data-count aria-hidden="true">' + state.cart + "</span></button>" +
        pin("skip") + "</div></div></header>";
    } else {
      h += '<div class="b-head"><div class="b-head__in">' +
        '<div class="b-burger" data-burger>' + svg(IC.burger) + "</div>" +
        '<a class="b-logo" href="#b-main">Maison Brume<span>Thés &amp; chocolats · Bordeaux</span></a>' +
        '<div class="b-nav"><div class="b-nav__row">' + NAV.map(function (n) { return '<a href="#b-best">' + n + "</a>"; }).join("") + "</div></div>" +
        '<div class="b-icons"><a class="b-ico" href="#b-best">' + svg(IC.search) + '</a><a class="b-ico" href="#b-best">' + svg(IC.user) + '</a><div class="b-ico">' + svg(IC.bag) + '<span class="b-count" data-count>' + state.cart + "</span></div>" +
        pin("skip") + "</div></div></div>";
    }
    h += ok ? '<main id="b-main" tabindex="-1">' : '<div id="b-main">';

    // grande image
    h += ok ? '<section class="b-hero" aria-labelledby="b-hero-t">' : '<div class="b-hero">';
    h += '<img class="b-hero__img" src="' + F("img/banniere_noel_v2.jpg") + '"' + (ok ? ' alt=""' : "") + ">";
    h += '<div class="b-hero__txt">' + (ok ? '<p class="b-kicker">Noël 2026</p><h1 id="b-hero-t">Composez votre coffret de Noël</h1><p>3 thés de notre comptoir et une tablette de chocolat, à offrir ou à garder.</p>'
      : '<div class="b-kicker">Noël 2026</div><div class="b-h1">Composez votre coffret de Noël</div><div class="b-p">3 thés de notre comptoir et une tablette de chocolat, à offrir ou à garder.</div>') +
      '<a class="b-btn" href="#b-coffret">Composer mon coffret</a></div>';
    h += ok ? "</section>" : "</div>";

    // configurateur
    h += ok ? '<section class="b-conf" id="b-coffret" aria-labelledby="b-conf-t" tabindex="-1">' : '<div class="b-conf" id="b-coffret">';
    h += '<div class="b-conf__media"><img src="' + F("img/DSC_1203.jpg") + '"' + (ok ? ' alt="Carrés de chocolat noir empilés, devant une branche de sapin"' : "") + ' loading="lazy"></div>';
    h += '<div class="b-conf__body">';
    h += ok ? '<h2 id="b-conf-t" class="b-conf__t">Coffret Dégustation</h2><p class="b-price">39 € <span>· livré dans une boîte cadeau</span></p>'
            : '<div class="b-conf__t">Coffret Dégustation</div><div class="b-price">39 € <span>· livré dans une boîte cadeau</span></div>';

    // étape 1 : thés
    if (ok) {
      h += '<fieldset class="b-step" data-step="teas"><legend><span class="b-step__n">1</span>Choisissez 3 thés</legend>' +
        '<p class="b-step__count" data-tea-count aria-live="polite">Thés choisis : ' + state.teas.length + " sur 3</p>" + pin("teas") + '<div class="b-teas">';
      TEAS.forEach(function (t) {
        var on = state.teas.indexOf(t.id) > -1;
        h += '<input class="b-radio" type="checkbox" id="b-t-' + t.id + '" value="' + t.id + '" name="b-tea"' + (on ? " checked" : "") + ">" +
          '<label class="b-tea" for="b-t-' + t.id + '"><img src="' + F(t.img) + '" alt="" loading="lazy"><span class="b-tea__name">' + t.name + '</span><span class="b-tea__sub">' + t.sub + '</span><span class="b-tea__check">' + svg(IC.check, 16) + "</span></label>";
      });
      h += '</div><p class="b-msg" data-tea-msg aria-live="polite"></p></fieldset>';
    } else {
      h += '<div class="b-step"><div class="b-step__lab"><span class="b-step__n">1</span>Choisissez 3 thés</div><div class="b-step__count" data-tea-count>' + state.teas.length + "/3</div>" + pin("teas") + '<div class="b-teas">';
      TEAS.forEach(function (t) {
        h += '<div class="b-teak' + (state.teas.indexOf(t.id) > -1 ? " is-on" : "") + '" data-tea="' + t.id + '"><img src="' + F(t.img) + '" loading="lazy"><span class="b-tea__name">' + t.name + '</span><span class="b-tea__sub">' + t.sub + '</span><span class="b-tea__check">' + svg(IC.check, 16) + "</span></div>";
      });
      h += "</div></div>";
    }

    // étape 2 : intensité
    var pct = (state.level - 50) / 40 * 100;
    if (ok) {
      h += '<div class="b-step"><div class="b-step__lab"><span class="b-step__n">2</span><label for="b-level">Intensité du chocolat</label></div>' + pin("level") +
        '<div class="b-level"><button type="button" class="b-round" data-level="-5" aria-label="Moins de cacao">−</button>' +
        '<input type="range" id="b-level" min="50" max="90" step="5" value="' + state.level + '" aria-valuetext="' + state.level + " % de cacao, " + LEVELS[state.level] + '" aria-describedby="b-level-out">' +
        '<button type="button" class="b-round" data-level="5" aria-label="Plus de cacao">+</button></div>' +
        '<p class="b-level__out" id="b-level-out" data-level-out>' + state.level + " % de cacao · " + LEVELS[state.level] + "</p></div>";
    } else {
      h += '<div class="b-step"><div class="b-step__lab"><span class="b-step__n">2</span>Intensité du chocolat</div>' + pin("level") +
        '<div class="b-slk"><div class="b-slk__track" data-track><div class="b-slk__fill" style="width:' + pct + '%"></div><div class="b-slk__handle" data-handle style="left:' + pct + '%"></div></div>' +
        '<div class="b-slk__ends"><span>50%</span><span>90%</span></div></div><div class="b-level__out" data-level-out>' + state.level + " % · " + LEVELS[state.level] + "</div></div>";
    }

    // étape 3 : quantité
    if (ok) {
      h += '<div class="b-step"><div class="b-step__lab"><span class="b-step__n">3</span><label for="b-qty">Nombre de coffrets</label></div>' + pin("qty") +
        '<div class="b-qty"><button type="button" class="b-round" data-qty="-1" aria-label="Un coffret de moins">−</button>' +
        '<input type="number" id="b-qty" min="1" max="10" value="' + state.qty + '" inputmode="numeric">' +
        '<button type="button" class="b-round" data-qty="1" aria-label="Un coffret de plus">+</button></div></div>';
    } else {
      h += '<div class="b-step"><div class="b-step__lab"><span class="b-step__n">3</span>Nombre de coffrets</div>' + pin("qty") +
        '<div class="b-qtyk"><span class="b-tiny" data-qty="-1">−</span><span class="b-qtyk__n" data-qty-n>' + state.qty + '</span><span class="b-tiny" data-qty="1">+</span></div></div>';
    }

    // étape 4 : date
    var sel = state.date ? dayById(state.date) : null;
    if (ok) {
      h += '<fieldset class="b-step" data-step="date"><legend><span class="b-step__n">4</span>Date de livraison</legend>' + pin("date") +
        '<p class="b-step__hint">Livraison du mardi au samedi. Les jours barrés ne sont pas disponibles.</p><div class="b-cal" role="group" aria-label="Décembre 2026 et janvier 2027">';
      ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"].forEach(function (w) { h += '<span class="b-cal__wd" aria-hidden="true">' + w + "</span>"; });
      DAYS.forEach(function (d) {
        var lab = d.wd + " " + d.n + " " + d.month + (d.avail ? "" : ", indisponible : " + d.why);
        h += '<button type="button" class="b-day' + (d.avail ? "" : " is-off") + '" data-day="' + d.id + '" aria-label="' + esc(lab) + '"' + (d.avail ? ' aria-pressed="' + (state.date === d.id) + '"' : " disabled") + ">" + d.n + "</button>";
      });
      h += '</div><p class="b-chosen" data-chosen>' + (sel ? "Livraison le " + sel.wd + " " + sel.n + " " + sel.month + "." : "Aucune date choisie.") + "</p>";
      h += '<div class="b-timer" data-timer' + (state.date ? "" : " hidden") + ">" + svg(IC.clock, 20) + '<span data-timer-txt>Créneau réservé encore <strong data-left>' + fmtTime(state.left) + '</strong></span><button type="button" class="b-btn b-btn--line" data-extend>Prolonger de 10 minutes</button>' + pin("timer") + "</div>" +
        '<div class="b-alert" data-timer-alert role="alert"></div></fieldset>';
    } else {
      h += '<div class="b-step"><div class="b-step__lab"><span class="b-step__n">4</span>Date de livraison</div>' + pin("date") + '<div class="b-calk">';
      ["L", "M", "M", "J", "V", "S", "D"].forEach(function (w) { h += '<span class="b-calk__wd">' + w + "</span>"; });
      DAYS.forEach(function (d) { h += '<span class="b-dayk' + (d.avail ? "" : " is-off") + (state.date === d.id ? " is-on" : "") + '" data-dayk="' + d.id + '">' + d.n + "</span>"; });
      h += '</div><div class="b-timerk" data-timer' + (state.date ? "" : " hidden") + '>Réservé <span data-left>' + fmtTime(state.left) + "</span>" + pin("timer") + '</div><div class="b-expk" data-expk>' + (state.expired ? "Créneau expiré" : "") + "</div></div>";
    }

    // ajout au panier
    h += '<div class="b-addrow"><button type="button" class="b-btn b-btn--add" data-add>Ajouter au panier · 39 €</button>' + pin("focus") + "</div>";
    h += ok ? '<div class="b-msg b-msg--box" data-add-msg aria-live="polite"></div>' : '<div class="b-errk" data-add-msg></div>';
    h += "</div>";
    h += ok ? "</section>" : "</div>";

    // best-sellers
    h += ok ? '<section class="b-best" id="b-best" aria-labelledby="b-best-t"><div class="b-sechead"><h2 id="b-best-t">Nos best-sellers</h2>' + pin("quick") + '</div><ul class="b-grid">'
            : '<div class="b-best" id="b-best"><div class="b-sechead"><div class="b-h2">Nos best-sellers</div>' + pin("quick") + '</div><div class="b-grid">';
    CARDS.forEach(function (c) {
      h += ok ? '<li class="b-card">' : '<div class="b-card">';
      h += '<div class="b-card__media"><img src="' + F(c.img) + '"' + (ok ? ' alt="' + esc(c.alt) + '"' : "") + ' loading="lazy">' + (ok ? "" : '<span class="b-quick" data-quick="' + c.id + '">+</span>') + "</div>";
      h += ok ? '<h3 class="b-card__name"><a href="#b-best">' + c.name + "</a></h3>" : '<div class="b-card__name"><a href="#b-best">' + c.name + "</a></div>";
      h += '<p class="b-card__sub">' + c.sub + '</p><p class="b-card__price">' + c.price + "</p>";
      if (ok) h += '<button type="button" class="b-btn b-btn--card" data-quick="' + c.id + '">Ajouter au panier<span class="b-sr"> : ' + c.name + "</span></button>";
      h += ok ? "</li>" : "</div>";
    });
    h += ok ? "</ul></section>" : "</div></div>";

    h += ok ? "</main>" : "</div>";
    var COLS = [["Boutique", ["Thés", "Chocolats", "Coffrets", "Théières & tasses"]], ["Maison Brume", ["Notre maison", "Nos ateliers", "Le comptoir de Bordeaux"]], ["Aide", ["Livraison et retours", "Nous contacter", "Accessibilité"]]];
    h += ok ? '<footer class="b-foot"><div class="b-foot__cols">' : '<div class="b-foot"><div class="b-foot__cols">';
    COLS.forEach(function (col) {
      h += ok ? "<div><h2>" + col[0] + "</h2><ul>" + col[1].map(function (l) { return '<li><a href="#b-best">' + l + "</a></li>"; }).join("") + "</ul></div>"
              : '<div><div class="b-foot__h">' + col[0] + "</div>" + col[1].map(function (l) { return '<a href="#b-best">' + l + "</a>"; }).join("") + "</div>";
    });
    h += '</div><p class="b-foot__legal">© 2026 Maison Brume. Marque fictive : boutique de démonstration créée par Norma Access.</p>' + (ok ? "</footer>" : "</div>");
    h += ok ? '<div class="b-sr" role="status" data-live></div><div class="b-toast" data-toast aria-hidden="true"></div>' : "";
    return h;
  }

  /* ---------- Coquille ---------- */
  root.className = "pd";
  root.innerHTML =
    '<div class="pd-bar" role="region" aria-label="Commandes de la démonstration"><div class="pd-bar__in">' +
      '<p class="pd-brand"><strong>Norma Access</strong><span>Démo · handicap moteur</span></p>' +
      '<div class="pd-seg" role="group" aria-label="Version du site">' +
        '<button type="button" data-ver="ko" aria-pressed="true">Inaccessible</button>' +
        '<button type="button" data-ver="ok" aria-pressed="false">Accessible</button></div>' +
      '<div class="pd-tools" role="group" aria-label="Simulations">' +
        '<button type="button" data-kbd aria-pressed="false">Clavier seulement</button>' +
        '<button type="button" data-tremor aria-pressed="false">Main qui tremble</button>' +
        '<button type="button" data-expl aria-pressed="true">Explications</button></div>' +
    '</div><div class="pd-guide" data-guide></div></div>' +
    '<div class="pd-stage"><div class="b" data-store tabindex="-1"></div></div>' +
    '<div class="pd-modal" data-modal hidden><div class="pd-modal__card" role="dialog" aria-modal="true" aria-labelledby="pd-modal-t"><p class="pd-modal__tag" data-modal-tag></p><h2 class="pd-modal__t" id="pd-modal-t" tabindex="-1" data-modal-t></h2><div class="pd-modal__body" data-modal-body></div><div class="pd-modal__actions" data-modal-actions></div></div></div>' +
    '<div class="pd-note" data-note role="status" aria-live="polite" hidden><p class="pd-note__tag" data-note-tag></p><p class="pd-note__txt" data-note-txt></p><button type="button" class="pd-note__x" data-note-x aria-label="Fermer l’explication">×</button></div>';

  var stEl = root.querySelector("[data-store]");
  var bar = root.querySelector(".pd-bar");
  var note = root.querySelector("[data-note]");
  var noteTimer;
  function explain(kind, txt, force) {
    if (!state.expl && !force) return;
    note.className = "pd-note pd-note--" + kind;
    note.querySelector("[data-note-tag]").textContent = kind === "bad" ? "Ce que vit une personne avec un handicap moteur" : kind === "sim" ? "Simulation" : "Version accessible";
    note.querySelector("[data-note-txt]").textContent = fr(txt);
    note.hidden = false;
    clearTimeout(noteTimer);
    noteTimer = setTimeout(function () { note.hidden = true; }, 12000);
  }
  note.querySelector("[data-note-x]").addEventListener("click", function () { note.hidden = true; });
  function setTop() { stEl.style.setProperty("--pd-top", bar.offsetHeight + "px"); }

  function render() {
    stEl.className = "b " + (state.ok ? "b--ok" : "b--ko") + (state.expl ? " has-pins" : "");
    stEl.innerHTML = fr(store(state.ok));
    setTop();
    root.querySelectorAll("[data-ver]").forEach(function (b) { b.setAttribute("aria-pressed", String((b.getAttribute("data-ver") === "ok") === state.ok)); });
    updateGuide();
  }
  var guideEl = root.querySelector("[data-guide]");
  function updateGuide() {
    var mode = state.keyboard ? "kbd" : state.tremor ? "tremor" : "none";
    var html = fr(GUIDE[mode + "_" + (state.ok ? "ok" : "ko")]);
    if (mode === "tremor") html += ' <button type="button" class="pd-guide__go" data-goto="qty">Aller à l’étape 3</button>';
    guideEl.innerHTML = html;
    guideEl.className = "pd-guide pd-guide--" + mode;
    setTop();
  }

  /* ---------- Fenêtre d'explication ---------- */
  var modal = root.querySelector("[data-modal]"), modalCard = modal.querySelector(".pd-modal__card"), modalReturn = null, shown = {};
  function openDialog(id) {
    if (shown[id] || !modal.hidden) return;
    shown[id] = true;
    var d = DIALOGS[id];
    var tg = modal.querySelector("[data-modal-tag]");
    tg.textContent = fr(d.tag); tg.className = "pd-modal__tag" + (/Ok$/.test(id) ? " is-good" : "");
    modal.querySelector("[data-modal-t]").textContent = fr(d.title);
    var body = d.paras.map(function (p) { return "<p>" + fr(p) + "</p>"; }).join("");
    if (d.steps.length) body += '<p class="pd-modal__h">À vous de tester :</p><ol>' + d.steps.map(function (x) { return "<li>" + fr(x) + "</li>"; }).join("") + "</ol>";
    modal.querySelector("[data-modal-body]").innerHTML = body;
    modal.querySelector("[data-modal-actions]").innerHTML = d.actions.map(function (a) {
      return '<button type="button" class="pd-modal__btn' + (a[2] ? " is-primary" : "") + '" data-act="' + a[0] + '">' + fr(a[1]) + "</button>";
    }).join("");
    modalReturn = document.activeElement;
    note.hidden = true;
    modal.hidden = false;
    modal.querySelector("[data-modal-t]").focus();
  }
  function closeDialog(restore) {
    modal.hidden = true;
    if (restore !== false && modalReturn && document.contains(modalReturn)) modalReturn.focus({ preventScroll: true });
  }
  function gotoQty() { var s = q("[data-qty]"); if (s) s.closest(".b-step").scrollIntoView({ block: "center" }); }
  modal.addEventListener("click", function (e) {
    var b = e.target.closest("[data-act]");
    if (!b) { if (e.target === modal) closeDialog(); return; }
    var act = b.getAttribute("data-act");
    if (act === "close") { closeDialog(); return; }
    closeDialog(false);
    if (act === "toOk" || act === "toKo") {
      switchVersion(act === "toOk");
      if (state.tremor) gotoQty();
      if (state.keyboard) stEl.focus({ preventScroll: true });
    } else if (act === "toKbd") {
      setTremor(false); setKeyboard(true);
    }
  });

  /* ---------- Mises à jour partielles ---------- */
  function q(sel) { return stEl.querySelector(sel); }
  function syncTeas() {
    var n = state.teas.length;
    var c = q("[data-tea-count]");
    if (state.ok) {
      c.textContent = "Thés choisis : " + n + " sur 3";
      stEl.querySelectorAll('input[name="b-tea"]').forEach(function (i) { i.checked = state.teas.indexOf(i.value) > -1; });
    } else {
      c.textContent = n + "/3";
      stEl.querySelectorAll("[data-tea]").forEach(function (d) { d.classList.toggle("is-on", state.teas.indexOf(d.getAttribute("data-tea")) > -1); });
    }
  }
  function syncLevel() {
    var out = q("[data-level-out]");
    if (state.ok) {
      var r = q("#b-level"); r.value = state.level; r.setAttribute("aria-valuetext", state.level + " % de cacao, " + LEVELS[state.level]);
      out.textContent = fr(state.level + " % de cacao · " + LEVELS[state.level]);
    } else {
      var pct = (state.level - 50) / 40 * 100;
      q("[data-handle]").style.left = pct + "%"; q(".b-slk__fill").style.width = pct + "%";
      out.textContent = fr(state.level + " % · " + LEVELS[state.level]);
    }
  }
  function syncQty() { if (state.ok) q("#b-qty").value = state.qty; else q("[data-qty-n]").textContent = state.qty; }
  function syncDate() {
    var sel = state.date ? dayById(state.date) : null;
    if (state.ok) {
      stEl.querySelectorAll(".b-day:not(.is-off)").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-day") === state.date)); });
      q("[data-chosen]").textContent = sel ? "Livraison le " + sel.wd + " " + sel.n + " " + sel.month + "." : "Aucune date choisie.";
    } else {
      stEl.querySelectorAll("[data-dayk]").forEach(function (d) { d.classList.toggle("is-on", d.getAttribute("data-dayk") === state.date); });
      q("[data-expk]").textContent = state.expired ? "Créneau expiré" : "";
    }
    var t = q("[data-timer]"); t.hidden = !state.date;
    var l = q("[data-left]"); if (l) l.textContent = fmtTime(state.left);
  }

  /* ---------- Délai de réservation ---------- */
  var tick = null;
  function stopTimer() { clearInterval(tick); tick = null; }
  function startTimer(seconds) {
    stopTimer();
    state.left = seconds; state.warned = false; state.expired = false;
    var a = q("[data-timer-alert]"); if (a) a.innerHTML = "";
    syncDate();
    tick = setInterval(function () {
      state.left -= 1;
      var l = q("[data-left]"); if (l) l.textContent = fmtTime(Math.max(0, state.left));
      if (state.ok && !state.warned && state.left <= 20 && state.left > 0) {
        state.warned = true;
        var al = q("[data-timer-alert]");
        if (al) al.innerHTML = svg(IC.warn, 20) + "<span>" + fr("Il reste 20 secondes pour garder ce créneau. Besoin de plus de temps ? ") + '</span><button type="button" class="b-btn b-btn--line" data-extend>Prolonger de 10 minutes</button>';
      }
      if (state.left <= 0) {
        stopTimer();
        state.date = null; state.expired = true; state.left = 0;
        syncDate();
        var al2 = q("[data-timer-alert]");
        if (al2) al2.innerHTML = svg(IC.warn, 20) + "<span>" + fr("Le créneau a expiré : choisissez de nouveau une date.") + "</span>";
        explain(state.ok ? "good" : "bad", state.ok ? "Même quand le délai se termine, un message écrit le dit clairement. Et on avait été prévenu, avec la possibilité de prolonger." : PINS.timer.bad);
      }
    }, 1000);
  }

  /* ---------- Panier ---------- */
  var toastTimer, btnTimer;
  function updateCount() {
    stEl.querySelectorAll("[data-count]").forEach(function (n) { n.textContent = state.cart; });
    var cb = q("[data-cart-btn]"); if (cb) cb.setAttribute("aria-label", "Panier, " + cartLabel());
  }
  function announce(text) {
    if (!state.ok) return;
    var live = q("[data-live]"); live.textContent = ""; setTimeout(function () { live.textContent = fr(text + " Panier : " + cartLabel() + "."); }, 50);
    var t = q("[data-toast]"); t.textContent = "✓ " + fr(text); t.classList.add("is-on");
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove("is-on"); }, 3200);
  }
  function addCoffret(btn) {
    var miss = [];
    if (state.teas.length < 3) miss.push((3 - state.teas.length) + (3 - state.teas.length > 1 ? " thés" : " thé"));
    if (!state.date) miss.push("la date de livraison");
    var m = q("[data-add-msg]");
    if (miss.length) {
      if (state.ok) {
        m.className = "b-msg b-msg--box b-msg--err";
        m.innerHTML = svg(IC.warn, 20) + "<span>" + fr("Il manque : " + miss.join(", ") + ".") + "</span>";
        var target = state.teas.length < 3 ? stEl.querySelector('input[name="b-tea"]:not(:checked)') : stEl.querySelector(".b-day:not(.is-off)");
        if (target) target.focus();
      } else {
        m.textContent = "Coffret incomplet";
      }
      return;
    }
    state.cart += state.qty;
    updateCount();
    var d = dayById(state.date);
    var text = state.qty + (state.qty > 1 ? " coffrets ajoutés" : " coffret ajouté") + " au panier, livraison le " + d.wd + " " + d.n + " " + d.month + ".";
    if (state.ok) {
      m.className = "b-msg b-msg--box b-msg--ok";
      m.innerHTML = svg(IC.ok, 20) + "<span>" + fr(text) + "</span>";
      announce(text);
    } else {
      m.textContent = "";
    }
    btn.textContent = "Ajouté ✓";
    clearTimeout(btnTimer); btnTimer = setTimeout(function () { btn.textContent = fr("Ajouter au panier · 39 €"); }, 2400);
    stopTimer(); var tm = q("[data-timer]"); if (tm) tm.hidden = true;
    if (state.ok && state.keyboard) setTimeout(function () { openDialog("kbdOk"); }, 900);
  }

  /* ---------- Événements ---------- */
  stEl.addEventListener("click", function (e) {
    var t = e.target;
    var p = t.closest("[data-pin]");
    if (p) { var id = p.getAttribute("data-pin"); explain(state.ok ? "good" : "bad", state.ok ? PINS[id].good : PINS[id].bad, true); return; }
    var tea = t.closest("[data-tea]");
    if (tea) { toggleTea(tea.getAttribute("data-tea")); return; }
    var lv = t.closest("[data-level]");
    if (lv) { state.level = Math.max(50, Math.min(90, state.level + Number(lv.getAttribute("data-level")))); syncLevel(); return; }
    var qt = t.closest("[data-qty]");
    if (qt) { state.qty = Math.max(1, Math.min(10, state.qty + Number(qt.getAttribute("data-qty")))); syncQty(); return; }
    var day = t.closest("[data-day],[data-dayk]");
    if (day) {
      var did = day.getAttribute("data-day") || day.getAttribute("data-dayk");
      if (!dayById(did).avail) return;
      state.date = did; state.expired = false;
      startTimer(TIMER);
      return;
    }
    if (t.closest("[data-extend]")) {
      startTimer(600);
      var al = q("[data-timer-alert]"); if (al) al.innerHTML = svg(IC.ok, 20) + "<span>" + fr("Créneau prolongé de 10 minutes.") + "</span>";
      explain("good", "Le délai se prolonge d’un clic, ou d’une touche. Personne n’est pénalisé parce qu’il va lentement (WCAG 2.2.1).");
      return;
    }
    var add = t.closest("[data-add]");
    if (add) { addCoffret(add); return; }
    var qk = t.closest("[data-quick]");
    if (qk) {
      var c = CARDS.filter(function (x) { return x.id === qk.getAttribute("data-quick"); })[0];
      state.cart += 1; updateCount(); announce("Ajouté au panier : " + c.name + ".");
      return;
    }
    var bg = t.closest("[data-burger]");
    if (bg) { var nav = q(".b-nav"), open = !nav.classList.contains("is-open"); nav.classList.toggle("is-open", open); if (state.ok) bg.setAttribute("aria-expanded", String(open)); return; }
    var a = t.closest('a[href^="#"]');
    if (a) {
      e.preventDefault();
      var hid = a.getAttribute("href").slice(1), dest = hid && stEl.querySelector("#" + hid);
      if (dest) { dest.scrollIntoView({ block: "start" }); if (dest.hasAttribute("tabindex")) dest.focus({ preventScroll: true }); }
    }
  });
  function toggleTea(id) {
    var i = state.teas.indexOf(id);
    var msg = q("[data-tea-msg]");
    if (i > -1) state.teas.splice(i, 1);
    else if (state.teas.length >= 3) {
      if (state.ok) { msg.textContent = fr("3 thés maximum : décochez-en un pour en choisir un autre."); syncTeas(); }
      return;
    } else state.teas.push(id);
    if (msg) msg.textContent = "";
    syncTeas();
  }
  stEl.addEventListener("change", function (e) {
    var t = e.target;
    if (t.name === "b-tea") toggleTea(t.value);
    else if (t.id === "b-qty") { var v = parseInt(t.value, 10); state.qty = isNaN(v) ? 1 : Math.max(1, Math.min(10, v)); syncQty(); }
  });
  stEl.addEventListener("input", function (e) {
    if (e.target.id === "b-level") { state.level = Number(e.target.value); syncLevel(); }
  });

  /* curseur inaccessible : uniquement au glisser */
  var drag = null;
  stEl.addEventListener("pointerdown", function (e) {
    var hdl = e.target.closest("[data-handle]");
    if (!hdl) return;
    if (state.tremor) {
      var j = jitter(e.clientX, e.clientY);
      var under = document.elementFromPoint(j.x, j.y);
      dot(j.x, j.y);
      if (!under || !under.closest("[data-handle]")) return;
    }
    e.preventDefault();
    drag = { track: q("[data-track]") };
    hdl.setPointerCapture && hdl.setPointerCapture(e.pointerId);
  });
  stEl.addEventListener("pointermove", function (e) {
    if (!drag) return;
    var r = drag.track.getBoundingClientRect();
    var f = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    var v = 50 + Math.round(f * 40 / 5) * 5;
    if (v !== state.level) { state.level = v; syncLevel(); }
  });
  ["pointerup", "pointercancel"].forEach(function (ev) { stEl.addEventListener(ev, function () { drag = null; }); });

  /* ---------- Simulation : main qui tremble ---------- */
  function jitter(x, y) {
    var ang = Math.random() * Math.PI * 2, rad = 9 + Math.random() * 13;
    return { x: x + Math.cos(ang) * rad, y: y + Math.sin(ang) * rad };
  }
  function dot(x, y) {
    var d = document.createElement("span");
    d.className = "pd-dot"; d.style.left = x + "px"; d.style.top = y + "px";
    root.appendChild(d);
    setTimeout(function () { d.remove(); }, 700);
  }
  stEl.addEventListener("click", function (e) {
    if (!state.tremor || !e.isTrusted || e.detail === 0) return;
    if (e.target.closest(".pd-pin")) return;
    e.preventDefault(); e.stopPropagation();
    var j = jitter(e.clientX, e.clientY);
    dot(j.x, j.y);
    var el = document.elementFromPoint(j.x, j.y);
    var ver = state.ok ? "ok" : "ko";
    clickCount[ver] += 1;
    if (clickCount[ver] === 3) setTimeout(function () { openDialog(state.ok ? "tremorOk" : "tremorKo"); }, 750);
    if (!el || !stEl.contains(el)) return;
    if (el.matches("input[type=number], input[type=text], input[type=email], textarea")) el.focus();
    else el.click();
  }, true);

  /* ---------- Simulation : clavier seulement ---------- */
  var tabCount = 0, clickCount = { ok: 0, ko: 0 };
  function setKeyboard(on) {
    if (on && state.tremor) setTremor(false);
    state.keyboard = on;
    root.classList.toggle("pd--kbd", on);
    root.querySelector("[data-kbd]").setAttribute("aria-pressed", String(on));
    tabCount = 0;
    updateGuide();
    if (on) { note.hidden = true; stEl.focus({ preventScroll: true }); }
  }
  function setTremor(on) {
    if (on && state.keyboard) setKeyboard(false);
    state.tremor = on;
    root.querySelector("[data-tremor]").setAttribute("aria-pressed", String(on));
    clickCount = { ok: 0, ko: 0 };
    if (on) note.hidden = true;
    updateGuide();
  }
  function switchVersion(ok) {
    if (ok === state.ok) return;
    state.ok = ok; stopTimer(); state.date = null; state.expired = false; note.hidden = true; tabCount = 0;
    render();
  }
  document.addEventListener("keydown", function (e) {
    if (!modal.hidden) {
      if (e.key === "Escape") { e.preventDefault(); closeDialog(); return; }
      if (e.key === "Tab") {
        var f = [].slice.call(modalCard.querySelectorAll("button, [tabindex='-1']"));
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        else if (!modalCard.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
      }
      return;
    }
    if (e.key === "Escape" && state.keyboard) { setKeyboard(false); return; }
  });
  // version inaccessible au clavier : dès que le focus a dépassé les thés (ils ont été sautés), on explique
  document.addEventListener("keyup", function (e) {
    if (e.key !== "Tab" || !state.keyboard || state.ok || !modal.hidden || shown.kbdKo) return;
    var a = document.activeElement, grid = q(".b-teas");
    if (!a || !grid || !stEl.contains(a)) return;
    tabCount += 1;
    var past = grid.compareDocumentPosition(a) & Node.DOCUMENT_POSITION_FOLLOWING;
    if (past || tabCount >= 30) setTimeout(function () { openDialog("kbdKo"); }, 1400);
  });

  /* ---------- Barre ---------- */
  bar.addEventListener("click", function (e) {
    var v = e.target.closest("[data-ver]");
    if (v) { switchVersion(v.getAttribute("data-ver") === "ok"); return; }
    if (e.target.closest("[data-kbd]")) { setKeyboard(!state.keyboard); return; }
    if (e.target.closest("[data-tremor]")) { setTremor(!state.tremor); return; }
    if (e.target.closest("[data-goto]")) { gotoQty(); return; }
    var x = e.target.closest("[data-expl]");
    if (x) { state.expl = !state.expl; x.setAttribute("aria-pressed", String(state.expl)); stEl.classList.toggle("has-pins", state.expl); if (!state.expl) note.hidden = true; }
  });

  window.addEventListener("resize", setTop);
  render();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { root.classList.add("is-ready"); setTop(); });
  else root.classList.add("is-ready");
})();
