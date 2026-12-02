(function () {
  var T = window.TEPECI;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }
  function F(n) { return n.toLocaleString("fr-FR").replace(/[  ]/g, " ") + " FCFA"; }
  function prod(id) { return T.produits.filter(function (p) { return p.id === id; })[0]; }
  function wa(msg) { return "https://wa.me/" + T.whatsapp + "?text=" + encodeURIComponent(msg); }

  // ----- panier (stocké dans le navigateur)
  function lire() { try { return JSON.parse(localStorage.getItem("tepeci-panier") || "[]"); } catch (e) { return []; } }
  function ecrire(p) { try { localStorage.setItem("tepeci-panier", JSON.stringify(p)); } catch (e) {} majPastille(); }
  function nbArticles() { return lire().reduce(function (s, l) { return s + l.q; }, 0); }
  function majPastille() { var n = nbArticles(); $$(".pastille").forEach(function (b) { b.textContent = n; b.hidden = !n; }); }
  function ajouter(id) {
    var p = lire(), l = p.filter(function (x) { return x.id === id; })[0];
    if (l) l.q++; else p.push({ id: id, q: 1 });
    ecrire(p); toast("Ajouté au panier");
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
    return '<article class="card"><div class="img"' + (p.photos ? ' data-photos="' + p.photos.join(",") + '" data-i="0" role="button" tabindex="0" aria-label="Photo suivante"' : '') + '><img class="' + (p.fit === "contain" ? "contain" : "") + '" src="assets/p/' + p.photo + '.jpg" alt="' + esc(p.nom) + '" loading="lazy">' + badge + (p.photos ? '<span class="dots">' + p.photos.map(function (x, i) { return '<i' + (i ? '' : ' class="on"') + '></i>'; }).join("") + '</span>' : '') + '</div>' +
      '<div class="body"><div class="marque">' + esc(p.marque) + '</div><h3 class="nom">' + esc(p.nom) + '</h3>' + (p.spec ? '<p class="spec">' + esc(p.spec) + '</p>' : '') + '<div class="stock">● En stock</div>' +
      '<div class="prix">' + prix + '</div><button type="button" class="ajout" data-ajout="' + p.id + '">Ajouter au panier</button></div></article>';
  }

  // grilles : data-cat="tablettes" (+ data-limite)
  $$("[data-cat]").forEach(function (g) {
    var cat = g.getAttribute("data-cat"), lim = +g.getAttribute("data-limite") || 0, filtre = "Tous", tri = "nouv";
    var tous = T.produits.filter(function (p) { return p.cat === cat; });
    var compte = $("[data-compte]");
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
      g.querySelector("img").src = "assets/p/" + l[i] + ".jpg"; g.querySelectorAll(".dots i").forEach(function (d, k) { d.className = k === i ? "on" : ""; }); }
  });

  // recherche
  var f = $("#recherche");
  if (f) f.addEventListener("submit", function (e) {
    e.preventDefault(); var q = $("#q").value.trim().toLowerCase(); if (!q) return;
    var r = T.produits.filter(function (p) { return (p.nom + " " + (p.spec||"") + " " + p.marque + " " + p.cat + " " + p.tags.join(" ")).toLowerCase().indexOf(q) !== -1; });
    var m = $("main"); m.innerHTML = '<div class="wrap"><div class="ariane"><a href="index.html">Accueil</a> › Recherche</div><div class="titre"><h1>« ' + esc(q) + ' »</h1><span>' + r.length + ' résultat(s)</span></div><div class="grid" style="margin-top:20px">' + (r.length ? r.map(carte).join("") : '<p class="vide-liste">Aucun résultat. Écris-nous sur WhatsApp, on l\'a peut-être en stock.</p>') + '</div></div>';
  });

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
        return '<div class="ligne"><img src="assets/p/' + x.photo + '.jpg" alt=""><div class="l-info"><b>' + esc(x.nom) + '</b><span>' + (x.prix ? F(x.prix) : "Prix sur demande") + '</span>' +
          '<div class="qte"><button type="button" data-moins="' + l.id + '" aria-label="Retirer un">−</button><span>' + l.q + '</span><button type="button" data-plus="' + l.id + '" aria-label="Ajouter un">+</button><button type="button" class="suppr" data-suppr="' + l.id + '">Supprimer</button></div></div>' +
          '<b class="l-total">' + (x.prix ? F(x.prix * l.q) : "—") + '</b></div>';
      }).join("");
      var sous = 0, inconnu = false;
      p.forEach(function (l) { var x = prod(l.id); if (x && x.prix) sous += x.prix * l.q; else inconnu = true; });
      var fr = frais();
      $("#st").textContent = inconnu ? (sous ? F(sous) + " + prix à confirmer" : "Prix confirmé par téléphone") : F(sous);
      $("#liv").textContent = fr ? F(fr.m) : "Choisis la livraison";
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
      var err = $("#erreur"), fr = frais(), d = {};
      ["nom", "tel", "ville", "repere"].forEach(function (k) { d[k] = $("#" + k).value.trim(); });
      if (!d.nom || d.tel.replace(/\D/g, "").length < 8) { err.textContent = "Indique ton nom et un numéro de téléphone valide."; err.hidden = false; return; }
      if (!fr) { err.textContent = "Choisis le mode de livraison" + (($("input[name=mode]:checked") || {}).value === "abidjan" ? " et ta commune." : "."); err.hidden = false; return; }
      err.hidden = true;
      var p = lire(), lignes = p.map(function (l) { var x = prod(l.id); return "• " + l.q + " × " + x.nom + (x.prix ? " (" + F(x.prix * l.q) + ")" : " (prix à confirmer)"); });
      var msg = "Bonjour TEPECI, voici ma commande :\n" + lignes.join("\n") +
        "\n\nLivraison : " + fr.txt + " – " + F(fr.m) +
        "\nTotal : " + $("#tot").textContent +
        "\n\nNom : " + d.nom + "\nTéléphone : " + d.tel + (d.ville ? "\nVille / quartier : " + d.ville : "") + (d.repere ? "\nRepère : " + d.repere : "") +
        "\n\nPaiement à la livraison.";
      window.open(wa(msg), "_blank", "noopener");
      $("#merci").hidden = false; $("#plein").hidden = true;
      ecrire([]);
    });
    rendrePanier();
  }
  majPastille();
})();
