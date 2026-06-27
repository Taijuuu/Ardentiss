// ⚠ SAMPLE — squelettes structurels par type de document. Aucun contenu
// réglementaire dur : structure + placeholders à remplacer par le contenu validé.
import type { DocType, Template } from "@/lib/model";

const revision: { heading: string; body: string } = {
  heading: "Révision & approbation",
  body: "⚠ SAMPLE. Document « {{titre}} » établi pour {{raison_sociale}}. Approuvé par la direction le {{date}}. Révision au minimum annuelle. [À COMPLÉTER : visa / version]",
};

export const skeletons: Record<DocType, Template> = {
  politique: [
    { heading: "1. Objet", body: "⚠ SAMPLE — à remplacer. La présente politique « {{titre}} » définit les règles applicables au sein de {{raison_sociale}}. [À COMPLÉTER : objet précis]" },
    { heading: "2. Périmètre", body: "⚠ SAMPLE. Périmètre / système d'information concerné : {{perimetre}}." },
    { heading: "3. Référence réglementaire", body: "Exigence NIS2 : {{article}}. ⚠ SAMPLE — citer les références internes applicables." },
    { heading: "4. Rôles & responsabilités", body: "⚠ SAMPLE. Responsable sécurité : {{rssi}}. [À COMPLÉTER : autres rôles]" },
    { heading: "5. Règles", body: "⚠ SAMPLE — à remplacer par les règles validées par votre RSSI / juriste. [À COMPLÉTER]" },
    revision,
  ],
  procedure: [
    { heading: "1. Objet", body: "⚠ SAMPLE. La procédure « {{titre}} » décrit les étapes opérationnelles applicables au sein de {{raison_sociale}}. [À COMPLÉTER]" },
    { heading: "2. Périmètre", body: "⚠ SAMPLE. Périmètre : {{perimetre}}." },
    { heading: "3. Référence réglementaire", body: "Exigence NIS2 : {{article}}." },
    { heading: "4. Déroulement", body: "⚠ SAMPLE — décrire les étapes. [À COMPLÉTER : étapes 1..n]" },
    { heading: "5. Rôles", body: "⚠ SAMPLE. Pilote : {{rssi}}. [À COMPLÉTER]" },
    { heading: "6. Enregistrements", body: "⚠ SAMPLE — preuves produites par la procédure. [À COMPLÉTER]" },
    revision,
  ],
  plan: [
    { heading: "1. Objet", body: "⚠ SAMPLE. Le plan « {{titre}} » formalise les dispositions de {{raison_sociale}}. [À COMPLÉTER]" },
    { heading: "2. Périmètre", body: "⚠ SAMPLE. Périmètre : {{perimetre}}." },
    { heading: "3. Référence réglementaire", body: "Exigence NIS2 : {{article}}." },
    { heading: "4. Objectifs & scénarios", body: "⚠ SAMPLE — objectifs (RTO/RPO le cas échéant) et scénarios. [À COMPLÉTER]" },
    { heading: "5. Dispositions & procédures", body: "⚠ SAMPLE. [À COMPLÉTER]" },
    { heading: "6. Tests & exercices", body: "⚠ SAMPLE — modalités de test. [À COMPLÉTER]" },
    revision,
  ],
  registre: [
    { heading: "1. Objet", body: "⚠ SAMPLE. Le registre « {{titre}} » est tenu par {{raison_sociale}}. [À COMPLÉTER]" },
    { heading: "2. Référence réglementaire", body: "Exigence NIS2 : {{article}}." },
    { heading: "3. Structure du registre", body: "⚠ SAMPLE — colonnes attendues : [À COMPLÉTER : identifiant, description, responsable, date, statut…]" },
    { heading: "4. Modalités de tenue", body: "⚠ SAMPLE. Responsable de la tenue : {{rssi}}. Fréquence de mise à jour : [À COMPLÉTER]" },
    revision,
  ],
  notification: [
    { heading: "1. Entité notifiante", body: "⚠ SAMPLE. Entité : {{raison_sociale}}. Contact : {{rssi}}. Destinataire : CSIRT / ANSSI {{csirt}}." },
    { heading: "2. Référence réglementaire", body: "Notification au titre de l'article {{article}} (cinétique NIS2)." },
    { heading: "3. Informations sur l'incident", body: "⚠ SAMPLE — à compléter au moment de l'incident. Date/heure de détection : [À COMPLÉTER]. Nature : [À COMPLÉTER]. Impact : [À COMPLÉTER]." },
    { heading: "4. Mesures prises", body: "⚠ SAMPLE. [À COMPLÉTER : mesures de confinement / remédiation]" },
    { heading: "5. Suites", body: "⚠ SAMPLE. [À COMPLÉTER : prochaines étapes / rapport attendu]" },
  ],
  formulaire: [
    { heading: "1. Objet", body: "⚠ SAMPLE. Le formulaire « {{titre}} » est utilisé par {{raison_sociale}}. [À COMPLÉTER]" },
    { heading: "2. Référence réglementaire", body: "Exigence NIS2 : {{article}}." },
    { heading: "3. Champs à renseigner", body: "⚠ SAMPLE — champs : [À COMPLÉTER : intitulé, valeur, responsable, date]" },
    { heading: "4. Validation", body: "⚠ SAMPLE. Validé par : {{rssi}}. Date : {{date}}." },
    revision,
  ],
};
