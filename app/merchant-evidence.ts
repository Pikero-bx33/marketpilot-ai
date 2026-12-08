import { assessCatalogueFit, dropshippingCatalogue } from "./dropshipping-catalogue";

export const merchant = {
  name: "Jeux Video Du Net",
  legalName: "JVO",
  siren: "795 240 027",
  siret: "795 240 027 00040",
  founded: "15 October 2013",
  registrySourceId: "official-register",
  registry: "https://annuaire-entreprises.data.gouv.fr/entreprise/795240027",
  checked: "2026-12-04",
  checkedLabel: "4 Dec 2026",
};

export const pixmaniaFrance =
  "https://www.pixmania.com/fr/fr/marchand/jeux-video-du-net.html";
const pixmaniaSpain =
  "https://www.pixmania.com/es/es/switch-oled-plus-pokemon-scarlet-consola-de-juegos-portatil-17-8-cm-7-64-gb-wifi-pantalla-tactil-negro-blanco-231698.html";
const pixmaniaItaly =
  "https://www.pixmania.com/it/it/ps5-eamp-modern-warfare-ii-pack-console-di-gioco-per-playstation-5-standard-156518.html";

export const markets = [
  { name: "France", source: pixmaniaFrance },
  { name: "Spain", source: pixmaniaSpain },
  { name: "Italy", source: pixmaniaItaly },
];

export const marketplaceEvidence = [
  {
    id: "cdiscount",
    name: "Cdiscount",
    countries: "France",
    status: "Offer observed",
    finding: "A PlayStation 5 offer named Jeux Video Du Net as the seller.",
    sources: [
      {
        id: "cdiscount-offer",
        label: "PlayStation 5 offer",
        url: "https://www.cdiscount.com/jeux-pc-video-console/ps5/sony-ps5-digital-slim-chassis/f-1035001-aaclb13989.html",
      },
    ],
  },
  {
    id: "e-leclerc",
    name: "E.Leclerc",
    countries: "France",
    status: "Offer observed",
    finding: "A console offer named Jeux Video Du Net as the seller.",
    sources: [
      {
        id: "e-leclerc-offer",
        label: "Console offer",
        url: "https://www.e.leclerc/fp/console-de-jeu-0634438874461",
      },
    ],
  },
  {
    id: "pixmania",
    name: "Pixmania",
    countries: "France, Spain, Italy",
    status: "Offers observed",
    finding:
      "The French seller profile showed offers, and Spanish and Italian listings named the seller. The delivery FAQ describes the local sites and delivery markets.",
    sources: [
      { id: "pixmania-fr", label: "French seller profile", url: pixmaniaFrance },
      { id: "pixmania-es", label: "Spanish offer", url: pixmaniaSpain },
      { id: "pixmania-it", label: "Italian offer", url: pixmaniaItaly },
      {
        id: "pixmania-delivery",
        label: "Delivery FAQ",
        url: "https://www.pixmania.com/fr/fr/aide-et-faq.html",
      },
    ],
  },
  {
    id: "carrefour",
    name: "Carrefour",
    countries: "France",
    status: "Seller profile",
    finding:
      "The seller details match JVO via former SIRET 795 240 027 00016. The older profile mentions Fnac as merchant-reported and includes an undated €4m claim. Current turnover is unknown. The storefront showed no products in the saved check.",
    sources: [
      { id: "carrefour-legal", label: "Seller details", url: "https://www.carrefour.fr/v/2562/legal" },
      { id: "carrefour-storefront", label: "Storefront", url: "https://www.carrefour.fr/v/2562" },
    ],
  },
  {
    id: "rue-du-commerce",
    name: "Rue du Commerce",
    countries: "France",
    status: "Seller profile",
    finding: "A JVO seller profile was listed. Current offers are unknown.",
    sources: [
      {
        id: "rue-du-commerce-profile",
        label: "Seller profile",
        url: "https://www.rueducommerce.fr/vendeur/1005303-jeux-video-du-net/",
      },
    ],
  },
  {
    id: "rakuten",
    name: "Rakuten",
    countries: "France",
    status: "Historical",
    finding: "The storefront is historical following Rakuten France’s marketplace closure.",
    sources: [
      {
        id: "rakuten-storefront",
        label: "Historical storefront",
        url: "https://fr.shopping.rakuten.com/boutique/JeuxVideoDuNet",
      },
      {
        id: "rakuten-closure",
        label: "Rakuten France",
        url: "https://fr.shopping.rakuten.com/?homescreen=1",
      },
    ],
  },
];

export const savedCatalogueFit = assessCatalogueFit([{
  category: "videoGames",
  value: "Saved console offers, including PlayStation and Nintendo Switch listings, identify Jeux Video Du Net as the seller.",
  sourceUrls: [marketplaceEvidence[0].sources[0].url, marketplaceEvidence[1].sources[0].url, pixmaniaSpain, pixmaniaItaly],
}]);

export const qualification = [
  { label: "Online selling", status: "Met" },
  { label: dropshippingCatalogue.criterion, status: savedCatalogueFit.status },
  { label: "Online selling for at least 2 years", status: "Unknown" },
  { label: "Current turnover", status: "Unknown" },
  { label: "Country-level transaction history", status: "Unknown" },
  { label: "Integration capacity", status: "Unknown" },
  { label: "Willingness to test a supplier", status: "Unknown" },
];

export const savedMerchantEvidence = {
  merchant,
  markets,
  marketplaceEvidence,
  qualification,
  savedCatalogueFit,
  recommendation: "Worth a discovery conversation",
  discoveryQuestion: "Would JVO test a small range of gaming accessories on an existing channel?",
};

export type GeneratedReport = {
  recommendation: string;
  findingIds: string[];
  discoveryQuestion: string;
};
