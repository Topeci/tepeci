/* Admin Ivoire Jouet – commandes, produits, clients, fournisseurs, équipe */
(function () {
  "use strict";
  var CFG = window.TEPECI.supabase;
  var sb = window.supabase.createClient(CFG.url, CFG.key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function F(n) { return n == null ? "—" : Number(n).toLocaleString("fr-FR").replace(/[  ]/g, " ") + " F"; }
  function D(s) { var d = new Date(s); return d.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit" }) + " " + d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }); }
  function im(x) { return !x ? "assets/favicon.png" : /^https?:/.test(x) ? x : "assets/p/" + x + ".jpg"; }
  function telWa(t) { var n = String(t || "").replace(/\D/g, ""); if (n.length === 10) n = "225" + n; return n; }
  function toast(t, err) { var el = $("#toast"); el.textContent = t; el.className = "toast on" + (err ? " err" : ""); clearTimeout(el._t); el._t = setTimeout(function () { el.className = "toast"; }, 3200); }
  function erreur(e) { console.error(e); toast("Erreur : " + (e && (e.message || e.error_description) || e), true); }

  var CATS = { tablettes: "Tablettes", "jeux-video": "Jeux vidéo", jouets: "Jouets", culture: "Jouets culturels", "mardi-gras": "Mardi Gras", accessoires: "Montres et accessoires" };
  var TAGS = {
    tablettes: ["Enfant", "Ado & adulte", "7 pouces", "8 pouces et +", "5G"],
    "jeux-video": ["Consoles", "Consoles rétro", "CD de jeux", "Manettes", "Accessoires", "PlayStation", "Nintendo", "Xbox", "Réalité virtuelle"],
    jouets: ["Jeux et consoles", "Appareils photo", "Drones", "Plein air", "Loisirs créatifs", "6-9 ans", "10 ans et +"],
    culture: ["Dès 3 ans"],
    "mardi-gras": ["Métiers", "Robes", "Super-héros", "Garçon", "Fille"],
    accessoires: ["Montres", "Gadgets"]
  };
  var STATUTS = [["nouvelle", "Nouvelle"], ["confirmee", "Confirmée"], ["en_livraison", "En livraison"], ["livree", "Livrée"], ["en_attente", "En attente"], ["annulee", "Annulée"]];
  function stLabel(s) { var x = STATUTS.filter(function (a) { return a[0] === s; })[0]; return x ? x[1] : s; }
  function badge(s) { return '<span class="st st-' + s + '">' + stLabel(s) + "</span>"; }

  var moi = null; // { email, role, voit_chiffres }
  var cache = { fournisseurs: [], photos: {} };
  function photoDe(id) { return cache.photos[id] || ""; }
  function chargerPhotos() { return sb.from("produits").select("id,photo").then(function (r) { (r.data || []).forEach(function (p) { cache.photos[p.id] = p.photo; }); }); }

  // ---------- Connexion ----------
  var modeCreation = false;
  function montrer(id) { ["ecran-connexion", "ecran-mdp", "app"].forEach(function (x) { $("#" + x).hidden = x !== id; }); }
  function msg(el, t, err) { el.textContent = t; el.className = "msg" + (err ? " err" : ""); el.hidden = !t; }

  $("#b-creer").addEventListener("click", function () {
    modeCreation = !modeCreation;
    $("#b-connexion").textContent = modeCreation ? "Créer mon accès" : "Se connecter";
    $("#b-creer").textContent = modeCreation ? "J'ai déjà un mot de passe" : "Première fois ? Créer mon mot de passe";
    $("#txt-connexion").textContent = modeCreation ? "Choisis ton mot de passe (8 caractères minimum). Tu recevras un e-mail pour confirmer." : "Connecte-toi avec ton e-mail et ton mot de passe.";
    $("#c-mdp").autocomplete = modeCreation ? "new-password" : "current-password";
  });
  $("#b-oubli").addEventListener("click", function () {
    var email = $("#c-email").value.trim(); var m = $("#c-msg");
    if (!email) return msg(m, "Écris d'abord ton e-mail ci-dessus.", true);
    sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + "/admin" }).then(function (r) {
      if (r.error) return msg(m, r.error.message, true);
      msg(m, "Si ce compte existe, un e-mail vient de partir pour choisir un nouveau mot de passe.");
    });
  });
  $("#f-connexion").addEventListener("submit", function (e) {
    e.preventDefault();
    var email = $("#c-email").value.trim().toLowerCase(), mdp = $("#c-mdp").value, m = $("#c-msg"), b = $("#b-connexion");
    if (mdp.length < 8) return msg(m, "Le mot de passe doit faire au moins 8 caractères.", true);
    b.disabled = true;
    var p = modeCreation ? sb.auth.signUp({ email: email, password: mdp, options: { emailRedirectTo: location.origin + "/admin" } }) : sb.auth.signInWithPassword({ email: email, password: mdp });
    p.then(function (r) {
      b.disabled = false;
      if (r.error) {
        var t = r.error.message;
        if (/Invalid login/i.test(t)) t = "E-mail ou mot de passe incorrect.";
        if (/not confirmed/i.test(t)) t = "Confirme d'abord ton adresse : clique sur le lien reçu par e-mail.";
        if (/already registered/i.test(t)) t = "Ce compte existe déjà : connecte-toi, ou clique sur « Mot de passe oublié ».";
        return msg(m, t, true);
      }
      if (modeCreation && !r.data.session) return msg(m, "C'est presque fini : ouvre l'e-mail reçu et clique sur le lien de confirmation, puis reviens te connecter ici.");
      demarrer();
    });
  });
  $("#f-mdp").addEventListener("submit", function (e) {
    e.preventDefault();
    sb.auth.updateUser({ password: $("#n-mdp").value }).then(function (r) {
      if (r.error) return msg($("#n-msg"), r.error.message, true);
      history.replaceState(null, "", "admin.html"); toast("Mot de passe enregistré"); demarrer();
    });
  });
  $("#b-deco").addEventListener("click", function () { sb.auth.signOut().then(function () { location.reload(); }); });

  sb.auth.onAuthStateChange(function (ev) { if (ev === "PASSWORD_RECOVERY") montrer("ecran-mdp"); });

  function demarrer() {
    sb.auth.getSession().then(function (r) {
      var s = r.data.session;
      if (!s) return montrer("ecran-connexion");
      if (/type=recovery/.test(location.hash)) return montrer("ecran-mdp");
      var email = (s.user.email || "").toLowerCase();
      sb.from("admins").select("*").eq("email", email).maybeSingle().then(function (a) {
        if (a.error || !a.data) {
          montrer("ecran-connexion");
          msg($("#c-msg"), "Le compte " + email + " n'a pas accès à l'admin. Demande au propriétaire de t'ajouter dans « Équipe ».", true);
          return sb.auth.signOut();
        }
        moi = a.data; moi.chiffres = moi.role === "proprietaire" || moi.voit_chiffres;
        $("#moi-email").textContent = email;
        $$("[data-chiffres]").forEach(function (x) { x.hidden = !moi.chiffres; });
        $$("[data-proprio]").forEach(function (x) { x.hidden = moi.role !== "proprietaire"; });
        montrer("app");
        Promise.all([sb.from("fournisseurs").select("*").order("nom"), chargerPhotos()]).then(function (r) { cache.fournisseurs = r[0].data || []; route(); });
        compterNouvelles();
      });
    });
  }

  // ---------- Navigation ----------
  $("#b-menu").addEventListener("click", function () { $("#menu").classList.toggle("ouvert"); });
  window.addEventListener("hashchange", route);
  function route() {
    if (!moi) return;
    var v = (location.hash || "").slice(1) || (moi.chiffres ? "tableau" : "commandes");
    if ((v === "tableau" || v === "fournisseurs") && !moi.chiffres) v = "commandes";
    if (v === "equipe" && moi.role !== "proprietaire") v = "commandes";
    $$(".menu a").forEach(function (a) { a.classList.toggle("on", a.getAttribute("data-v") === v); });
    $("#menu").classList.remove("ouvert");
    fermer();
    ({ tableau: vTableau, commandes: vCommandes, produits: vProduits, clients: vClients, fournisseurs: vFournisseurs, equipe: vEquipe }[v] || vCommandes)();
  }
  function vue(html) { $("#vue").innerHTML = html; window.scrollTo(0, 0); }
  function compterNouvelles() {
    sb.from("commandes").select("id", { count: "exact", head: true }).eq("statut", "nouvelle").then(function (r) {
      var b = $("#nb-nouvelles"); b.textContent = r.count || ""; b.hidden = !r.count;
    });
  }

  // ---------- Panneau latéral ----------
  function ouvrir(html) { $("#panneau").innerHTML = html; $("#panneau").hidden = false; $("#fond").hidden = false; $("#panneau").scrollTop = 0; document.body.style.overflow = "hidden"; }
  function fermer() { $("#panneau").hidden = true; $("#fond").hidden = true; $("#panneau").innerHTML = ""; document.body.style.overflow = ""; }
  $("#fond").addEventListener("click", fermer);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") fermer(); });
  $("#panneau").addEventListener("click", function (e) { if (e.target.closest("[data-fermer]")) fermer(); });

  // ---------- Tableau de bord ----------
  function vTableau() {
    vue('<div class="titre-vue"><h1>Tableau de bord</h1></div><div id="tb">Chargement…</div>');
    var debutAn = new Date(new Date().getFullYear(), 0, 1).toISOString();
    Promise.all([
      sb.from("commandes").select("id,created_at,statut,sous_total,livraison,articles").gte("created_at", debutAn).order("created_at", { ascending: false }),
      sb.from("achats").select("commande_id,qte,cout_unitaire,paye,fournisseur_id")
    ]).then(function (r) {
      if (r[0].error) return erreur(r[0].error);
      var cmds = r[0].data, achats = r[1].data || [];
      var now = new Date(), jour = now.toDateString(), mois = now.getMonth();
      var cout = {}; achats.forEach(function (a) { cout[a.commande_id] = (cout[a.commande_id] || 0) + (a.cout_unitaire || 0) * a.qte; });
      var k = { jour: 0, mois: 0, an: 0, margeMois: 0, margeAn: 0, enCours: 0, nbEnCours: 0, nouvelles: 0, liv: 0, nbMois: 0 };
      var top = {};
      cmds.forEach(function (c) {
        var d = new Date(c.created_at);
        if (c.statut === "nouvelle") k.nouvelles++;
        if (["nouvelle", "confirmee", "en_livraison", "en_attente"].indexOf(c.statut) >= 0) { k.enCours += c.sous_total; k.nbEnCours++; }
        if (c.statut !== "livree") return;
        var m = c.sous_total - (cout[c.id] || 0);
        k.an += c.sous_total; k.margeAn += m; k.liv += c.livraison;
        if (d.getMonth() === mois) { k.mois += c.sous_total; k.margeMois += m; k.nbMois++; }
        if (d.toDateString() === jour) k.jour += c.sous_total;
        (c.articles || []).forEach(function (a) { top[a.nom] = (top[a.nom] || 0) + (a.qte || 1); });
      });
      var du = 0; var cmdOk = {}; cmds.forEach(function (c) { if (c.statut !== "annulee") cmdOk[c.id] = 1; });
      achats.forEach(function (a) { if (!a.paye && (cmdOk[a.commande_id] || !a.commande_id)) du += (a.cout_unitaire || 0) * a.qte; });
      var topL = Object.keys(top).map(function (n) { return [n, top[n]]; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 8);
      var max = topL.length ? topL[0][1] : 1;
      var derniers = cmds.slice(0, 6);
      $("#tb").innerHTML =
        '<div class="kpis">' +
        '<div class="kpi bleu"><small>Ventes du jour</small><b>' + F(k.jour) + '</b><span>commandes livrées aujourd\'hui</span></div>' +
        '<div class="kpi bleu"><small>Ventes du mois</small><b>' + F(k.mois) + '</b><span>' + k.nbMois + ' commande(s) livrée(s)</span></div>' +
        '<div class="kpi"><small>Ventes de l\'année</small><b>' + F(k.an) + '</b><span>hors frais de livraison (' + F(k.liv) + ')</span></div>' +
        '<div class="kpi"><small>Marge du mois</small><b>' + F(k.margeMois) + '</b><span>ventes − prix d\'achat · année : ' + F(k.margeAn) + '</span></div>' +
        '<div class="kpi orange"><small>Commandes nouvelles</small><b>' + k.nouvelles + '</b><span><a href="#commandes">à traiter</a></span></div>' +
        '<div class="kpi orange"><small>En cours</small><b>' + F(k.enCours) + '</b><span>' + k.nbEnCours + ' commande(s) pas encore livrée(s)</span></div>' +
        '<div class="kpi orange"><small>À payer aux fournisseurs</small><b>' + F(du) + '</b><span><a href="#fournisseurs">voir le détail</a></span></div>' +
        '<div class="kpi"><small>Frais de livraison encaissés</small><b>' + F(k.liv) + '</b><span>reversés au livreur, hors ventes</span></div>' +
        '</div><div class="deux"><div class="bloc"><h2>Les plus vendus</h2>' +
        (topL.length ? '<div class="barres">' + topL.map(function (t) { return '<div><span>' + esc(t[0]) + '</span><i style="width:' + Math.max(6, t[1] * 100 / max) + '%"></i><b>' + t[1] + '</b></div>'; }).join("") + "</div>" : '<p class="vide">Rien de vendu pour l\'instant : ça viendra !</p>') +
        '</div><div class="bloc"><h2>Dernières commandes</h2>' +
        (derniers.length ? '<table class="t"><tbody>' + derniers.map(function (c) { return '<tr class="cl" data-cmd="' + c.id + '"><td>' + D(c.created_at) + '</td><td>' + badge(c.statut) + '</td><td class="num">' + F(c.sous_total + c.livraison) + "</td></tr>"; }).join("") + "</tbody></table>" : '<p class="vide">Pas encore de commande.</p>') +
        "</div></div>";
      $$("[data-cmd]", $("#tb")).forEach(function (tr) { tr.addEventListener("click", function () { ficheCommande(+tr.getAttribute("data-cmd")); }); });
    }).catch(erreur);
  }

  // ---------- Commandes ----------
  var filtreCmd = "actives";
  function vCommandes() {
    vue('<div class="titre-vue"><h1>Commandes</h1><button class="btn" id="b-nv-cmd">+ Commande manuelle</button></div>' +
      '<div class="chips" id="f-cmd">' + [["actives", "À traiter"], ["tout", "Toutes"]].concat(STATUTS).map(function (s) { return '<button class="chip' + (filtreCmd === s[0] ? " on" : "") + '" data-f="' + s[0] + '">' + s[1] + "</button>"; }).join("") + "</div>" +
      '<div class="outils"><input type="search" id="q-cmd" placeholder="Rechercher un nom, un numéro de téléphone ou IJ-…"></div><div id="l-cmd">Chargement…</div>');
    $("#f-cmd").addEventListener("click", function (e) { var b = e.target.closest("[data-f]"); if (!b) return; filtreCmd = b.getAttribute("data-f"); vCommandes(); });
    $("#q-cmd").addEventListener("input", function () { clearTimeout(this._t); this._t = setTimeout(chargerCmd, 250); });
    $("#b-nv-cmd").addEventListener("click", nouvelleCommande);
    chargerCmd();
  }
  function chargerCmd() {
    var q = sb.from("commandes").select("*").order("created_at", { ascending: false }).limit(300);
    if (filtreCmd === "actives") q = q.in("statut", ["nouvelle", "confirmee", "en_livraison", "en_attente"]);
    else if (filtreCmd !== "tout") q = q.eq("statut", filtreCmd);
    var s = ($("#q-cmd") || {}).value; if (s) { s = s.replace(/[%,()]/g, ""); q = q.or("client_nom.ilike.%" + s + "%,client_tel.ilike.%" + s + "%,numero.ilike.%" + s + "%"); }
    q.then(function (r) {
      if (r.error) return erreur(r.error);
      var l = $("#l-cmd"); if (!l) return;
      if (!r.data.length) { l.innerHTML = '<div class="vide">Aucune commande ici.</div>'; return; }
      l.innerHTML = '<table class="t"><thead><tr><th></th><th>N°</th><th class="masq">Date</th><th>Client</th><th class="masq">Livraison</th><th>Statut</th><th class="num">Total</th></tr></thead><tbody>' +
        r.data.map(function (c) {
          var arts = c.articles || [], a0 = arts[0] || {}, nbA = arts.reduce(function (s, x) { return s + (x.qte || 1); }, 0);
          return '<tr class="cl" data-cmd="' + c.id + '"><td class="vig-c"><img src="' + esc(im(a0.photo || photoDe(a0.id))) + '" alt="" loading="lazy">' + (nbA > 1 ? '<i>' + nbA + "</i>" : "") + '</td><td><b>' + esc(c.numero) + '</b></td><td class="masq">' + D(c.created_at) + "</td><td>" + esc((c.client_prenom ? c.client_prenom + " " : "") + c.client_nom) + '<br><small style="color:var(--douce)">' + esc(c.client_tel) + '</small></td><td class="masq">' + esc(c.mode === "abidjan" ? c.commune : "Intérieur" + (c.ville ? " – " + c.ville : "")) + "</td><td>" + badge(c.statut) + '</td><td class="num"><b>' + F(c.total) + "</b>" + (c.prix_a_confirmer ? '<br><small style="color:var(--rouge)">+ prix à confirmer</small>' : "") + "</td></tr>";
        }).join("") + "</tbody></table>";
      $$("[data-cmd]", l).forEach(function (tr) { tr.addEventListener("click", function () { ficheCommande(+tr.getAttribute("data-cmd")); }); });
    });
  }
  function ficheCommande(id) {
    Promise.all([sb.from("commandes").select("*").eq("id", id).single(), moi.chiffres ? sb.from("achats").select("*").eq("commande_id", id).order("created_at") : Promise.resolve({ data: [] })]).then(function (r) {
      if (r[0].error) return erreur(r[0].error);
      var c = r[0].data, achats = r[1].data || [];
      var coutTotal = achats.reduce(function (s, a) { return s + (a.cout_unitaire || 0) * a.qte; }, 0);
      var manque = achats.some(function (a) { return a.cout_unitaire == null; });
      var wa = "https://wa.me/" + telWa(c.client_tel) + "?text=" + encodeURIComponent("Bonjour " + c.client_nom + ", c'est Ivoire Jouet au sujet de votre commande " + c.numero + ". ");
      ouvrir('<div class="tete"><h2>' + esc(c.numero) + '</h2>' + badge(c.statut) + '<button class="fermer" data-fermer aria-label="Fermer">×</button></div>' +
        '<dl class="infos-client"><dt>Date</dt><dd>' + D(c.created_at) + '</dd><dt>Client</dt><dd><b>' + esc((c.client_prenom ? c.client_prenom + " " : "") + c.client_nom) + '</b></dd><dt>Téléphone</dt><dd>' + esc(c.client_tel) + '</dd>' +
        (c.client_email ? '<dt>E-mail</dt><dd><a href="mailto:' + esc(c.client_email) + '">' + esc(c.client_email) + "</a></dd>" : "") +
        ((c.offres_whatsapp || c.offres_email) ? "<dt>Offres</dt><dd>Accepte les offres " + [c.offres_whatsapp ? "WhatsApp" : "", c.offres_email ? "e-mail" : ""].filter(Boolean).join(" et ") + "</dd>" : "") +
        '<dt>Livraison</dt><dd>' + (c.mode === "abidjan" ? "Abidjan – " + esc(c.commune) : "Intérieur du pays") + (c.ville ? " · " + esc(c.ville) : "") + "</dd>" + (c.repere ? "<dt>Repère</dt><dd>" + esc(c.repere) + "</dd>" : "") + "</dl>" +
        '<div class="actions"><a class="btn vert petit" href="' + wa + '" target="_blank" rel="noopener">WhatsApp</a><a class="btn gris petit" href="tel:' + esc(c.client_tel.replace(/\s/g, "")) + '">Appeler</a></div>' +
        '<h3>Articles</h3><table class="lignes-cmd"><tbody>' + (c.articles || []).map(function (a) { return '<tr><td class="vig-l"><img src="' + esc(im(a.photo || photoDe(a.id))) + '" alt=""></td><td><b>' + a.qte + " ×</b> " + esc(a.nom) + '</td><td style="text-align:right;white-space:nowrap">' + (a.prix != null ? F(a.prix * a.qte) : '<i style="color:var(--rouge)">prix à confirmer</i>') + "</td></tr>"; }).join("") +
        '<tr><td></td><td>Livraison</td><td style="text-align:right">' + F(c.livraison) + '</td></tr><tr><td></td><td><b>Total à encaisser</b></td><td style="text-align:right"><b>' + F(c.total) + "</b></td></tr></tbody></table>" +
        (c.prix_a_confirmer ? '<label style="display:flex;gap:8px;align-items:center;font-weight:700;font-size:13px;margin:8px 0">Montant des articles après confirmation (F)<input type="number" id="c-st" value="' + c.sous_total + '" style="width:140px"></label>' : "") +
        '<h3 style="margin-top:18px">Statut</h3><div class="statuts" id="c-statuts">' + STATUTS.map(function (s) { return '<button type="button" data-s="' + s[0] + '"' + (c.statut === s[0] ? ' class="on"' : "") + ">" + s[1] + "</button>"; }).join("") + "</div>" +
        '<label style="display:flex;flex-direction:column;gap:6px;font-weight:700;font-size:13px;margin-top:16px">Note interne<textarea id="c-note" rows="2" placeholder="Ex. : livrer après 17 h, client rappelé…">' + esc(c.note || "") + "</textarea></label>" +
        (moi.chiffres ? '<h3 style="margin-top:20px">Achat chez le fournisseur</h3><p style="font-size:13px;color:var(--douce);margin:4px 0 6px">Ce que tu paies pour cette commande. Coche « payé » quand tu as réglé le fournisseur.</p><div id="c-achats">' +
          achats.map(function (a) {
            return '<div class="achat" data-a="' + a.id + '"><span class="ach-nom"><img src="' + esc(im(photoDe(a.produit_id))) + '" alt="">' + a.qte + " × " + esc(a.designation) + '</span><input type="number" min="0" placeholder="Prix d\'achat unitaire" value="' + (a.cout_unitaire == null ? "" : a.cout_unitaire) + '" data-k="cout_unitaire"><select data-k="fournisseur_id"><option value="">Fournisseur…</option>' +
              cache.fournisseurs.map(function (f) { return '<option value="' + f.id + '"' + (f.id === a.fournisseur_id ? " selected" : "") + ">" + esc(f.nom) + "</option>"; }).join("") +
              '</select><label style="display:flex;gap:4px;align-items:center;font-size:13px;font-weight:700"><input type="checkbox" data-k="paye"' + (a.paye ? " checked" : "") + "> payé</label></div>";
          }).join("") + "</div>" +
          '<div class="resume"><div><span>Ventes (hors livraison)</span><b>' + F(c.sous_total) + '</b></div><div><span>Prix d\'achat</span><b>' + F(coutTotal) + (manque ? " ?" : "") + '</b></div><div class="g"><span>Marge</span><b>' + (manque ? "à compléter" : F(c.sous_total - coutTotal)) + "</b></div></div>" : "") +
        '<div class="pied-form"><button class="btn rouge petit" id="c-suppr" style="margin-right:auto">Supprimer</button><button class="btn gris" data-fermer>Fermer</button><button class="btn" id="c-save">Enregistrer</button></div>');
      var statut = c.statut;
      $("#c-statuts").addEventListener("click", function (e) { var b = e.target.closest("[data-s]"); if (!b) return; statut = b.getAttribute("data-s"); $$("#c-statuts button").forEach(function (x) { x.classList.toggle("on", x === b); }); });
      $("#c-suppr").addEventListener("click", function () {
        if (!confirm("Supprimer définitivement la commande " + c.numero + " ? (Pour une commande annulée, préfère le statut « Annulée ».)")) return;
        sb.from("commandes").delete().eq("id", c.id).then(function (r) { if (r.error) return erreur(r.error); toast("Commande supprimée"); fermer(); route(); compterNouvelles(); });
      });
      $("#c-save").addEventListener("click", function () {
        var b = this; b.disabled = true;
        var maj = { statut: statut, note: $("#c-note").value.trim() || null };
        if ($("#c-st")) { var st = parseInt($("#c-st").value, 10) || 0; maj.sous_total = st; maj.total = st + c.livraison; maj.prix_a_confirmer = false; }
        var ops = [sb.from("commandes").update(maj).eq("id", c.id)];
        $$("#c-achats [data-a]").forEach(function (row) {
          var v = $("[data-k=cout_unitaire]", row).value;
          ops.push(sb.from("achats").update({ cout_unitaire: v === "" ? null : parseInt(v, 10), fournisseur_id: $("[data-k=fournisseur_id]", row).value || null, paye: $("[data-k=paye]", row).checked, date_paiement: $("[data-k=paye]", row).checked ? new Date().toISOString().slice(0, 10) : null }).eq("id", row.getAttribute("data-a")));
        });
        Promise.all(ops).then(function (rs) {
          b.disabled = false;
          var e = rs.filter(function (x) { return x.error; })[0]; if (e) return erreur(e.error);
          toast("Commande enregistrée"); fermer(); route(); compterNouvelles();
        });
      });
    });
  }
  function nouvelleCommande() {
    sb.from("produits").select("id,nom,prix").order("nom").then(function (rp) {
      var prods = rp.data || [];
      sb.from("livraison").select("*").order("ordre").then(function (rl) {
        ouvrir('<div class="tete"><h2>Commande manuelle</h2><button class="fermer" data-fermer>×</button></div>' +
          '<p style="color:var(--douce);font-size:14px;margin-top:0">Pour une commande reçue par téléphone, Messenger ou en direct.</p>' +
          '<div class="form"><label>Nom du client<input id="m-nom" required></label><label>Téléphone<input id="m-tel" type="tel" required></label>' +
          '<label>Livraison<select id="m-mode"><option value="abidjan">Abidjan</option><option value="interieur">Intérieur du pays</option></select></label>' +
          '<label>Commune<select id="m-commune">' + (rl.data || []).map(function (l) { return "<option>" + esc(l.commune) + "</option>"; }).join("") + "</select></label>" +
          '<label class="large">Ville / quartier / repère<input id="m-ville"></label>' +
          '<div class="sec">Articles</div><div class="large" id="m-lignes"></div><button type="button" class="btn gris petit large" id="m-plus" style="justify-self:start">+ Ajouter un article</button></div>' +
          '<div class="pied-form"><button class="btn gris" data-fermer>Annuler</button><button class="btn" id="m-save">Créer la commande</button></div>');
        function ligne() {
          var d = document.createElement("div"); d.style.cssText = "display:flex;gap:8px;margin-bottom:8px";
          d.innerHTML = '<select style="flex:1">' + prods.map(function (p) { return '<option value="' + esc(p.id) + '">' + esc(p.nom) + (p.prix ? " – " + F(p.prix) : "") + "</option>"; }).join("") + '</select><input type="number" min="1" value="1" style="width:70px"><button type="button" class="btn gris petit">×</button>';
          $("button", d).addEventListener("click", function () { d.remove(); });
          $("#m-lignes").appendChild(d);
        }
        ligne(); $("#m-plus").addEventListener("click", ligne);
        $("#m-mode").addEventListener("change", function () { $("#m-commune").parentNode.hidden = this.value !== "abidjan"; });
        $("#m-save").addEventListener("click", function () {
          var b = this, mode = $("#m-mode").value;
          var p = { nom: $("#m-nom").value, tel: $("#m-tel").value, mode: mode, commune: mode === "abidjan" ? $("#m-commune").value : null, ville: $("#m-ville").value,
            articles: $$("#m-lignes > div").map(function (d) { return { id: $("select", d).value, q: parseInt($("input", d).value, 10) || 1 }; }) };
          b.disabled = true;
          sb.rpc("passer_commande", { p: p }).then(function (r) {
            b.disabled = false; if (r.error) return erreur(r.error);
            sb.from("commandes").update({ statut: "confirmee" }).eq("numero", r.data).then(function () { toast("Commande " + r.data + " créée"); fermer(); route(); });
          });
        });
      });
    });
  }

  // ---------- Produits ----------
  var filtreProd = "tous";
  function vProduits() {
    vue('<div class="titre-vue"><h1>Produits</h1>' + (moi.role === "proprietaire" ? '<button class="btn gris" id="b-import">⟳ Mettre à jour depuis EAS</button>' : "") + '<button class="btn" id="b-nv-prod">+ Ajouter un produit</button></div><p id="info-import" style="color:var(--douce);font-size:13px;margin:-8px 0 12px"></p>' +
      '<div class="chips" id="f-prod">' + [["tous", "Tous"]].concat(Object.keys(CATS).map(function (k) { return [k, CATS[k]]; })).concat([["masques", "Masqués"]]).map(function (s) { return '<button class="chip' + (filtreProd === s[0] ? " on" : "") + '" data-f="' + s[0] + '">' + s[1] + "</button>"; }).join("") + "</div>" +
      '<div class="outils"><input type="search" id="q-prod" placeholder="Rechercher un produit ou une marque"></div><div id="l-prod">Chargement…</div>');
    $("#f-prod").addEventListener("click", function (e) { var b = e.target.closest("[data-f]"); if (!b) return; filtreProd = b.getAttribute("data-f"); vProduits(); });
    $("#q-prod").addEventListener("input", function () { clearTimeout(this._t); this._t = setTimeout(chargerProd, 200); });
    $("#b-nv-prod").addEventListener("click", function () { ficheProduit(null); });
    if ($("#b-import")) {
      sb.from("imports").select("*").order("created_at", { ascending: false }).limit(1).then(function (r) {
        var d = r.data && r.data[0]; if (d && $("#info-import")) $("#info-import").textContent = "Dernière mise à jour EAS : " + D(d.created_at) + " – " + d.total + " articles (son prix + ta marge : +2 000 F sous 10 000 F, +5 000 F jusqu'à 99 999 F, +30 000 F au-delà).";
      });
      $("#b-import").addEventListener("click", function () {
        if (!confirm("Mettre à jour tous les articles de ton ami (boutique EAS) : nouveaux articles, prix, photos ? Ça prend environ 30 secondes.")) return;
        var b = this; b.disabled = true; b.textContent = "Mise à jour en cours…";
        sb.rpc("importer_eas").then(function (r) {
          b.disabled = false; b.textContent = "⟳ Mettre à jour depuis EAS";
          if (r.error) return erreur(r.error);
          toast(r.data.ajoutes + " ajouté(s), " + r.data.mis_a_jour + " mis à jour, " + r.data.masques + " masqué(s)");
          vProduits();
        });
      });
    }
    chargerProd();
  }
  function chargerProd() {
    var q = sb.from("produits").select("id,cat,marque,nom,prix,photo,actif,nouveau,source").order("cat").order("ordre");
    if (filtreProd === "masques") q = q.eq("actif", false); else if (filtreProd !== "tous") q = q.eq("cat", filtreProd);
    Promise.all([q, moi.chiffres ? sb.from("produits_couts").select("*") : Promise.resolve({ data: [] })]).then(function (r) {
      if (r[0].error) return erreur(r[0].error);
      var couts = {}; (r[1].data || []).forEach(function (c) { couts[c.produit_id] = c; });
      var s = (($("#q-prod") || {}).value || "").toLowerCase();
      var rows = r[0].data.filter(function (p) { return !s || (p.nom + " " + p.marque + " " + p.id).toLowerCase().indexOf(s) >= 0; });
      var l = $("#l-prod"); if (!l) return;
      if (!rows.length) { l.innerHTML = '<div class="vide">Aucun produit.</div>'; return; }
      l.innerHTML = '<p style="color:var(--douce);font-size:13px;margin:0 0 8px">' + rows.length + ' produit(s) · clique sur une ligne pour modifier</p><table class="t"><thead><tr><th></th><th>Produit</th><th class="masq">Catégorie</th><th class="num">Prix</th>' + (moi.chiffres ? '<th class="num masq">Achat</th><th class="num masq">Marge</th>' : "") + "</tr></thead><tbody>" +
        rows.map(function (p) {
          var c = couts[p.id] || {}, m = p.prix != null && c.prix_achat != null ? p.prix - c.prix_achat : null;
          return '<tr class="cl" data-p="' + esc(p.id) + '"><td><img src="' + esc(im(p.photo)) + '" alt="" loading="lazy"></td><td><b>' + esc(p.nom) + '</b><br><small style="color:var(--douce)">' + esc(p.marque) + "</small>" + (p.actif ? "" : ' <span class="tag-off">masqué</span>') + (p.source === "eas" ? ' <small style="color:var(--bleu);font-weight:700">EAS</small>' : "") + '</td><td class="masq">' + esc(CATS[p.cat] || p.cat) + '</td><td class="num">' + (p.prix != null ? F(p.prix) : '<small style="color:var(--douce)">sur demande</small>') + "</td>" +
            (moi.chiffres ? '<td class="num masq">' + (c.prix_achat != null ? F(c.prix_achat) : "—") + '</td><td class="num masq" style="color:var(--vert);font-weight:700">' + (m != null ? F(m) : "—") + "</td>" : "") + "</tr>";
        }).join("") + "</tbody></table>";
      $$("[data-p]", l).forEach(function (tr) { tr.addEventListener("click", function () { ficheProduit(tr.getAttribute("data-p")); }); });
    });
  }
  function slug(s) { return String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50) || "produit"; }
  function ficheProduit(id) {
    var get = id ? sb.from("produits").select("*").eq("id", id).single() : Promise.resolve({ data: { cat: "tablettes", marque: "", nom: "", spec: "", descr: "", prix: null, ancien: null, prix_des: false, photos: [], tags: [], nouveau: true, actif: true } });
    Promise.all([get, id && moi.chiffres ? sb.from("produits_couts").select("*").eq("produit_id", id).maybeSingle() : Promise.resolve({ data: null })]).then(function (r) {
      if (r[0].error) return erreur(r[0].error);
      var p = r[0].data, c = r[1].data || {}, photos = (p.photos && p.photos.length ? p.photos : (p.photo ? [p.photo] : [])).slice();
      ouvrir('<div class="tete"><h2>' + (id ? "Modifier le produit" : "Nouveau produit") + '</h2><button class="fermer" data-fermer>×</button></div>' +
        '<div class="form" id="fp">' +
        '<label class="large">Nom du produit<input id="p-nom" value="' + esc(p.nom) + '" placeholder="Ex. : Tablette enfant Luxury Touch K03 7&quot;" required></label>' +
        '<label>Catégorie<select id="p-cat">' + Object.keys(CATS).map(function (k) { return '<option value="' + k + '"' + (k === p.cat ? " selected" : "") + ">" + CATS[k] + "</option>"; }).join("") + "</select></label>" +
        '<label>Marque<input id="p-marque" value="' + esc(p.marque) + '" list="dl-marques"></label>' +
        '<label>Prix de vente (F)<input id="p-prix" type="number" min="0" value="' + (p.prix == null ? "" : p.prix) + '" placeholder="Vide = prix sur demande"></label>' +
        '<label>Ancien prix barré (F)<input id="p-ancien" type="number" min="0" value="' + (p.ancien == null ? "" : p.ancien) + '" placeholder="Seulement pour une vraie promo"></label>' +
        '<label class="case"><input type="checkbox" id="p-des"' + (p.prix_des ? " checked" : "") + '> Afficher « dès » devant le prix</label><span></span>' +
        '<div class="sec">Photos</div><div class="large"><p style="margin:0 0 8px;font-size:13px;color:var(--douce)">La photo encadrée en orange est la photo principale (idéalement sur fond blanc). Tu peux en ajouter plusieurs.</p><div class="photos" id="p-photos"></div>' +
        '<input type="file" id="p-file" accept="image/*" multiple hidden><div style="margin-top:8px;display:flex;gap:8px"><input id="p-url" placeholder="… ou colle l\'adresse d\'une image (https://…)" style="flex:1"><button type="button" class="btn gris petit" id="p-url-ok">Ajouter</button></div></div>' +
        '<div class="sec">Fiche produit</div>' +
        '<label class="large">Caractéristiques (une par ligne)<textarea id="p-spec" rows="6" placeholder="Écran 7&quot;&#10;8 Go RAM&#10;128 Go&#10;Âge : dès 3 ans">' + esc((p.spec || "").split(" · ").join("\n")) + "</textarea></label>" +
        '<label class="large">Description (facultatif)<textarea id="p-descr" rows="3">' + esc(p.descr || "") + "</textarea></label>" +
        '<div class="large"><b style="font-size:13px">Filtres</b><div id="p-tags" style="display:flex;gap:12px;flex-wrap:wrap;margin-top:6px"></div></div>' +
        '<label class="case"><input type="checkbox" id="p-nouveau"' + (p.nouveau ? " checked" : "") + '> Badge « Nouveau »</label>' +
        '<label class="case"><input type="checkbox" id="p-actif"' + (p.actif ? " checked" : "") + "> Visible sur le site</label>" +
        (p.source === "eas" ? '<label class="case large"><input type="checkbox" id="p-bloque"' + (p.import_bloque ? " checked" : "") + '> Garder mes modifications (la mise à jour EAS ne touchera plus ce produit, sauf le prix d\'achat)</label>' : "") +
        (moi.chiffres ? '<div class="sec">Achat (visible uniquement dans l\'admin)</div><label>Prix d\'achat (F)<input id="p-achat" type="number" min="0" value="' + (c.prix_achat == null ? "" : c.prix_achat) + '"></label>' +
          '<label>Fournisseur<select id="p-fourn"><option value="">—</option>' + cache.fournisseurs.map(function (f) { return '<option value="' + f.id + '"' + (f.id === c.fournisseur_id ? " selected" : "") + ">" + esc(f.nom) + "</option>"; }).join("") + "</select></label>" +
          '<p class="large" id="p-marge" style="margin:0;font-weight:700;color:var(--vert)"></p>' : "") +
        '</div><datalist id="dl-marques">' + ["Luxury Touch", "boAt", "iDino", "VOCCA", "ATOUCH", "Fltbry", "Kidy", "OLA", "Discover", "SAIL Air", "Desto", "Smartbarry", "Ivoire Jouet", "TOPECI", "Nintendo", "PlayStation", "Meta", "Logitech"].map(function (m) { return '<option value="' + m + '">'; }).join("") + "</datalist>" +
        '<div class="pied-form">' + (id ? '<button class="btn rouge petit" id="p-suppr" style="margin-right:auto">Supprimer</button><a class="btn gris" href="produit.html?id=' + encodeURIComponent(id) + '" target="_blank">Voir</a>' : "") + '<button class="btn gris" data-fermer>Annuler</button><button class="btn" id="p-save">Enregistrer</button></div>');

      function tags() {
        var cat = $("#p-cat").value;
        $("#p-tags").innerHTML = (TAGS[cat] || []).map(function (t) { return '<label class="case" style="display:flex;gap:6px;align-items:center;font-weight:700;font-size:14px"><input type="checkbox" value="' + esc(t) + '"' + ((p.tags || []).indexOf(t) >= 0 ? " checked" : "") + ">" + esc(t) + "</label>"; }).join("") || '<span style="color:var(--douce);font-size:13px">Pas de filtre pour cette catégorie.</span>';
      }
      tags(); $("#p-cat").addEventListener("change", tags);
      function marge() { var el = $("#p-marge"); if (!el) return; var v = parseInt($("#p-prix").value, 10), a = parseInt($("#p-achat").value, 10); el.textContent = !isNaN(v) && !isNaN(a) ? "Marge : " + F(v - a) + " par article" : ""; }
      if ($("#p-achat")) { $("#p-achat").addEventListener("input", marge); $("#p-prix").addEventListener("input", marge); marge(); }

      function dessiner() {
        $("#p-photos").innerHTML = photos.map(function (x, i) {
          return '<div class="ph' + (i ? "" : " princ") + '"><img src="' + esc(im(x)) + '" alt=""><div class="acts">' + (i ? '<button type="button" data-g="' + i + '" title="Mettre en premier">★</button>' : "<span></span>") + '<button type="button" data-x="' + i + '" title="Retirer">✕</button></div></div>';
        }).join("") + '<label class="ajout-ph" for="p-file">＋<br>Ajouter des photos</label>';
      }
      dessiner();
      $("#p-photos").addEventListener("click", function (e) {
        var g = e.target.closest("[data-g]"), x = e.target.closest("[data-x]");
        if (g) { var i = +g.getAttribute("data-g"); photos.unshift(photos.splice(i, 1)[0]); dessiner(); }
        if (x) { photos.splice(+x.getAttribute("data-x"), 1); dessiner(); }
      });
      $("#p-url-ok").addEventListener("click", function () { var u = $("#p-url").value.trim(); if (!/^https:\/\//.test(u)) return toast("Colle une adresse qui commence par https://", true); photos.push(u); $("#p-url").value = ""; dessiner(); });
      $("#p-file").addEventListener("change", function () {
        var files = Array.prototype.slice.call(this.files); this.value = "";
        if (!files.length) return;
        toast("Envoi de " + files.length + " photo(s)…");
        var base = slug($("#p-nom").value || "produit");
        Promise.all(files.map(function (f, i) {
          return reduire(f).then(function (blob) {
            var chemin = base + "/" + Date.now() + "-" + i + ".jpg";
            return sb.storage.from("produits").upload(chemin, blob, { contentType: "image/jpeg", upsert: false }).then(function (r) {
              if (r.error) throw r.error;
              return sb.storage.from("produits").getPublicUrl(chemin).data.publicUrl;
            });
          });
        })).then(function (urls) { photos = photos.concat(urls); dessiner(); toast("Photo(s) ajoutée(s)"); }).catch(erreur);
      });

      if (id) $("#p-suppr").addEventListener("click", function () {
        if (!confirm("Supprimer définitivement « " + p.nom + " » ?\n\nAstuce : pour le retirer seulement du site, décoche plutôt « Visible sur le site ».")) return;
        sb.from("produits").delete().eq("id", id).then(function (r) { if (r.error) return erreur(r.error); toast("Produit supprimé"); fermer(); chargerProd(); });
      });
      $("#p-save").addEventListener("click", function () {
        var nom = $("#p-nom").value.trim(); if (!nom) return toast("Donne un nom au produit", true);
        var prix = $("#p-prix").value, anc = $("#p-ancien").value;
        var data = {
          nom: nom, cat: $("#p-cat").value, marque: $("#p-marque").value.trim(),
          prix: prix === "" ? null : parseInt(prix, 10), ancien: anc === "" ? null : parseInt(anc, 10), prix_des: $("#p-des").checked,
          spec: $("#p-spec").value.split("\n").map(function (s) { return s.trim(); }).filter(Boolean).join(" · "),
          descr: $("#p-descr").value.trim() || null,
          tags: $$("#p-tags input:checked").map(function (x) { return x.value; }),
          nouveau: $("#p-nouveau").checked, actif: $("#p-actif").checked,
          photos: photos, photo: photos[0] || ""
        };
        if ($("#p-bloque")) data.import_bloque = $("#p-bloque").checked;
        var b = this; b.disabled = true;
        var pid = id;
        var save;
        if (id) save = sb.from("produits").update(data).eq("id", id);
        else { pid = slug((data.marque ? data.marque + " " : "") + nom) + "-" + Math.random().toString(36).slice(2, 6); data.id = pid; data.ordre = 999; save = sb.from("produits").insert(data); }
        save.then(function (r) {
          if (r.error) { b.disabled = false; return erreur(r.error); }
          if (!moi.chiffres || !$("#p-achat")) return fin();
          var a = $("#p-achat").value;
          sb.from("produits_couts").upsert({ produit_id: pid, prix_achat: a === "" ? null : parseInt(a, 10), fournisseur_id: $("#p-fourn").value || null }).then(function (r2) { if (r2.error) erreur(r2.error); fin(); });
        });
        function fin() { b.disabled = false; toast(id ? "Produit enregistré : le site est à jour" : "Produit ajouté sur le site"); fermer(); chargerProd(); }
      });
    });
  }
  // réduit une photo à 1400 px max avant l'envoi
  function reduire(file) {
    return new Promise(function (ok, ko) {
      var img = new Image(), url = URL.createObjectURL(file);
      img.onload = function () {
        var m = 1400, w = img.width, h = img.height, k = Math.min(1, m / Math.max(w, h));
        var cv = document.createElement("canvas"); cv.width = Math.round(w * k); cv.height = Math.round(h * k);
        var cx = cv.getContext("2d"); cx.fillStyle = "#fff"; cx.fillRect(0, 0, cv.width, cv.height); cx.drawImage(img, 0, 0, cv.width, cv.height);
        URL.revokeObjectURL(url); cv.toBlob(function (b) { b ? ok(b) : ko(new Error("Image illisible")); }, "image/jpeg", 0.86);
      };
      img.onerror = function () { ko(new Error("Ce fichier n'est pas une image lisible")); };
      img.src = url;
    });
  }

  // ---------- Clients ----------
  function vClients() {
    vue('<div class="titre-vue"><h1>Clients</h1></div><p style="color:var(--douce);margin-top:-8px">La liste se remplit toute seule avec les commandes.</p><div class="outils"><input type="search" id="q-cli" placeholder="Rechercher un nom ou un numéro"></div><div id="l-cli">Chargement…</div>');
    var tous = [];
    function dessiner() {
      var s = ($("#q-cli").value || "").toLowerCase();
      var rows = tous.filter(function (c) { return !s || (c.nom + " " + c.telephone).toLowerCase().indexOf(s) >= 0; });
      $("#l-cli").innerHTML = rows.length ? '<table class="t"><thead><tr><th>Client</th><th class="masq">Lieu</th><th class="num">Commandes</th><th class="num masq">Acheté</th><th class="masq">Dernière</th><th></th></tr></thead><tbody>' + rows.map(function (c) {
        return "<tr><td><b>" + esc(c.nom) + '</b><br><small style="color:var(--douce)">' + esc(c.telephone) + (c.email ? " · " + esc(c.email) : "") + (c.offres_whatsapp ? ' · <span style="color:var(--vert)">offres WhatsApp ✓</span>' : "") + '</small></td><td class="masq">' + esc(c.lieu || "") + '</td><td class="num">' + c.nb_commandes + '</td><td class="num masq">' + F(c.total_achete) + '</td><td class="masq">' + D(c.derniere) + '</td><td class="num"><a class="btn vert petit" target="_blank" rel="noopener" href="https://wa.me/' + telWa(c.telephone) + "?text=" + encodeURIComponent("Bonjour " + c.nom + ", c'est Ivoire Jouet ! ") + '">WhatsApp</a></td></tr>';
      }).join("") + "</tbody></table>" : '<div class="vide">Pas encore de client. Ils apparaîtront ici dès la première commande.</div>';
    }
    sb.from("clients").select("*").order("derniere", { ascending: false }).then(function (r) { if (r.error) return erreur(r.error); tous = r.data; dessiner(); });
    $("#q-cli").addEventListener("input", dessiner);
  }

  // ---------- Fournisseurs ----------
  function vFournisseurs() {
    vue('<div class="titre-vue"><h1>Fournisseurs</h1><button class="btn" id="b-nv-f">+ Ajouter un fournisseur</button></div>' +
      '<div class="note-info">Tu n\'as pas de stock : pour chaque commande, l\'admin crée une ligne d\'achat avec le prix d\'achat du produit. Tu vois ici <b>ce que tu dois à chaque fournisseur</b>. Coche « payé » quand tu as réglé.</div><div id="l-f">Chargement…</div>');
    $("#b-nv-f").addEventListener("click", function () { ficheFournisseur(null); });
    Promise.all([sb.from("fournisseurs").select("*").order("nom"), sb.from("achats").select("*, commandes(numero,statut,created_at,client_nom)").eq("paye", false).order("created_at", { ascending: false })]).then(function (r) {
      if (r[0].error) return erreur(r[0].error);
      cache.fournisseurs = r[0].data;
      var achats = (r[1].data || []).filter(function (a) { return !a.commandes || a.commandes.statut !== "annulee"; });
      var groupes = {}; achats.forEach(function (a) { var k = a.fournisseur_id || "aucun"; (groupes[k] = groupes[k] || []).push(a); });
      var html = "";
      cache.fournisseurs.concat([{ id: "aucun", nom: "Fournisseur non choisi" }]).forEach(function (f) {
        var l = groupes[f.id] || [];
        if (f.id === "aucun" && !l.length) return;
        var du = l.reduce(function (s, a) { return s + (a.cout_unitaire || 0) * a.qte; }, 0);
        html += '<div class="bloc"><div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap"><h2 style="margin:0 auto 0 0">' + esc(f.nom) + "</h2>" + (f.telephone ? '<a class="btn vert petit" target="_blank" rel="noopener" href="https://wa.me/' + telWa(f.telephone) + '">WhatsApp</a>' : "") + (f.id !== "aucun" ? '<button class="btn gris petit" data-ef="' + f.id + '">Modifier</button>' : "") + '<b style="font-family:Lemon;font-weight:400;color:' + (du ? "var(--rouge)" : "var(--vert)") + '">' + (du ? "À payer : " + F(du) : "Rien à payer") + "</b></div>" +
          (f.note ? '<p style="color:var(--douce);font-size:13px;margin:6px 0 0">' + esc(f.note) + "</p>" : "") +
          (l.length ? '<table class="t" style="margin-top:12px"><tbody>' + l.map(function (a) {
            return "<tr><td>" + (a.commandes ? "<b>" + esc(a.commandes.numero) + "</b> " + badge(a.commandes.statut) : "") + "<br><small>" + a.qte + " × " + esc(a.designation) + '</small></td><td class="num">' + (a.cout_unitaire == null ? '<small style="color:var(--rouge)">prix d\'achat ?</small>' : F(a.cout_unitaire * a.qte)) + '</td><td class="num"><button class="btn petit" data-paye="' + a.id + '">Marquer payé</button></td></tr>';
          }).join("") + "</tbody></table>" : "") + "</div>";
      });
      $("#l-f").innerHTML = html || '<div class="vide">Ajoute tes fournisseurs (les personnes chez qui tu prends les articles).</div>';
      $$("[data-ef]").forEach(function (b) { b.addEventListener("click", function () { ficheFournisseur(cache.fournisseurs.filter(function (f) { return f.id === b.getAttribute("data-ef"); })[0]); }); });
      $$("[data-paye]").forEach(function (b) { b.addEventListener("click", function () {
        b.disabled = true;
        sb.from("achats").update({ paye: true, date_paiement: new Date().toISOString().slice(0, 10) }).eq("id", b.getAttribute("data-paye")).then(function (r) { if (r.error) return erreur(r.error); toast("Marqué comme payé"); vFournisseurs(); });
      }); });
    });
  }
  function ficheFournisseur(f) {
    f = f || {};
    ouvrir('<div class="tete"><h2>' + (f.id ? "Modifier" : "Nouveau fournisseur") + '</h2><button class="fermer" data-fermer>×</button></div><div class="form">' +
      '<label class="large">Nom<input id="f-nom" value="' + esc(f.nom || "") + '" placeholder="Ex. : Moussa – boutique Adjamé"></label><label class="large">Téléphone / WhatsApp<input id="f-tel" value="' + esc(f.telephone || "") + '"></label>' +
      '<label class="large">Note<textarea id="f-note" rows="3" placeholder="Ce qu\'il vend, conditions de paiement…">' + esc(f.note || "") + "</textarea></label></div>" +
      '<div class="pied-form">' + (f.id ? '<button class="btn rouge petit" id="f-suppr" style="margin-right:auto">Supprimer</button>' : "") + '<button class="btn gris" data-fermer>Annuler</button><button class="btn" id="f-save">Enregistrer</button></div>');
    $("#f-save").addEventListener("click", function () {
      var d = { nom: $("#f-nom").value.trim(), telephone: $("#f-tel").value.trim() || null, note: $("#f-note").value.trim() || null };
      if (!d.nom) return toast("Donne un nom", true);
      (f.id ? sb.from("fournisseurs").update(d).eq("id", f.id) : sb.from("fournisseurs").insert(d)).then(function (r) { if (r.error) return erreur(r.error); toast("Fournisseur enregistré"); fermer(); vFournisseurs(); });
    });
    if (f.id) $("#f-suppr").addEventListener("click", function () {
      if (!confirm("Supprimer " + f.nom + " ? Ses achats resteront, sans fournisseur.")) return;
      sb.from("fournisseurs").delete().eq("id", f.id).then(function (r) { if (r.error) return erreur(r.error); fermer(); vFournisseurs(); });
    });
  }

  // ---------- Équipe et réglages ----------
  function vEquipe() {
    vue('<div class="titre-vue"><h1>Équipe et réglages</h1></div><div class="deux"><div class="bloc"><h2>Accès à l\'admin</h2><div id="l-eq">…</div>' +
      '<h3 style="margin-top:16px">Ajouter une personne</h3><div class="form" style="margin-top:8px"><label class="large">E-mail<input id="e-email" type="email"></label><label>Nom<input id="e-nom"></label>' +
      '<label class="case" style="align-self:end"><input type="checkbox" id="e-chiffres"> Voit les chiffres et les prix d\'achat</label><button class="btn large" id="e-add" style="justify-self:start">Donner l\'accès</button></div>' +
      '<p style="font-size:13px;color:var(--douce)">La personne va ensuite sur cette page admin, clique sur « Première fois ? Créer mon mot de passe » avec cet e-mail.</p></div>' +
      '<div class="bloc"><h2>Tarifs de livraison</h2><div id="l-liv">…</div></div></div>');
    sb.from("admins").select("*").order("created_at").then(function (r) {
      $("#l-eq").innerHTML = '<table class="t"><tbody>' + r.data.map(function (a) {
        return "<tr><td><b>" + esc(a.nom || a.email) + '</b><br><small style="color:var(--douce)">' + esc(a.email) + "</small></td><td>" + (a.role === "proprietaire" ? "Propriétaire" : a.voit_chiffres ? "Équipe + chiffres" : "Équipe") + '</td><td class="num">' + (a.role === "proprietaire" ? "" : '<button class="btn rouge petit" data-retire="' + esc(a.email) + '">Retirer</button>') + "</td></tr>";
      }).join("") + "</tbody></table>";
      $$("[data-retire]").forEach(function (b) { b.addEventListener("click", function () { if (!confirm("Retirer l'accès de " + b.getAttribute("data-retire") + " ?")) return; sb.from("admins").delete().eq("email", b.getAttribute("data-retire")).then(function (x) { if (x.error) return erreur(x.error); vEquipe(); }); }); });
    });
    $("#e-add").addEventListener("click", function () {
      var email = $("#e-email").value.trim().toLowerCase(); if (!/@/.test(email)) return toast("E-mail invalide", true);
      sb.from("admins").insert({ email: email, nom: $("#e-nom").value.trim() || null, role: "equipe", voit_chiffres: $("#e-chiffres").checked }).then(function (r) { if (r.error) return erreur(r.error); toast("Accès donné à " + email); vEquipe(); });
    });
    sb.from("livraison").select("*").order("ordre").then(function (r) {
      sb.from("reglages").select("*").eq("cle", "interieur_par_article").maybeSingle().then(function (g) {
        $("#l-liv").innerHTML = '<p style="font-size:13px;color:var(--douce);margin-top:0">Les prix utilisés pour calculer les commandes. Modifie et clique sur Enregistrer.</p><table class="t"><tbody>' + r.data.map(function (l) { return "<tr><td>" + esc(l.commune) + '</td><td class="num"><input type="number" min="0" data-com="' + esc(l.commune) + '" value="' + l.prix + '" style="width:110px"></td></tr>'; }).join("") +
          '<tr><td><b>Intérieur du pays (par article)</b></td><td class="num"><input type="number" min="0" id="liv-int" value="' + (g.data ? g.data.valeur : 2000) + '" style="width:110px"></td></tr></tbody></table><button class="btn" id="liv-save" style="margin-top:12px">Enregistrer les tarifs</button>' +
          '<p style="font-size:12.5px;color:var(--douce)">Le site affiche encore les tarifs actuels : si tu les changes, préviens-moi pour mettre aussi la page Livraison à jour.</p>';
        $("#liv-save").addEventListener("click", function () {
          var ops = $$("[data-com]").map(function (i) { return sb.from("livraison").update({ prix: parseInt(i.value, 10) || 0 }).eq("commune", i.getAttribute("data-com")); });
          ops.push(sb.from("reglages").upsert({ cle: "interieur_par_article", valeur: parseInt($("#liv-int").value, 10) || 0 }));
          Promise.all(ops).then(function (rs) { var e = rs.filter(function (x) { return x.error; })[0]; if (e) return erreur(e.error); toast("Tarifs enregistrés"); });
        });
      });
    });
  }

  demarrer();
})();
