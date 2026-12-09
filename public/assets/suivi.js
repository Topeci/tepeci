// Suivi des visites et des commandes pour la publicité
// Pixel Meta (Facebook / Instagram) + balise Google Ads
(function () {
  var PIXEL_META = "1839994960599588";
  var GOOGLE_ANALYTICS = "G-P3J6XPN1XM"; // Google Analytics 4 (propriété ivoirejouet.com)
  var GOOGLE_ADS = ""; // ex. "AW-123456789" : seulement si un jour on fait de la pub Google
  var DEVISE = "XOF";

  // ----- Pixel Meta
  !function (f, b, e, v, n, t, s) {
    if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
    if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = [];
    t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
  }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
  fbq("init", PIXEL_META);
  fbq("track", "PageView");

  // ----- Balise Google (gtag) : Google Analytics, et Google Ads si renseigné
  var idsGoogle = [GOOGLE_ANALYTICS, GOOGLE_ADS].filter(Boolean);
  if (idsGoogle.length) {
    var g = document.createElement("script"); g.async = true; g.src = "https://www.googletagmanager.com/gtag/js?id=" + idsGoogle[0];
    document.head.appendChild(g);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag("js", new Date());
    idsGoogle.forEach(function (id) { gtag("config", id); });
  }

  // ----- Événements envoyés par le site (app.js)
  // type : "produit" | "panier_ajout" | "commande_debut" | "commande"
  window.suivi = function (type, d) {
    d = d || {};
    var ids = d.ids || [], valeur = d.valeur || 0;
    var base = { content_ids: ids, content_type: "product", value: valeur, currency: DEVISE };
    try {
      if (type === "produit") fbq("track", "ViewContent", Object.assign({ content_name: d.nom || "" }, base));
      if (type === "panier_ajout") fbq("track", "AddToCart", Object.assign({ content_name: d.nom || "" }, base));
      if (type === "commande_debut") fbq("track", "InitiateCheckout", Object.assign({ num_items: d.nb || 0 }, base));
      if (type === "commande") fbq("track", "Purchase", Object.assign({ num_items: d.nb || 0 }, base), d.num ? { eventID: "cmd-" + d.num } : undefined);
    } catch (e) {}
    try {
      if (window.gtag) {
        var items = ids.map(function (id) { return { item_id: id, item_name: ids.length === 1 && d.nom ? d.nom : undefined }; });
        var ev = { produit: "view_item", panier_ajout: "add_to_cart", commande_debut: "begin_checkout", commande: "purchase" }[type];
        if (ev) gtag("event", ev, { value: valeur, currency: DEVISE, items: items, transaction_id: d.num || undefined });
      }
    } catch (e) {}
  };
})();
