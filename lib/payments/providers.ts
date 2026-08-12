/**
 * Architecture de préparation pour les futures intégrations Orange Money et
 * MTN MoMo — Phase 3.
 *
 * ============================================================
 * AUCUNE INTÉGRATION RÉELLE N'EXISTE ICI.
 * ============================================================
 *
 * Ce fichier ne contient QUE la forme (interface) que devront respecter les
 * futurs connecteurs de paiement mobile. Aucune méthode n'appelle un
 * quelconque endpoint réseau, n'invente de contrat d'API, ni ne simule une
 * confirmation de paiement comme si elle provenait réellement d'Orange ou
 * de MTN. Tant que ce module n'est pas remplacé par une vraie implémentation
 * (avec les identifiants et contrats ci-dessous), NEYAM fonctionne
 * exclusivement en paiement enregistré administrativement : un
 * administrateur constate qu'un paiement a été reçu (espèces, dépôt
 * opérateur vérifié manuellement, virement) et l'enregistre via
 * `record_payment()` (supabase/migrations/20260812090006_phase3_functions.sql).
 *
 * Ce qui sera nécessaire pour activer une intégration réelle plus tard :
 *
 * 1. Compte marchand ("merchant account")
 *    - Un contrat commercial signé avec Orange Cameroun / MTN Cameroun.
 *    - Un identifiant marchand (`merchant_id`) fourni par l'opérateur.
 *
 * 2. Identifiants API (secrets — jamais commités dans le dépôt)
 *    - Orange Money : `client_id`, `client_secret`, `merchant_key`
 *      (OAuth2 client-credentials selon la documentation Orange Developer).
 *    - MTN MoMo : `subscription_key` (Ocp-Apim-Subscription-Key), `api_user`,
 *      `api_key`, obtenus via le portail MTN MoMo Developer.
 *    - Stockage attendu : variables d'environnement serveur uniquement
 *      (jamais exposées au client), jamais en base de données en clair.
 *
 * 3. Environnements sandbox vs production
 *    - Chaque opérateur fournit un environnement de test (sandbox) avec ses
 *      propres identifiants et son propre point d'entrée réseau, distinct
 *      de la production. Le passage en production nécessite une validation
 *      contractuelle par l'opérateur (souvent après audit de sécurité).
 *
 * 4. Flux de paiement (initiation)
 *    - Appel serveur → serveur pour initier une demande de paiement
 *      ("collection request") vers le numéro du client, avec un montant et
 *      une référence de transaction interne.
 *    - Le client confirme le paiement sur son téléphone (USSD ou
 *      application opérateur) — NEYAM n'a aucun contrôle direct sur cette
 *      étape.
 *
 * 5. Webhook de confirmation
 *    - L'opérateur notifie NEYAM de manière asynchrone (webhook HTTP) une
 *      fois le paiement confirmé ou échoué. Il faudra :
 *      - Un endpoint public dédié (ex. `/api/webhooks/orange-money`),
 *        séparé du reste de l'API authentifiée.
 *      - Vérification de signature (HMAC ou JWT selon l'opérateur) pour
 *        garantir que la requête provient réellement de l'opérateur et non
 *        d'un tiers malveillant — condition non négociable avant de
 *        marquer un paiement comme confirmé automatiquement.
 *      - Idempotence : le même webhook peut être livré plusieurs fois.
 *
 * 6. Rapprochement
 *    - Même avec un webhook fiable, conserver une possibilité de
 *      rapprochement manuel administratif (ce que `record_payment()` fait
 *      déjà) pour couvrir les cas de webhook manqué ou de litige.
 *
 * Tant que ces éléments ne sont pas réunis et validés avec l'opérateur,
 * `initiate()` et `verify()` ci-dessous doivent rester non implémentés.
 */

export type PaymentProviderName = "orange_money" | "mtn_momo";

export interface PaymentInitiationRequest {
  /** Montant entier en FCFA — jamais de flottant. */
  amount: number;
  /** Numéro de téléphone du payeur, format local camerounais. */
  payerPhone: string;
  /** Référence de transaction interne NEYAM (ex. numéro de paiement). */
  internalReference: string;
}

export interface PaymentInitiationResult {
  /** Identifiant de transaction retourné par l'opérateur. */
  providerReference: string;
  status: "pending";
}

export interface PaymentVerificationResult {
  providerReference: string;
  status: "pending" | "successful" | "failed";
}

/**
 * Contrat que devra respecter tout futur connecteur de paiement mobile.
 * Volontairement minimal : l'initiation et la vérification sont les deux
 * seules opérations nécessaires au flux "paiement mobile" ; tout le reste
 * (commission, revenu, facture) reste géré par `record_payment()` côté
 * base de données, indépendamment de l'opérateur utilisé.
 */
export interface PaymentProvider {
  readonly name: PaymentProviderName;
  initiate(request: PaymentInitiationRequest): Promise<PaymentInitiationResult>;
  verify(providerReference: string): Promise<PaymentVerificationResult>;
}

class NotImplementedPaymentProvider implements PaymentProvider {
  constructor(readonly name: PaymentProviderName) {}

  async initiate(): Promise<PaymentInitiationResult> {
    throw new Error(
      `Intégration ${this.name} non disponible : aucun compte marchand ni identifiant API ` +
        "n'est configuré. Voir la documentation dans lib/payments/providers.ts. " +
        "Utilisez l'enregistrement administratif d'un paiement (record_payment) en attendant.",
    );
  }

  async verify(): Promise<PaymentVerificationResult> {
    throw new Error(
      `Intégration ${this.name} non disponible : aucun webhook ni endpoint de vérification ` +
        "n'est configuré. Voir la documentation dans lib/payments/providers.ts.",
    );
  }
}

/** Placeholder — ne jamais appeler en production tant que non implémenté. */
export class OrangeMoneyProvider extends NotImplementedPaymentProvider {
  constructor() {
    super("orange_money");
  }
}

/** Placeholder — ne jamais appeler en production tant que non implémenté. */
export class MtnMomoProvider extends NotImplementedPaymentProvider {
  constructor() {
    super("mtn_momo");
  }
}
