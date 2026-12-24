# Commande à emporter : démo

Référence étudiée le 24/12/2026 : la page de commande de Baan Thaï 2 (`www.baanthai2.fr/online-ordering`, Wix Restaurants), sur ordinateur et mobile, jusqu'au panier. Aucune commande passée ; la page de paiement n'a pas été ouverte. Structure et parcours repris ; ni leurs photos ni leurs textes.

## Voir la démo

`npm run demo`, puis `/commander/` (client) et `/gestion/#commandes` (restaurant), dans deux onglets : une commande passée dans l'un apparaît dans l'autre, et le client voit son statut changer. Tout reste dans le navigateur. Absente du site publié et du serveur de test.

## Ce qu'on a repris de Wix

| Wix | Chez nous |
|---|---|
| Bandeau photo, titre, « Accepte les commandes », minimum | Pareil : la devanture ; le minimum ne s'affiche que s'il existe |
| Heure et adresse de retrait, « Modifier » | Pareil |
| Rubriques collées en haut, « Voir le panier (n) » à droite, en bas sur mobile | Pareil, avec le total |
| Cases en 3 colonnes : nom, description, prix, photo, « + » | Pareil ; sans photo qui corresponde, le nom chinois au pinceau |
| « + » ajoute, puis devient un compteur | Pareil ; un menu ouvre d'abord ses choix |
| Fiche : options, note de 200 caractères, quantité, prix sur le bouton | Pareil |
| Panier latéral, puis page panier, puis paiement | Panier latéral, puis nom et téléphone, sur la même page |
| Plat « Indisponible » grisé | « Épuisé » |

## Ce qu'on a changé

- Pas de fenêtre surgissante : celle de Baan Thaï recouvre la carte au bout de quelques secondes.
- Pas d'onglet « À emporter » quand c'est le seul mode.
- Une option obligatoire n'est jamais choisie d'office (chez eux, « Végétarien » est coché d'avance sur le Pad Thaï).
- « Dès que possible » et une heure au choix ; chez eux, une seule option et rien n'est coché.
- Le minimum manquant s'affiche dans le panier latéral, pas une page plus loin.
- Pas de compte, pas de code promo, paiement sur place.
- Suivi de la commande sur la page de confirmation.

## Côté restaurant

Trois colonnes (Nouvelles, En préparation, Prêtes), nom chinois en premier, précisions du client surlignées, pause des commandes, plats épuisés, réglages (préparation, commandes par quart d'heure, minimum).

## Règles (`src/lib/order.ts`)

Retrait pendant les services, tous les quarts d'heure, après le temps de préparation, jusqu'à 7 jours. Contrôle refait à l'envoi : plat épuisé, heure prise, commandes suspendues. Prix figés à la commande. Vérification : `node --experimental-strip-types scripts/check-order.ts`.

## À demander à la maison

1. Quels plats partent à emporter (plaque chauffante, bar entier vapeur) ? Au même prix, menus compris ?
2. Temps de préparation (30 min ici), commandes par quart d'heure (4), montant minimum (aucun) : chiffres d'essai.
3. Paiement sur place ou en ligne ? En ligne protège des commandes jamais retirées, mais ajoute un prestataire et des frais.
4. Allergènes : quelle information afficher avant la commande ?
5. Qui regarde l'écran pendant le service, et faut-il un son ou une imprimante ?

## Avant une vraie mise en ligne

Serveur (mêmes bases que la réservation : `docs/reservation-serveur.md`), alerte sonore, confirmation par e-mail ou SMS, protection contre les fausses commandes, vraies photos des plats.
