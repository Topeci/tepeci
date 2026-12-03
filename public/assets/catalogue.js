/*
  CATALOGUE TEPECI — le seul fichier à modifier pour les produits et les tarifs.
  prix : nombre en FCFA (ex. 35000), ou null tant que le prix n'est pas fixé
  ancien : ancien prix barré (promo), sinon null
  cat : "tablettes" | "mardi-gras" | "jouets" | "accessoires"
  tags : mots utilisés par les filtres de la page
*/
window.TEPECI = {
  whatsapp: "2250708432774",
  whatsappAffiche: "07 08 43 27 74",

  livraison: {
    abidjan: [
      ["Angré", 1000], ["Cocody", 1000], ["Faya", 1000],
      ["Abatta", 1500], ["Abobo", 1500], ["Adjamé", 1500], ["Akouédo", 1500], ["Attécoubé", 1500],
      ["Bingerville", 1500], ["Plateau", 1500], ["Treichville", 1500],
      ["Anyama", 2000], ["Koumassi", 2000], ["Marcory", 2000], ["Port-Bouët", 2000], ["Yopougon", 2000], ["Zone 4", 2000],
      ["Anyama PK18", 2500], ["Grand-Bassam", 3000], ["Songon", 3000]
    ],
    interieurParArticle: 2000
  },

  produits: [
    {id:"vocca-spaceman", cat:"tablettes", marque:"VOCCA", nom:"Tablette enfant 7\" Spaceman avec stylet", prix:null, ancien:null, photo:"vocca", photos:["vocca","vocca2"], fit:"cover", nouveau:true, tags:["Enfant","7 pouces"]},
    {id:"sail-w25", cat:"tablettes", marque:"SAIL Air", nom:"Tablette enfant 7\" W25 – coque canard", prix:null, ancien:null, photo:"sail", fit:"cover", nouveau:true, tags:["Enfant","7 pouces"]},
    {id:"atouch-we10", cat:"tablettes", marque:"ATOUCH", nom:"Tablette enfant WE10 8,68\" avec support", prix:null, ancien:null, photo:"atouch", fit:"contain", nouveau:false, tags:["Enfant","8 pouces et +"]},
    {id:"desto", cat:"tablettes", marque:"Desto", nom:"Tablette PC portable Desto", prix:null, ancien:null, photo:"desto", fit:"contain", nouveau:false, tags:["Enfant","8 pouces et +"]},
    {id:"atouch-we10-blanc", cat:"tablettes", marque:"ATOUCH", nom:"Tablette WE10 – coloris blanc", prix:null, ancien:null, photo:"atouch-fille", fit:"cover", nouveau:false, tags:["Enfant","8 pouces et +"]},
    {id:"vocca-rose", cat:"tablettes", marque:"VOCCA", nom:"Tablette 7\" Spaceman – coloris rose", prix:null, ancien:null, photo:"vocca2", fit:"cover", nouveau:false, tags:["Enfant","7 pouces"]},

    // ——— Arrivage déc. 2026 (infos lues sur les cartons, à vérifier)
    {id:"discover-ivery-80", cat:"tablettes", marque:"Discover", nom:"Tablette Discover Ivery 80 African Edition 7\" avec clavier", spec:"8 Go RAM · 512 Go · écran IPS 7\" · caméras 8 + 5 MP · batterie 5 000 mAh · SIM + Wi-Fi · Android · clavier sans fil et étui", prix:30000, ancien:null, photo:"discover-ivery80-blanc", photos:["discover-ivery80-blanc","discover-ivery80"], fit:"cover", nouveau:true, tags:["Ado & adulte","7 pouces"]},
    {id:"lt-i17-pro-max", cat:"tablettes", marque:"Luxury Touch", nom:"Tablette Luxury Touch i17 Pro Max 10,1\" avec clavier", spec:"24 Go RAM · 1 To · Android 16 · carte SIM · écran 10,1\" Full Incell 800 × 1280 · clavier, souris et montre offerts", prix:60000, ancien:null, photo:"lt-i17-1", photos:["lt-i17-1","lt-i17-2"], fit:"cover", nouveau:true, tags:["Ado & adulte","8 pouces et +"]},
    {id:"idino-pad-a17", cat:"tablettes", marque:"iDino", nom:"Tablette iDino Pad-A17 7\"", spec:"8 Go RAM · 256 Go · 5G · Android 16 · double SIM · étui offert", prix:null, ancien:null, photo:"idino-a17", fit:"contain", nouveau:true, tags:["Ado & adulte","7 pouces","5G"]},
    {id:"idino-notepad-s26", cat:"tablettes", marque:"iDino", nom:"Tablette iDino Note Pad S26 8\" avec clavier", spec:"8 Go RAM · 512 Go · 5G · Android 16 · clavier, souris et stylet offerts", prix:null, ancien:null, photo:"idino-s26", fit:"contain", nouveau:true, tags:["Ado & adulte","8 pouces et +","5G"]},
    {id:"idino-air-pad", cat:"tablettes", marque:"iDino", nom:"Tablette iDino Air Pad 7\" avec clavier", spec:"8 Go RAM · 256 Go · 5G · Android 16 · clavier Bluetooth et étui offerts", prix:null, ancien:null, photo:"idino-airpad", fit:"contain", nouveau:true, tags:["Ado & adulte","7 pouces","5G"]},
    {id:"lt-k01", cat:"tablettes", marque:"Luxury Touch", nom:"Tablette Luxury Touch K01 avec clavier et souris", spec:"16 Go RAM · 1 To · clavier, souris, écouteurs et montre offerts", prix:null, ancien:null, photo:"lt-k01", fit:"cover", nouveau:true, tags:["Ado & adulte","8 pouces et +"]},
    {id:"lt-m10", cat:"tablettes", marque:"Luxury Touch", nom:"Tablette Luxury Touch M10 7\"", spec:"12 Go RAM · 512 Go · 5G · garantie 12 mois · étui et montre offerts", prix:null, ancien:null, photo:"lt-m10", fit:"cover", nouveau:false, tags:["Ado & adulte","7 pouces","5G"]},
    {id:"boat-b710", cat:"tablettes", marque:"boAt", nom:"Tablette boAt Electron Pad B710 7\"", spec:"8 Go RAM · 512 Go · 5G · caméras 10 + 15 MP · cadeaux offerts", prix:null, ancien:null, photo:"boat-b710", fit:"cover", nouveau:false, tags:["Ado & adulte","7 pouces","5G"]},
    {id:"boat-b706", cat:"tablettes", marque:"boAt", nom:"Tablette boAt Tab B706", spec:"8 Go RAM · 512 Go · 5G · double caméra · cadeaux offerts", prix:null, ancien:null, photo:"boat-b706", fit:"cover", nouveau:false, tags:["Ado & adulte","5G"]},
    {id:"boat-b803", cat:"tablettes", marque:"boAt", nom:"Tablette boAt Spark Tab B803 8\"", spec:"8 Go RAM · 512 Go · 5G · caméras 10 + 15 MP · étui, clavier et écouteurs offerts", prix:null, ancien:null, photo:"boat-b803", fit:"cover", nouveau:false, tags:["Ado & adulte","8 pouces et +","5G"]},
    {id:"boat-b704", cat:"tablettes", marque:"boAt", nom:"Tablette de jeu boAt TekTab B704 7\" avec poignées manettes", spec:"8 Go RAM · 256 Go · Android 13 · processeur octa-core · Play Store · batterie 5 000 mAh · carte SIM + Wi-Fi · caméras avant et arrière · prise jack · jeux et applis éducatives préinstallés · cadeaux offerts", prix:35000, ancien:null, photo:"boat-b704-blanc", photos:["boat-b704-blanc","boat-b704"], fit:"cover", nouveau:true, tags:["Enfant","Ado & adulte","7 pouces"]},
    {id:"atouch-orange-kit", cat:"tablettes", marque:"ATOUCH", nom:"Tablette ATOUCH orange + kit power bank et écouteurs", spec:"Avec power bank et écouteurs Bluetooth", prix:null, ancien:null, photo:"atouch-orange", fit:"cover", nouveau:false, tags:["Ado & adulte"]},
    {id:"lt-a88", cat:"tablettes", marque:"Luxury Touch", nom:"Tablette éducative Luxury Touch A88 7\" avec coque à poignée", spec:"Écran 7\" · 8 Go RAM · 128 Go · Android 10 · Wi-Fi (sans carte SIM) · double caméra · batterie 3 000 mAh (environ 4 h) · applis et jeux éducatifs préinstallés · câble micro-USB", prix:24900, ancien:null, photo:"a88-1", photos:["a88-1","a88-2"], fit:"cover", nouveau:true, tags:["Enfant","7 pouces"]},
    {id:"fltbry-f300", cat:"tablettes", marque:"Fltbry", nom:"Tablette enfant Fltbry F300 7\" avec coque à poignées", spec:"Écran tactile 7\" incassable · processeur quad-core · 8 Go RAM · 256 Go · Android · batterie 6 000 mAh · double caméra · Wi-Fi 5G · mode enfant et contrôle parental · Play Store · bleu, vert, rose ou violet · stylet et autocollants offerts", prix:27000, ancien:null, photo:"f300-1", photos:["f300-1","f300-2","f300-3","f300-4"], fit:"cover", nouveau:true, tags:["Enfant","7 pouces"]},
    {id:"lt-e2", cat:"tablettes", marque:"Luxury Touch", nom:"Tablette enfant Luxury Touch Kids Tab E2 7\"", spec:"Écran 7\" blindé · 8 Go RAM · 128 Go · batterie 3 000 mAh · coque anti-chocs · garantie 12 mois · sac, lunettes, montre et écouteurs offerts", prix:25000, ancien:null, photo:"lt-e2-blanc", photos:["lt-e2-blanc","lt-e2"], fit:"cover", nouveau:true, tags:["Enfant","7 pouces"]},
    {id:"lt-k03", cat:"tablettes", marque:"Luxury Touch", nom:"Tablette enfant Luxury Touch K03", spec:"8 Go RAM · 512 Go · coque bleue · cadeaux offerts", prix:null, ancien:null, photo:"lt-k03", fit:"cover", nouveau:false, tags:["Enfant"]},
    {id:"boat-b716", cat:"tablettes", marque:"boAt", nom:"Tablette enfant boAt B716 Kuromi", spec:"8 Go RAM · 512 Go · double caméra · cadeaux offerts", prix:null, ancien:null, photo:"boat-b716", fit:"cover", nouveau:true, tags:["Enfant"]},
    {id:"boat-b714", cat:"tablettes", marque:"boAt", nom:"Tablette enfant boAt B714 Princesse", spec:"8 Go RAM · 512 Go · double caméra · cadeaux offerts", prix:null, ancien:null, photo:"boat-b714", fit:"cover", nouveau:false, tags:["Enfant"]},
    {id:"coffret-valise", cat:"tablettes", marque:"TEPECI", nom:"Coffret tablette enfant avec valise et casque", spec:"Tablette, valise, casque audio et accessoires", prix:null, ancien:null, photo:"coffret-valise", fit:"cover", nouveau:false, tags:["Enfant"]},
    {id:"montre-c11", cat:"accessoires", marque:"Smartbarry", nom:"Montre connectée enfant Smartbarry C11 – bleue ou rose", spec:"Écran tactile 2,01\" · carte SIM : appels, appels vidéo, messages · localisation et bouton SOS pour les parents · caméra, réveil, calculatrice · batterie rechargeable", prix:null, ancien:null, photo:"montre-c11", fit:"contain", nouveau:true, tags:[]},
    {id:"montre-w008-pro", cat:"accessoires", marque:"Smartbarry", nom:"Montre connectée Smartbarry W008 Pro", spec:"Appels · messages · Bluetooth · santé et sport · écran tactile · appareil photo · musique · alarme · calculatrice", prix:10000, ancien:null, photo:"montre-w008", fit:"contain", nouveau:true, tags:[]},
    {id:"montre-w007", cat:"accessoires", marque:"Smartbarry", nom:"Montre connectée Smartbarry W007", spec:"Coloris noir, argent ou or", prix:null, ancien:null, photo:"montre-w007", fit:"cover", nouveau:true, tags:[]},

    {id:"pilote-hotesse", cat:"mardi-gras", marque:"TEPECI", nom:"Tenue pilote et hôtesse de l'air", prix:null, ancien:null, photo:"pilote", fit:"contain", nouveau:true, tags:["Métiers","Garçon","Fille"]},
    {id:"hotesse-valise", cat:"mardi-gras", marque:"TEPECI", nom:"Tenue hôtesse de l'air avec valise", prix:null, ancien:null, photo:"hotesse", fit:"cover", nouveau:true, tags:["Métiers","Fille"]},
    {id:"gendarme", cat:"mardi-gras", marque:"TEPECI", nom:"Tenue de gendarme", prix:null, ancien:null, photo:"gendarme", fit:"cover", nouveau:true, tags:["Métiers","Garçon"]},
    {id:"docteur", cat:"mardi-gras", marque:"TEPECI", nom:"Tenue de docteur avec accessoires", prix:null, ancien:null, photo:"docteur", fit:"contain", nouveau:false, tags:["Métiers","Garçon","Fille"]},
    {id:"infirmiere", cat:"mardi-gras", marque:"TEPECI", nom:"Tenue d'infirmière rose avec accessoires", prix:null, ancien:null, photo:"infirmiere", fit:"contain", nouveau:false, tags:["Métiers","Fille"]},
    {id:"chantier", cat:"mardi-gras", marque:"TEPECI", nom:"Tenue ouvrier de chantier avec outils", prix:null, ancien:null, photo:"chantier", fit:"cover", nouveau:false, tags:["Métiers","Garçon"]},
    {id:"robe-brodee", cat:"mardi-gras", marque:"TEPECI", nom:"Robe brodée avec sac", prix:null, ancien:null, photo:"robe", fit:"contain", nouveau:false, tags:["Robes","Fille"]},
    {id:"batman-noir", cat:"mardi-gras", marque:"TEPECI", nom:"Costume Batman noir", prix:null, ancien:null, photo:"batman-noir", fit:"contain", nouveau:false, tags:["Super-héros","Garçon"]},
    {id:"batman-gris", cat:"mardi-gras", marque:"TEPECI", nom:"Costume Batman gris", prix:null, ancien:null, photo:"batman-gris", fit:"contain", nouveau:false, tags:["Super-héros","Garçon"]},

    {id:"coffret-gt67", cat:"jouets", marque:"GT-67", nom:"Coffret cadeau 4-en-1 GT-67 Minions", spec:"Montre numérique · écouteurs sans fil · mini console de jeu SUP · étui en silicone Minions", prix:10000, ancien:null, photo:"coffret-gt67-blanc", photos:["coffret-gt67-blanc","coffret-gt67"], fit:"cover", nouveau:true, tags:["Jeux et consoles"]},
    {id:"sup-retro", cat:"jouets", marque:"SUP", nom:"Console de jeux rétro SUP – branchement télé", prix:null, ancien:null, photo:"sup", fit:"cover", nouveau:true, tags:["Jeux et consoles","6-9 ans","10 ans et +"]}
  ]
};
