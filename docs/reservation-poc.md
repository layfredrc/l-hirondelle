# Réservation en ligne : démo et proposition

Statut (24/12/2026) : **démo**, à montrer aux gérants. Depuis le 26/12/2026, le site publié réserve en ligne avec le serveur (`docs/reservation-serveur.md`) ; cette démo sans serveur reste pour le local.

Serveur de test : `docs/reservation-serveur.md`.

## Voir la démo

- `npm run demo`, puis `/` (section Réserver), `/reservation/` et `/gestion/`. Ouvrir les deux dernières dans deux onglets : une réservation faite dans l'un apparaît dans l'autre.
- `npm run build:demo` : version statique dans `dist-demo/`, à héberger à part.
- `npm run build` (site publié) n'embarque ni le stockage de la démo, ni les réservations fictives.

## Ce que fait la démo

**Client**, d'après Fleur (`docs/fleur-audit.md` §4) :
- accueil : barre couverts / date / heure, puis « Trouver une table », qui ouvre la page déjà remplie ;
- `/reservation/` : l'aplat jaune de Fleur devient bleu. Couverts et date, grille de créneaux, coordonnées, confirmation ;
- écart avec Fleur : pas de champ « Heure » sur la page, la grille montre déjà toutes les heures du jour, midi et soir.

**Restaurant** (`/gestion/` dans la démo, application à part en vrai : dossier `gestion/`, shadcn/ui, thème neutre : la lisibilité pendant le service passe avant la DA du site) : journée par service, couverts attendus et pic de remplissage ; arrivés, pas venus, annuler, modifier ; ajout des réservations prises au téléphone ; fermeture d'un service ou de la journée (affichée sur le site) ; réglages.

**Règle de disponibilité** (`src/lib/booking.ts`) : une heure est proposée si, pendant toute la durée du repas, les couverts déjà présents plus les nouveaux tiennent dans la capacité. Pas de plan de table. Vérification : `node --experimental-strip-types scripts/check-booking.ts`.

## Ce que la démo ne fait pas

- **Aucun serveur** : les réservations restent dans le navigateur (`localStorage`). Le restaurant ne reçoit rien.
- **Aucun mot de passe** sur `/gestion/`.
- Aucun SMS ni e-mail de confirmation ou de rappel.

## Proposition pour la vraie version

1. **Serveur et base de données : fonctions Vercel + Neon (Postgres).** Le site est déjà sur Vercel. Les fonctions réutilisent `booking.ts` tel quel et enregistrent dans une transaction qui verrouille le service visé, pour que deux clients ne prennent pas la dernière table. Seul `src/lib/bookingStore.ts` est à remplacer. La page de gestion se rafraîchit toutes les 15 à 30 s tant qu'elle est ouverte.
   Neon plutôt que Supabase : base seule, facturée à l'usage, qui s'endort et se réveille seule. Supabase apporte en plus la connexion et le temps réel, mais met les projets gratuits en pause après une semaine calme.
2. **Connexion des gérants**, et protection du formulaire contre les robots.
3. **E-mails** : faits, avec Brevo (`docs/emails.md`) ; reste le lien pour annuler soi-même. SMS payant à l'envoi : plus tard, si les absences posent problème.
4. **Alerte au restaurant** à chaque réservation.
5. **Données personnelles** : durée de conservation, suppression automatique, mention d'information.

Alternative : TheFork, Zenchef ou les modules de Wix (`docs/fleur-audit.md` §10). Moins à maintenir, mais dépendance au fournisseur et à ses conditions. Le passage à Wix était la piste retenue le 21/12/2026 ; cette démo sert à comparer.

## À demander aux gérants

| Question | Hypothèse de la démo |
|---|---|
| Couverts réservables en même temps, terrasse comprise ou non | 24 |
| Durée d'une table | 1 h 30 |
| Dernière arrivée avant la fin du service | 45 min |
| Groupe maximum en ligne | 8 personnes |
| Délai minimum avant l'arrivée | 30 min |
| Confirmation automatique, ou validée par la maison | automatique |
| Qui tient l'agenda pendant le service, et sur quel appareil | — |

Les textes de `booking` et `staff` (`content.ts`) sont provisoires et à valider.
