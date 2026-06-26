export const siteConfig = {
  name: "Ardentis",
  tagline: "Votre préparation NIS2, mesurée et documentée",
  domain: "ardentis.fr",
  url: "https://ardentis.fr",
  contactEmail: "contact@ardentis.fr",
  legalEntity: "Ardentis SAS",
} as const;

export type SiteConfig = typeof siteConfig;
