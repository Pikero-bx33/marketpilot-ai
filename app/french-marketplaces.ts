// Owner-supplied research leads for France. A listing here does not establish
// third-party selling, French availability or a relationship with a merchant.
export const frenchMarketplaces = {
  "Généralistes": {
    Amazon: "amazon.fr", Cdiscount: "cdiscount.com", eBay: "ebay.fr", Carrefour: "carrefour.fr",
    Auchan: "auchan.fr", "E.Leclerc": "e.leclerc", Intermarché: "intermarche.com", Kaufland: "kaufland.fr",
    AliExpress: "aliexpress.com", Temu: "temu.com", Fruugo: "fruugo.fr", Joom: "joom.com", "TikTok Shop": "shop.tiktok.com",
  },
  "High-tech, informatique et électroménager": {
    Fnac: "fnac.com", Darty: "darty.com", Boulanger: "boulanger.com", "Rue du Commerce": "rueducommerce.fr",
    Ubaldi: "ubaldi.com", LDLC: "ldlc.com", "Materiel.net": "materiel.net", Pixmania: "pixmania.com",
    MacWay: "macway.com", "Back Market": "backmarket.fr", Conrad: "conrad.fr", PcComponentes: "pccomponentes.fr",
  },
  "Maison, mobilier, décoration et literie": {
    BUT: "but.fr", Conforama: "conforama.fr", "Maisons du Monde": "maisonsdumonde.com", "La Redoute": "laredoute.fr",
    "Vente-unique": "vente-unique.com", vidaXL: "vidaxl.fr", Mathon: "mathon.fr", "BHV Marais": "bhv.fr",
  },
  "Bricolage, jardin et outdoor": {
    ManoMano: "manomano.fr", "Leroy Merlin": "leroymerlin.fr", Castorama: "castorama.fr", "Brico Dépôt": "bricodepot.fr",
    Bricomarché: "bricomarche.com", Bricorama: "bricorama.fr", "Brico Cash": "bricocash.fr", Bricoman: "bricoman.fr",
    Truffaut: "truffaut.com", Jardiland: "jardiland.com", "Gamm vert": "gammvert.fr", Spareka: "spareka.fr",
    Distriartisan: "distriartisan.fr", Wooday: "wooday.fr",
  },
  "Sport et loisirs": {
    Decathlon: "decathlon.fr", Alltricks: "alltricks.fr", "Label-Park": "label-park.com", Bulevip: "bulevip.com",
  },
  "Mode, chaussures et accessoires": {
    Zalando: "zalando.fr", Spartoo: "spartoo.com", Sarenza: "sarenza.com", "Galeries Lafayette": "galerieslafayette.com",
    Printemps: "printemps.com", "Place des Tendances": "placedestendances.com", Kiabi: "kiabi.com",
    "Atlas For Men": "atlasformen.fr", SHEIN: "fr.shein.com", YOOX: "yoox.com", "Secret Sales": "secretsales.com",
    "Des Marques & Vous": "des-marques-et-vous.com", Maty: "maty.com",
  },
  "Jouets, puériculture, culture et loisirs créatifs": {
    Cultura: "cultura.com", "Nature & Découvertes": "natureetdecouvertes.com", Vertbaudet: "vertbaudet.fr",
    IDKIDS: "idkids.fr", Bebeboutik: "bebeboutik.fr", Creavea: "creavea.com", AbeBooks: "abebooks.fr",
    Etsy: "etsy.com", "Un Grand Marché": "ungrandmarche.fr", Reverb: "reverb.com",
  },
  "Alimentation, vin et produits responsables": {
    Greenweez: "greenweez.com", Pourdebon: "pourdebon.com", "La Ruche qui dit Oui !": "laruchequiditoui.fr",
    Twil: "twil.fr", "Les Grappes": "lesgrappes.com",
  },
  "Beauté et bien-être": { Nocibé: "nocibe.fr", Slood: "slood.com" },
  "Animalerie": { Animalis: "animalis.com", Zooplus: "zooplus.fr" },
  "Automobile et pièces détachées": {
    AUTODOC: "auto-doc.fr", Opisto: "opisto.fr", "La Bourse Aux Pièces": "labourseauxpieces.fr",
  },
  "Ventes privées et déstockage": { Veepee: "veepee.fr", Showroomprivé: "showroomprive.com" },
  "Seconde main, enchères et petites annonces": {
    Leboncoin: "leboncoin.fr", Vinted: "vinted.fr", "Vestiaire Collective": "vestiairecollective.com",
    Selency: "selency.fr", Catawiki: "catawiki.com", Delcampe: "delcampe.net",
  },
  "B2B": {
    Ankorstore: "ankorstore.com", Faire: "faire.com", METRO: "metro.fr", RETIF: "retif.eu",
    ManoManoPro: "manomano.fr", "Amazon Business": "business.amazon.fr", Alibaba: "alibaba.com",
    "La Poste": "laposte.fr", "Matériel CHR Pro": "materiel-chr-pro.com",
  },
};

const priorities = new Set([
  "Amazon", "Cdiscount", "eBay", "Carrefour", "Auchan", "E.Leclerc", "Kaufland",
  "Fnac", "Darty", "Boulanger", "Rue du Commerce", "Ubaldi", "LDLC", "Back Market",
  "BUT", "Conforama", "Maisons du Monde", "La Redoute", "Vente-unique",
  "ManoMano", "Leroy Merlin", "Castorama", "Truffaut", "Decathlon", "Cultura",
]);

export const frenchMarketplaceGuide = Object.entries(frenchMarketplaces).map(([category, platforms]) => ({
  category,
  priority: Object.entries(platforms).filter(([name]) => priorities.has(name)).map(([, host]) => host),
  additional: Object.entries(platforms).filter(([name]) => !priorities.has(name)).map(([, host]) => host),
}));
