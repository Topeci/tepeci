function TEPECI_demarrer() {
  var T = window.TEPECI;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }
  function F(n) { return n.toLocaleString("fr-FR").replace(/[  ]/g, " ") + " FCFA"; }
  function prod(id) { return T.produits.filter(function (p) { return p.id === id; })[0]; }
  function im(x) { return /^https?:/.test(x) ? x : "assets/p/" + x + ".jpg"; }
  function wa(msg) { return "https://wa.me/" + T.whatsapp + "?text=" + encodeURIComponent(msg); }

  // ----- panier (stocké dans le navigateur)
  function lire() { try { return JSON.parse(localStorage.getItem("tepeci-panier") || "[]"); } catch (e) { return []; } }
  function ecrire(p) { try { localStorage.setItem("tepeci-panier", JSON.stringify(p)); } catch (e) {} majPastille(); }
  function nbArticles() { return lire().reduce(function (s, l) { return s + l.q; }, 0); }
  function majPastille() { var n = nbArticles(); $$(".pastille").forEach(function (b) { b.textContent = n; b.hidden = !n; }); }
  function ajouterQ(id, q) {
    var p = lire(), l = p.filter(function (x) { return x.id === id; })[0];
    if (l) l.q += q; else p.push({ id: id, q: q });
    ecrire(p);
  }
  // fenêtre « Choisissez la quantité » puis « Produit ajouté au panier »
  function fenetre(html) {
    var f = document.createElement("div"); f.className = "mdl-fond"; f.innerHTML = '<div class="mdl" role="dialog" aria-modal="true"><button type="button" class="x" aria-label="Fermer">×</button>' + html + "</div>";
    function fermer() { f.remove(); document.removeEventListener("keydown", esc2); }
    function esc2(e) { if (e.key === "Escape") fermer(); }
    f.addEventListener("click", function (e) { if (e.target === f || e.target.closest(".x") || e.target.closest("[data-fermer]")) fermer(); });
    document.addEventListener("keydown", esc2);
    document.body.appendChild(f); return { el: f, fermer: fermer };
  }
  function ajouter(id) {
    var x = prod(id); if (!x) return;
    var q = 1;
    var vig = '<div class="vig"><img src="' + im(x.photo) + '" alt=""></div>';
    var w = fenetre(vig + "<h3>Choisissez la quantité</h3><p class=\"pn\">" + esc(x.nom) + '</p><p class="ps">Combien d\'exemplaires souhaitez-vous ajouter ?</p>' +
      '<div class="qt"><button type="button" data-m aria-label="Moins">−</button><output>1</output><button type="button" class="plus" data-p aria-label="Plus">+</button></div>' +
      '<button type="button" class="b1" data-ok>🛒 Ajouter 1 au panier</button>');
    function maj() { $("output", w.el).textContent = q; $("[data-ok]", w.el).textContent = "🛒 Ajouter " + q + " au panier"; }
    $("[data-m]", w.el).addEventListener("click", function () { q = Math.max(1, q - 1); maj(); });
    $("[data-p]", w.el).addEventListener("click", function () { q = Math.min(20, q + 1); maj(); });
    $("[data-ok]", w.el).addEventListener("click", function () {
      ajouterQ(id, q); w.fermer();
      if (window.suivi) suivi("panier_ajout", { ids: [x.id], nom: x.nom, valeur: (x.prix || 0) * q });
      fenetre(vig + "<h3>Produit ajouté au panier ❤️</h3><p class=\"pn\">" + q + " × " + esc(x.nom) + '</p><p class="ps">Votre sélection a bien été ajoutée au panier.</p>' +
        '<a class="b1" href="panier.html">Aller au panier</a><button type="button" class="b2" data-fermer>Continuer mes achats</button>');
    });
  }
  function toast(t) {
    var el = $(".toast"); if (!el) { el = document.createElement("div"); el.className = "toast"; el.setAttribute("role", "status"); document.body.appendChild(el); }
    el.innerHTML = esc(t) + ' · <a href="panier.html">Voir le panier</a>'; el.classList.add("on");
    clearTimeout(el._t); el._t = setTimeout(function () { el.classList.remove("on"); }, 2600);
  }

  // ----- cartes produit
  var COEUR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>';
  function carte(p) {
    var badge = p.ancien && p.prix ? '<span class="remise">-' + Math.round(100 - p.prix * 100 / p.ancien) + '%</span>' : (p.nouveau ? '<span class="nouv">NOUVEAU</span>' : "");
    var prix = p.prix ? (p.ancien ? '<b class="r">' + F(p.prix) + '</b><s>' + F(p.ancien) + '</s>' : '<b>' + (p.prixDes ? '<small style="font-size:12px;font-weight:700;color:var(--douce)">dès </small>' : '') + F(p.prix) + '</b>') : '<b class="vide">Prix sur demande</b>';
    return '<article class="card"><div class="img"' + (p.photos && p.photos.length > 1 ? ' data-photos="' + p.photos.join(",") + '" data-i="0" role="button" tabindex="0" aria-label="Photo suivante"' : '') + '><img class="' + (p.fit === "contain" ? "contain" : "") + '" src="' + im(p.photo) + '" alt="' + esc(p.nom) + '" loading="lazy">' + badge + (p.photos && p.photos.length > 1 ? '<span class="dots">' + p.photos.map(function (x, i) { return '<i' + (i ? '' : ' class="on"') + '></i>'; }).join("") + '</span>' : '') + '</div>' +
      '<div class="body"><div class="marque">' + esc(p.marque) + '</div><h3 class="nom"><a href="produit.html?id=' + p.id + '">' + esc(p.nom) + '</a></h3>' + (p.spec ? '<p class="spec">' + esc(p.spec) + '</p>' : '') + '<div class="stock">● En stock</div>' +
      '<div class="prix">' + prix + '</div><a class="fiche-l" href="produit.html?id=' + p.id + '">Voir la fiche</a><button type="button" class="ajout" data-ajout="' + p.id + '">Ajouter au panier</button></div></article>';
  }

  // grilles : data-cat="tablettes" (+ data-limite)
  $$("[data-cat]").forEach(function (g) {
    var cat = g.getAttribute("data-cat"), lim = +g.getAttribute("data-limite") || 0, filtre = "Tous", tri = "nouv";
    var tous = T.produits.filter(function (p) { return p.cat === cat; });
    var compte = $("[data-compte]");
    if (!lim) {
      var qs = new URLSearchParams(location.search), qf = qs.get("f"), qm = qs.get("m");
      if (qm) { tous = tous.filter(function (p) { return p.marque === qm; }); var h = $(".titre h1"); if (h) h.textContent = "Tablettes " + qm; }
      if (qf && $$("[data-filtre]").some(function (x) { return x.getAttribute("data-filtre") === qf; })) {
        filtre = qf;
        $$("[data-filtre]").forEach(function (x) { x.setAttribute("aria-pressed", x.getAttribute("data-filtre") === qf ? "true" : "false"); });
        var on = qf === "Enfant" ? "tablettes.html?f=Enfant" : (qf === "Ado & adulte" ? "tablettes.html?f=Ado%20%26%20adulte" : "");
        $$(".nav a").forEach(function (a) { if (on && a.getAttribute("href") === on) { a.classList.add("on"); a.setAttribute("aria-current", "page"); } });
      }
    }
    function rendre() {
      var l = tous.filter(function (p) { return filtre === "Tous" || p.tags.indexOf(filtre) !== -1; });
      l = l.slice().sort(function (a, b) {
        if (tri === "asc") return (a.prix || 1e12) - (b.prix || 1e12);
        if (tri === "desc") return (b.prix || 0) - (a.prix || 0);
        return (b.nouveau ? 1 : 0) - (a.nouveau ? 1 : 0);
      });
      if (lim) l = l.slice(0, lim);
      g.innerHTML = l.length ? l.map(carte).join("") : '<p class="vide-liste">Bientôt disponible. Écris-nous sur WhatsApp pour connaître les arrivages.</p>';
      if (compte) compte.textContent = l.length + (l.length > 1 ? " articles" : " article");
    }
    $$("[data-filtre]").forEach(function (b) {
      b.addEventListener("click", function () {
        filtre = b.getAttribute("data-filtre");
        $$("[data-filtre]").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        rendre();
      });
    });
    var s = $("#tri"); if (s) s.addEventListener("change", function () { tri = s.value; rendre(); });
    rendre();
  });
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-ajout]"); if (b) ajouter(b.getAttribute("data-ajout"));
    var g = e.target.closest("[data-photos]");
    if (g) { var l = g.getAttribute("data-photos").split(","), i = (+g.getAttribute("data-i") + 1) % l.length; g.setAttribute("data-i", i);
      g.querySelector("img").src = im(l[i]); g.querySelectorAll(".dots i").forEach(function (d, k) { d.className = k === i ? "on" : ""; }); }
  });

  // sélection par identifiants : data-ids="a,b,c"
  // sélection au hasard, toutes catégories mélangées (une de chaque catégorie à tour de rôle)
  function melange(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function auHasard(n) {
    var parCat = {}, cats = [];
    melange(T.produits.filter(function (p) { return p.prix && p.photo && p.cat !== "mardi-gras"; })).forEach(function (p) { if (!parCat[p.cat]) { parCat[p.cat] = []; cats.push(p.cat); } parCat[p.cat].push(p); });
    cats = melange(cats); var r = [], k = 0;
    while (r.length < n && cats.some(function (c) { return parCat[c].length; })) { var c = cats[k++ % cats.length]; if (parCat[c].length) r.push(parCat[c].shift()); }
    return r;
  }
  $$("[data-ids]").forEach(function (g) {
    var n = +g.getAttribute("data-hasard");
    if (n) { var h = auHasard(n); if (h.length >= Math.min(n, 4)) { g.innerHTML = h.map(carte).join(""); return; } }
    g.innerHTML = g.getAttribute("data-ids").split(",").map(prod).filter(Boolean).map(carte).join("");
  });

  // recherche
  $$("[data-recherche]").forEach(function (f) { f.addEventListener("submit", function (e) {
    e.preventDefault(); var q = f.q.value.trim().toLowerCase(); if (!q) return;
    var r = T.produits.filter(function (p) { return (p.nom + " " + (p.spec||"") + " " + p.marque + " " + p.cat + " " + p.tags.join(" ")).toLowerCase().indexOf(q) !== -1; });
    var m = $("main"); m.innerHTML = '<div class="wrap"><div class="ariane"><a href="index.html">Accueil</a> › Recherche</div><div class="titre"><h1>« ' + esc(q) + ' »</h1><span>' + r.length + ' résultat(s)</span></div><div class="grid" style="margin-top:20px">' + (r.length ? r.map(carte).join("") : '<p class="vide-liste">Aucun résultat. Écris-nous sur WhatsApp, on l\'a peut-être en stock.</p>') + '</div></div>';
  }); });

  // menu mobile
  var burger = $(".burger"), nav = $(".nav");
  if (burger) burger.addEventListener("click", function () { var o = nav.classList.toggle("ouvert"); burger.setAttribute("aria-expanded", o); });

  // liens WhatsApp simples
  $$("[data-wa]").forEach(function (a) { a.href = wa(a.getAttribute("data-wa")); a.target = "_blank"; a.rel = "noopener"; });

  // ----- page panier
  var zone = $("#panier");
  if (zone) {
    var sel = $("#commune");
    T.livraison.abidjan.forEach(function (c) { var o = document.createElement("option"); o.value = c[0]; o.textContent = c[0] + " – " + F(c[1]); sel.appendChild(o); });
    function frais() {
      var mode = ($("input[name=mode]:checked") || {}).value;
      if (mode === "abidjan") { var c = T.livraison.abidjan.filter(function (x) { return x[0] === sel.value; })[0]; return c ? { m: c[1], txt: "Abidjan – " + c[0] } : null; }
      if (mode === "interieur") return { m: T.livraison.interieurParArticle * nbArticles(), txt: "Intérieur du pays (" + T.livraison.interieurParArticle.toLocaleString("fr-FR") + " F × " + nbArticles() + " article(s))" };
      return null;
    }
    function rendrePanier() {
      var p = lire();
      $("#vide").hidden = !!p.length; $("#plein").hidden = !p.length;
      $("#lignes").innerHTML = p.map(function (l) {
        var x = prod(l.id); if (!x) return "";
        return '<div class="ligne"><img src="' + im(x.photo) + '" alt=""><div class="l-info"><b>' + esc(x.nom) + '</b><span>' + (x.prix ? F(x.prix) : "Prix sur demande") + '</span>' +
          '<div class="qte"><button type="button" data-moins="' + l.id + '" aria-label="Retirer un">−</button><span>' + l.q + '</span><button type="button" data-plus="' + l.id + '" aria-label="Ajouter un">+</button><button type="button" class="suppr" data-suppr="' + l.id + '">Supprimer</button></div></div>' +
          '<b class="l-total">' + (x.prix ? F(x.prix * l.q) : "—") + '</b></div>';
      }).join("");
      var sous = 0, inconnu = false;
      p.forEach(function (l) { var x = prod(l.id); if (x && x.prix) sous += x.prix * l.q; else inconnu = true; });
      var fr = frais();
      $("#st").textContent = inconnu ? (sous ? F(sous) + " + prix à confirmer" : "Prix confirmé par téléphone") : F(sous);
      $("#liv").textContent = fr ? F(fr.m) : "À choisir";
      if ($("#nb")) $("#nb").textContent = nbArticles();
      var bv = $("#b-valider"); if (bv) bv.setAttribute("aria-disabled", fr ? "false" : "true");
      $("#tot").textContent = fr && !inconnu ? F(sous + fr.m) : (fr ? (sous ? F(sous + fr.m) + " + articles à confirmer" : "Confirmé par téléphone") : "—");
      $("#bloc-commune").hidden = ($("input[name=mode]:checked") || {}).value !== "abidjan";
    }
    zone.addEventListener("click", function (e) {
      var t = e.target, p = lire(), id;
      if ((id = t.getAttribute("data-plus"))) p.forEach(function (l) { if (l.id === id) l.q++; });
      else if ((id = t.getAttribute("data-moins"))) p.forEach(function (l) { if (l.id === id) l.q = Math.max(1, l.q - 1); });
      else if ((id = t.getAttribute("data-suppr"))) p = p.filter(function (l) { return l.id !== id; });
      else return;
      ecrire(p); rendrePanier();
    });
    zone.addEventListener("change", rendrePanier);
    $("#commande").addEventListener("submit", function (e) {
      e.preventDefault();
      var err = $("#erreur"), fr = frais(), d = {}, bouton = $("#b-valider");
      ["nom", "prenom", "email", "tel", "ville", "repere"].forEach(function (k) { var el = $("#" + k); d[k] = el ? el.value.trim() : ""; });
      function stop(t, champ) { err.textContent = t; err.hidden = false; if (champ && $("#" + champ)) $("#" + champ).focus(); }
      if (!fr) return stop("Choisissez un mode de livraison" + (($("input[name=mode]:checked") || {}).value === "abidjan" ? " et votre commune" : "") + " pour valider la commande.");
      if (!d.nom) return stop("Indiquez votre nom.", "nom");
      if (!d.prenom) return stop("Indiquez votre prénom.", "prenom");
      if (d.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email)) return stop("L'adresse e-mail n'est pas valide.", "email");
      if (d.tel.replace(/\D/g, "").length < 8) return stop("Indiquez un numéro de téléphone valide.", "tel");
      if (!d.ville) return stop("Indiquez votre ville ou votre quartier.", "ville");
      if (!$("#cgv").checked) return stop("Merci d'accepter les conditions générales de vente.");
      err.hidden = true;
      var mode = ($("input[name=mode]:checked") || {}).value;
      var p = lire(), lignes = p.map(function (l) { var x = prod(l.id); return l.q + " × " + x.nom + (x.prix ? " (" + F(x.prix * l.q) + ")" : " (prix à confirmer)"); });
      var total = $("#tot").textContent, S = T.supabase;
      var valeurCmd = p.reduce(function (s2, l) { var x = prod(l.id); return s2 + (x && x.prix ? x.prix * l.q : 0); }, 0);
      var suiviCmd = { ids: p.map(function (l) { return l.id; }), nb: nbArticles(), valeur: valeurCmd };
      if (window.suivi) suivi("commande_debut", suiviCmd);
      bouton.disabled = true; bouton.textContent = "Envoi en cours…";
      var payload = { nom: d.nom, prenom: d.prenom, email: d.email, tel: d.tel, ville: d.ville, repere: d.repere, mode: mode,
        commune: mode === "abidjan" ? $("#commune").value : null, cgv: true,
        offres_whatsapp: $("#opt-wa").checked, offres_email: $("#opt-mail").checked,
        articles: p.map(function (l) { return { id: l.id, q: l.q }; }) };
      // les mails (équipe + client) partent automatiquement du serveur (Supabase + Resend)
      function mail() { return Promise.resolve(); }
      function fin(num) {
        if (window.suivi) suivi("commande", Object.assign({ num: num ? String(num) : "" }, suiviCmd));
        ecrire([]);
        ["#commande", "#vide", ".intro-panier", "#panier .titre", "#panier .retour"].forEach(function (q) { var e = $(q); if (e) { e.hidden = true; e.style.display = "none"; } });
        $("#merci").hidden = false;
        $("#merci [data-num]").textContent = num ? "Commande n° " + num : "";
        if (d.email) $("#merci [data-mailconf]").hidden = false;
        window.scrollTo(0, 0);
      }
      function echec(t) { bouton.disabled = false; bouton.textContent = "Valider la commande"; stop(t || "La commande n'a pas pu être envoyée. Réessayez, ou écrivez-nous sur WhatsApp au 07 08 43 27 74."); }
      if (!S || !window.fetch) { mail(null); return fin(null); }
      fetch(S.url + "/rest/v1/rpc/passer_commande", { method: "POST", headers: { apikey: S.key, "Content-Type": "application/json" }, body: JSON.stringify({ p: payload }) })
        .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
        .then(function (r) {
          if (!r.ok) return echec(r.j && r.j.message && /Trop de commandes|invalide|Commune|Panier|introuvables/.test(r.j.message) ? r.j.message : null);
          mail(r.j); fin(r.j);
        })
        .catch(function () { mail(null).then(function () { fin(null); }); });
    });
    rendrePanier();
  }

  // marques : flèches du carrousel
  $$("[data-fl]").forEach(function (b) { b.addEventListener("click", function () {
    var r = $(".marques .rail"); r.scrollBy({ left: (+b.getAttribute("data-fl")) * r.clientWidth * 0.8, behavior: "smooth" }); }); });

  // bons plans WhatsApp
  var nl = $("#bons-plans");
  if (nl) nl.addEventListener("submit", function (e) {
    e.preventDefault(); var n = nl.querySelector("input").value.trim();
    window.open(wa("Bonjour Ivoire Jouet, je veux recevoir vos bons plans sur WhatsApp. Mon numéro : " + n), "_blank", "noopener");
  });

  // ----- Awa, l'assistante (réponses toutes prêtes + relais WhatsApp)
  var awa, fil;
  function lien(p) { return '<a href="#" data-voir="' + p.id + '">' + esc(p.nom) + '</a>' + (p.prix ? " – " + (p.prixDes ? "dès " : "") + F(p.prix) : ""); }
  function dire(h, choix) {
    var m = document.createElement("div"); m.className = "m a"; m.innerHTML = h; fil.appendChild(m);
    if (choix) { var c = document.createElement("div"); c.className = "ch"; c.innerHTML = choix; fil.appendChild(c); }
    fil.scrollTop = fil.scrollHeight;
  }
  function moi(t) { var m = document.createElement("div"); m.className = "m u"; m.textContent = t; fil.appendChild(m); }
  var MENU = '<button data-r="age">Quelle tablette pour mon enfant ?</button><button data-r="livraison">Livraison et paiement</button><button data-r="sav">Garantie / SAV</button><button data-r="suivi">Suivre ma commande</button><button data-r="mg">Tenues de Mardi Gras</button>';
  var WA = function (t) { return '<a class="g" href="' + wa(t) + '" target="_blank" rel="noopener">Parler à un conseiller sur WhatsApp</a>'; };
  var R = {
    menu: function () { dire("Je peux vous aider pour :", MENU); },
    age: function () { dire("Quel âge a votre enfant ?", '<button data-r="a1">3 à 6 ans</button><button data-r="a2">7 à 12 ans</button><button data-r="a3">13 ans et +</button>'); },
    a1: function () { reco(["lt-a88","fltbry-f300","lt-e2"], "Pour les petits, je conseille une tablette 7 pouces avec coque à poignées et contrôle parental :"); },
    a2: function () { reco(["boat-b704","lt-e2","discover-ivery-80"], "De 7 à 12 ans, une tablette solide avec Play Store et jeux éducatifs :"); },
    a3: function () { reco(["lt-i17-pro-max","discover-ivery-80"], "Pour un ado, une grande tablette avec clavier, pratique pour l'école :"); },
    livraison: function () {
      dire("Nous livrons <b>partout en Côte d'Ivoire</b> et vous payez <b>à la livraison</b>.<br>À Abidjan : de 1 000 à 3 000 FCFA selon la commune (Cocody 1 000, Yopougon 2 000…).<br>Intérieur du pays : envoi par car, 2 000 FCFA par article.<br><a href=\"livraison.html\">Voir tous les tarifs</a>", '<button data-r="menu">Autre question</button>' + WA("Bonjour Ivoire Jouet, j'ai une question sur la livraison."));
    },
    sav: function () { dire("Un souci avec un produit ? Envoyez-nous une photo ou une courte vidéo du problème sur WhatsApp, avec l'article acheté : un conseiller vous dit quoi faire.", WA("Bonjour Ivoire Jouet, j'ai un souci avec un produit acheté chez vous : ") + '<button data-r="menu">Autre question</button>'); },
    suivi: function () { dire("Après votre commande, on vous appelle pour fixer le jour de livraison. Pour savoir où en est votre colis, écrivez-nous avec votre nom :", WA("Bonjour Ivoire Jouet, je voudrais suivre ma commande. Mon nom : ") + '<button data-r="menu">Autre question</button>'); },
    mg: function () { dire("Nous avons des tenues pilote, hôtesse, docteur, infirmière, gendarme, chantier, robes et super-héros. <a href=\"mardi-gras.html\">Voir les tenues</a>. Pour la taille, dites-nous l'âge de l'enfant sur WhatsApp.", WA("Bonjour Ivoire Jouet, je cherche une tenue de Mardi Gras pour un enfant de  ans.") + '<button data-r="menu">Autre question</button>'); }
  };
  function reco(ids, t) {
    dire(t + "<br>" + ids.map(prod).filter(Boolean).map(function (p) { return "• " + lien(p); }).join("<br>"), '<a href="tablettes.html">Toutes les tablettes</a>' + WA("Bonjour Ivoire Jouet, j'aimerais un conseil pour choisir une tablette.") + '<button data-r="menu">Autre question</button>');
  }
  function ouvrir(sujet) {
    if (!awa) {
      awa = document.createElement("div"); awa.className = "awa"; awa.setAttribute("role", "dialog"); awa.setAttribute("aria-label", "Assistante Awa");
      awa.innerHTML = '<header><span class="av">A</span><div><b>Awa · Ivoire Jouet</b><small>Assistante · un conseiller prend le relais sur WhatsApp</small></div><button type="button" aria-label="Fermer">×</button></header><div class="fil" aria-live="polite"></div><form><input placeholder="Écrivez votre question…" aria-label="Votre question"><button type="submit">Envoyer</button></form>';
      document.body.appendChild(awa); fil = $(".fil", awa);
      $("header button", awa).addEventListener("click", function () { awa.hidden = true; });
      awa.addEventListener("click", function (e) {
        var b = e.target.closest("[data-r]"); if (b) { moi(b.textContent); R[b.getAttribute("data-r")](); return; }
        var v = e.target.closest("[data-voir]"); if (v) { e.preventDefault(); var p = prod(v.getAttribute("data-voir"));  location.href = "produit.html?id=" + encodeURIComponent(p.id); return; var _ = + encodeURIComponent(p.id); }
      });
      $("form", awa).addEventListener("submit", function (e) {
        e.preventDefault(); var i = $("input", awa), t = i.value.trim(); if (!t) return; moi(t); i.value = ""; var q = t.toLowerCase();
        if (/livr|frais|commune|abidjan|payer|paie|paiement|prix de livraison/.test(q)) R.livraison();
        else if (/garantie|sav|panne|cass|marche pas|souci|problème|probleme|répar|repar/.test(q)) R.sav();
        else if (/suivi|suivre|commande|colis|quand/.test(q)) R.suivi();
        else if (/mardi|tenue|déguis|deguis|carnaval|costume/.test(q)) R.mg();
        else if (/ans|âge|age|enfant|bébé|bebe|ado|tablette|choisir|conseil/.test(q)) R.age();
        else dire("Je transmets votre question à un conseiller : il vous répond sur WhatsApp.", '<a class="g" href="' + wa("Bonjour Ivoire Jouet, " + t) + '" target="_blank" rel="noopener">Envoyer sur WhatsApp</a><button data-r="menu">Autre question</button>');
      });
      dire("Bonjour 👋 Je suis Awa, l'assistante Ivoire Jouet. Je vous aide à choisir une tablette, et je réponds sur la livraison et le SAV.", MENU);
    }
    awa.hidden = false;
    if (sujet && R[sujet]) { moi({age:"Quelle tablette pour mon enfant ?",livraison:"Livraison et paiement",sav:"Garantie / SAV",suivi:"Suivre ma commande"}[sujet] || ""); R[sujet](); }
  }
  $$("[data-awa]").forEach(function (b) { b.addEventListener("click", function () {
    if (awa && !awa.hidden && b.classList.contains("awa-btn")) { awa.hidden = true; return; }
    ouvrir(b.getAttribute("data-awa")); }); });

  // ?q=identifiant : affiche le produit en tête
  var qid = new URLSearchParams(location.search).get("q");
  if (qid && prod(qid)) { var gg = $("[data-cat]"); if (gg && !gg.getAttribute("data-limite")) { var c = document.createElement("div"); c.innerHTML = carte(prod(qid)); var el = c.firstChild; el.style.outline = "3px solid var(--orange)"; gg.insertBefore(el, gg.firstChild); } }

  // ----- fiche produit (produit.html?id=...)
  var fz = $("#fiche");
  if (fz) {
    var fp = prod(new URLSearchParams(location.search).get("id"));
    if (!fp) { fz.innerHTML = '<p class="vide-liste">Produit introuvable. <a href="index.html" style="color:var(--bleu)">Retour à l\'accueil</a></p>'; }
    else {
      var CATN = { tablettes: "Tablettes", "mardi-gras": "Tenues de Mardi Gras", jouets: "Jeux et jouets", accessoires: "Montres et accessoires", "jeux-video": "Jeux vidéo", culture: "Jouets culturels ivoiriens" };
      document.title = fp.nom + " – Ivoire Jouet";
      if (window.suivi) suivi("produit", { ids: [fp.id], nom: fp.nom, valeur: fp.prix || 0 });
      var ph = fp.photos || [fp.photo];
      var pts = (fp.spec || "").split(" · ").filter(Boolean);
      var px = fp.prix ? '<b>' + (fp.prixDes ? '<small>dès </small>' : '') + F(fp.prix) + '</b>' : '<b class="vide">Prix sur demande</b>';
      fz.innerHTML = '<div class="ariane"><a href="index.html">Accueil</a> › <a href="' + fp.cat + '.html">' + CATN[fp.cat] + '</a> › ' + esc(fp.marque) + '</div>' +
        '<div class="fiche"><div class="galerie"><div class="grande"><img src="' + im(ph[0]) + '" alt="' + esc(fp.nom) + '"></div>' +
        (ph.length > 1 ? '<div class="vignettes">' + ph.map(function (x, i) { return '<button type="button" data-vg="' + i + '"' + (i ? '' : ' class="on"') + '><img src="' + im(x) + '" alt=""></button>'; }).join("") + '</div>' : '') + '</div>' +
        '<div class="infos"><div class="marque">' + esc(fp.marque) + '</div><h1>' + esc(fp.nom) + '</h1><div class="stock">● En stock</div><div class="prix">' + px + '</div>' +
        '<button type="button" class="ajout" data-ajout="' + fp.id + '">Ajouter au panier</button>' +
        '<a class="wa-fiche" href="' + wa("Bonjour Ivoire Jouet, je suis intéressé(e) par : " + fp.nom + (fp.prix ? " (" + F(fp.prix) + ")" : "")) + '" target="_blank" rel="noopener">Commander ou poser une question sur WhatsApp</a>' +
        (fp.desc ? '<p class="desc">' + esc(fp.desc) + '</p>' : '') + '<ul class="plus"><li>🚚 Livraison partout en Côte d\'Ivoire</li><li>💵 Paiement à la livraison</li><li>📞 Appel de confirmation avant livraison</li></ul></div></div>' +
        (pts.length ? '<section class="carac"><h2>Caractéristiques</h2><table>' + [["Marque", fp.marque], ["Catégorie", CATN[fp.cat]]].concat(pts.map(function (t) { var m = t.match(/^(Écran|Coloris|Couleurs|Batterie|Âge|Dimensions|Poids|Piles|Matière)\s*:?\s*(.*)$/i); return m && m[2] ? [m[1].charAt(0).toUpperCase() + m[1].slice(1), m[2]] : ["", t]; })).map(function (r) { return r[0] ? '<tr><th>' + esc(r[0]) + '</th><td>' + esc(r[1]) + '</td></tr>' : '<tr><td colspan="2">✔ ' + esc(r[1]) + '</td></tr>'; }).join("") + '</table></section>' : '') +
        '<section class="bloc"><h2>Vous aimerez aussi</h2><div class="grid" style="margin-top:24px">' + T.produits.filter(function (x) { return x.cat === fp.cat && x.id !== fp.id && x.prix; }).slice(0, 4).map(carte).join("") + '</div></section>';
      fz.addEventListener("click", function (e) {
        var b = e.target.closest("[data-vg]"); if (!b) return;
        $(".grande img", fz).src = im(ph[+b.getAttribute("data-vg")]);
        $$("[data-vg]", fz).forEach(function (x) { x.className = x === b ? "on" : ""; });
      });
    }
  }

  // diaporama : les articles du site défilent
  $$("[data-diapo]").forEach(function (d) {
    var piste = $(".dia-piste", d), liste = auHasard(12), i = 0, pause = false, btn = $("[data-dp]", d);
    if (!liste.length) return;
    piste.innerHTML = liste.map(function (p, k) {
      return '<a class="dia' + (k ? '' : ' on') + '" href="produit.html?id=' + p.id + '"' + (k ? ' tabindex="-1" aria-hidden="true"' : '') + '><span class="dia-img"><img src="' + im(p.photo) + '" alt="" loading="' + (k < 2 ? 'eager' : 'lazy') + '"></span>' +
        '<span class="dia-txt"><small>' + esc(({ tablettes: "Tablettes", "mardi-gras": "Mardi Gras", jouets: "Jouets", accessoires: "Montres et accessoires", "jeux-video": "Jeux vidéo", culture: "Jouets culturels" })[p.cat] || "") + '</small><b>' + esc(p.nom) + '</b><em>' + (p.prixDes ? 'dès ' : '') + F(p.prix) + '</em></span></a>';
    }).join("");
    var els = $$(".dia", piste);
    function montre(n) { els[i].className = "dia"; els[i].setAttribute("tabindex", "-1"); els[i].setAttribute("aria-hidden", "true"); i = (n + els.length) % els.length; els[i].className = "dia on"; els[i].removeAttribute("tabindex"); els[i].removeAttribute("aria-hidden"); }
    var reduit = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduit) pause = true;
    setInterval(function () { if (!pause && !document.hidden) montre(i + 1); }, 3200);
    function icone() { btn.innerHTML = pause ? '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>' : '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>'; btn.setAttribute("aria-label", pause ? "Relancer le défilement" : "Mettre le défilement en pause"); }
    btn.addEventListener("click", function () { pause = !pause; icone(); }); icone();
    d.addEventListener("mouseenter", function () { d._p = pause; pause = true; }); d.addEventListener("mouseleave", function () { pause = d._p || false; });
  });

  // vidéo : pause / lecture
  $$("[data-vp]").forEach(function (b) { b.addEventListener("click", function () {
    var v = b.parentNode.querySelector("video"); if (v.paused) { v.play(); b.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>'; b.setAttribute("aria-label", "Mettre la vidéo en pause"); }
    else { v.pause(); b.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>'; b.setAttribute("aria-label", "Lire la vidéo"); } }); });
  majPastille();
}

// Chargement des produits depuis la base Ivoire Jouet (sinon : catalogue intégré)
(function () {
  var T = window.TEPECI, S = T && T.supabase, lance = false;
  function go() { if (lance) return; lance = true; TEPECI_demarrer(); }
  if (!S || !window.fetch) return go();
  var minuteur = setTimeout(go, 3500);
  fetch(S.url + "/rest/v1/produits?select=id,cat,marque,nom,spec,descr,prix,prix_des,ancien,photo,photos,tags,nouveau&actif=eq.true&order=ordre.asc,created_at.asc", { headers: { apikey: S.key } })
    .then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
    .then(function (rows) {
      if (lance || !rows || !rows.length) return;
      T.produits = rows.map(function (p) { return { id: p.id, cat: p.cat, marque: p.marque, nom: p.nom, spec: p.spec || "", desc: p.descr || null, prix: p.prix, prixDes: p.prix_des, ancien: p.ancien, photo: p.photo, photos: p.photos && p.photos.length ? p.photos : [p.photo], fit: "contain", nouveau: p.nouveau, tags: p.tags || [] }; });
      clearTimeout(minuteur); go();
    })
    .catch(function () { clearTimeout(minuteur); go(); });
})();
