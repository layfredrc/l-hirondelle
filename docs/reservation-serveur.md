# Serveur de test de la réservation

Fonctions Vercel (`api/`) + base Neon (Postgres). Il ne vit que sur l'aperçu Vercel de la branche `claude/determined-cerf-hpwrr2`. Le site public n'a ni les pages ni l'API : sans la variable `VITE_BOOKING=api`, l'API répond 404.

## Mise en route (une fois)

1. **Base.** Vercel → projet `l-hirondelle` → Storage → créer une base Neon, région **Francfort**, et la relier au projet pour l'environnement **Preview seulement**. Cela ajoute `DATABASE_URL`. Ne pas activer la création d'une base par aperçu.
2. **Tables.** Ouvrir la base dans Neon → SQL Editor → coller tout `db/schema.sql` → Run.
3. **Variables.** Vercel → Settings → Environment Variables, environnement **Preview**, limité à la branche ci-dessus :

   | Nom | Valeur |
   |---|---|
   | `VITE_BOOKING` | `api` |
   | `STAFF_PASSWORD` | le mot de passe du back-office, long et propre à cet usage |
   | `SESSION_SECRET` | 32 caractères aléatoires ou plus (`openssl rand -hex 32`) |

4. **Redéployer** le dernier aperçu de la branche (Deployments → ⋯ → Redeploy). Les variables ne s'appliquent qu'aux nouveaux déploiements.
5. **Essayer** `/reservation/` sur un téléphone et `/gestion/` sur un autre appareil.

Vercel protège par défaut les aperçus par une connexion : pour les gérants, créer un lien de partage depuis l'aperçu.

## Comment ça marche

- `api/booking.ts` : disponibilités (sans nom ni téléphone) et réservation. `api/staff.ts` : l'agenda, connexion obligatoire. `api/session.ts` : connexion.
- Les règles sont celles de l'écran (`src/lib/booking.ts`), recontrôlées au moment d'enregistrer sous un verrou par jour : la dernière table ne part qu'une fois.
- Une demande renvoyée après une coupure garde son identifiant : pas de doublon.
- Limites par visiteur : 10 réservations par heure, 10 essais de mot de passe par quart d'heure. L'adresse IP est hachée, jamais gardée en clair.
- Changer `STAFF_PASSWORD` puis redéployer déconnecte tous les appareils.
- Serveur muet : le client voit le numéro de téléphone ; la maison voit que la liste peut dater.

## Vérifier

- `TEST_DATABASE_URL=postgres://…@localhost/… node --experimental-strip-types scripts/check-api.ts` : base **locale et jetable**, ses tables sont effacées.
- `npm run dev:api` : le site avec le serveur en local, variables dans `.env.local` (jamais commité).

## Avant une vraie mise en ligne

E-mails (confirmation, rappel, alerte au restaurant), un compte par personne, durée de conservation et suppression automatique des données, retour en arrière de 7 jours (offre Neon payante), chiffres réels des gérants.
