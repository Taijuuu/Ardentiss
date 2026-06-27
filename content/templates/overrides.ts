// ⚠ SAMPLE — modèles emblématiques plus détaillés, à titre d'exemple. À remplacer
// par le contenu validé (PASSI / juriste). Aucune affirmation réglementaire dure.
import type { Template } from "@/lib/model";

export const overrides: Record<string, Template> = {
  "gov-pssi": [
    { heading: "1. Engagement de la direction", body: "⚠ SAMPLE. La direction de {{raison_sociale}} s'engage à protéger son système d'information. [À COMPLÉTER : déclaration signée]" },
    { heading: "2. Objet & périmètre", body: "⚠ SAMPLE. {{raison_sociale}} ({{forme_juridique}}, {{taille}}) — périmètre : {{perimetre}}. Secteur : {{secteur}}." },
    { heading: "3. Référence réglementaire", body: "Politique établie au titre de l'article {{article}} de la directive NIS2." },
    { heading: "4. Organisation de la sécurité", body: "⚠ SAMPLE. RSSI / correspondant : {{rssi}}. [À COMPLÉTER : comité, instances]" },
    { heading: "5. Principes de sécurité", body: "⚠ SAMPLE — à remplacer par les principes validés. [À COMPLÉTER]" },
    { heading: "6. Mesures déjà en place", body: "⚠ SAMPLE. Déclarées à l'intake : {{mesures}}." },
    { heading: "7. Révision", body: "⚠ SAMPLE. Approuvée le {{date}}. Révision annuelle." },
  ],
  "inc-journal": [
    { heading: "1. Objet", body: "⚠ SAMPLE. Journal des incidents de sécurité de {{raison_sociale}}." },
    { heading: "2. Référence réglementaire", body: "Tenu au titre de l'article {{article}}." },
    { heading: "3. Colonnes du journal", body: "⚠ SAMPLE — colonnes : identifiant, date de détection, source, description, classification, impact, mesures, statut, date de clôture. [À COMPLÉTER]" },
    { heading: "4. Responsable", body: "⚠ SAMPLE. Tenu par : {{rssi}}." },
  ],
  "notif-72h": [
    { heading: "1. Entité notifiante", body: "⚠ SAMPLE. {{raison_sociale}} — contact {{rssi}}. Destinataire : CSIRT / ANSSI {{csirt}}." },
    { heading: "2. Cadre", body: "Notification d'incident à 72 h au titre de l'article {{article}}." },
    { heading: "3. Évaluation initiale", body: "⚠ SAMPLE — à compléter lors de l'incident : gravité, type de menace, indicateurs de compromission, impact transfrontalier éventuel. [À COMPLÉTER]" },
    { heading: "4. Mesures d'atténuation", body: "⚠ SAMPLE. [À COMPLÉTER]" },
  ],
  "bcp-sauvegarde": [
    { heading: "1. Objet", body: "⚠ SAMPLE. Politique de sauvegarde et de restauration de {{raison_sociale}}." },
    { heading: "2. Périmètre", body: "⚠ SAMPLE. {{perimetre}}." },
    { heading: "3. Référence réglementaire", body: "Exigence NIS2 : {{article}}." },
    { heading: "4. Règles de sauvegarde", body: "⚠ SAMPLE — fréquence, rétention, externalisation, chiffrement. [À COMPLÉTER]" },
    { heading: "5. Tests de restauration", body: "⚠ SAMPLE — fréquence et modalités des tests de restauration. [À COMPLÉTER]" },
    { heading: "6. Révision", body: "⚠ SAMPLE. Approuvée le {{date}}. Responsable : {{rssi}}." },
  ],
  "supply-registre": [
    { heading: "1. Objet", body: "⚠ SAMPLE. Registre des fournisseurs critiques de {{raison_sociale}}." },
    { heading: "2. Référence réglementaire", body: "Tenu au titre de l'article {{article}}." },
    { heading: "3. Fournisseurs critiques", body: "⚠ SAMPLE — fournisseurs déclarés à l'intake : {{fournisseurs}}. [À COMPLÉTER : criticité, données accédées, évaluation]" },
    { heading: "4. Tenue du registre", body: "⚠ SAMPLE. Responsable : {{rssi}}. Mise à jour : [À COMPLÉTER]." },
  ],
};
