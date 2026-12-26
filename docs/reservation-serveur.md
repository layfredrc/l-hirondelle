# Serveur de la réservation et de la commande à emporter

Un seul dépôt, **deux projets Vercel**, une base Neon (Postgres) avec un accès par projet.

| | Site public | Back-office |
|---|---|---|
| Projet Vercel | `l-hirondelle` (existant) | `l-hirondelle-gestion` (à créer) |
| Root Directory | vide | `gestion` |
| Fonctions | `api/booking.ts`, `api/order.ts` | `gestion/api/staff.ts`, `gestion/api/orders.ts`, `gestion/api/history.ts`, `gestion/api/customers.ts`, `gestion/api/session.ts`, `gestion/api/reminders.ts`, `gestion/api/printer.ts` |
| Accès à la base | `hirondelle_site` : places prises, ajout d'une réservation ; aucun nom ni téléphone lisible (pareil pour les commandes) | `hirondelle_gestion` : l'agenda et les commandes |

Un seul comportement partout (26/12/2026) : le site publié et ses aperçus réservent et commandent en ligne, sans interrupteur. Sans `DATABASE_URL`, les pages renvoient vers le téléphone. Tant que la maison n'est pas prête, un bandeau « Version de test » reste en haut de `/reservation/` et `/commander/`.

## Mise en route (une fois)

Avant : la branche doit être fusionnée dans `main`, sinon Vercel ne trouve pas le dossier `gestion`.

1. **Base.** Sur **neon.com** directement, créer un projet, région **Francfort**. Ne pas passer par Vercel → Storage : l'intégration donnerait au site l'accès du propriétaire de la base (le serveur le refuse).
2. **Tables et accès.** Neon → SQL Editor → coller tout `db/schema.sql` → Run.
3. **Mots de passe des deux accès.** Les accès créés par SQL n'ont pas de mot de passe, et « Reset password » est refusé (« cannot update password for role without password »). Générer deux mots de passe différents (`openssl rand -hex 24`), puis dans SQL Editor :

   ```sql
   alter role hirondelle_site with login password 'PREMIER_MOT_DE_PASSE';
   alter role hirondelle_gestion with login password 'SECOND_MOT_DE_PASSE';
   ```

4. **Adresses de connexion.** Neon → Connect → choisir le rôle, garder « Connection pooling » → copier. Une adresse par rôle. Si le mot de passe y est masqué ou absent, le mettre soi-même : `postgresql://ROLE:MOT_DE_PASSE@…`.
5. **Site.** Vercel → `l-hirondelle` → Settings → Environment Variables, environnements **Production et Preview** :

   | Nom | Valeur |
   |---|---|
   | `DATABASE_URL` | l'adresse de `hirondelle_site` |

6. **Back-office.** Vercel → Add New → Project → le même dépôt. Nom `l-hirondelle-gestion`, **Root Directory `gestion`**, et ces variables :

   | Nom | Valeur |
   |---|---|
   | `DATABASE_URL` | l'adresse de `hirondelle_gestion` |
   | `STAFF_PASSWORD` | le mot de passe du back-office, long et propre à cet usage |
   | `SESSION_SECRET` | 32 caractères aléatoires ou plus (`openssl rand -hex 32`) |

7. **Redéployer** l'aperçu du site : les variables ne valent que pour les nouveaux déploiements.
8. **Essayer** : `/reservation/` sur l'aperçu du site, et l'adresse du projet `l-hirondelle-gestion` sur un autre appareil.

Les aperçus Vercel demandent en principe une connexion : pour les gérants, créer un lien de partage.

« Le serveur ne répond pas » à l'écran : regarder les Logs du projet Vercel, le message dit quelle variable vérifier.

Les fonctions tournent à **Francfort** (`regions: fra1` dans `vercel.json` et `gestion/vercel.json`), à côté de la base. Si la base est créée ailleurs, changer cette région : chaque action fait plusieurs allers-retours.

## Mettre à jour la base

Quand `db/schema.sql` change : le recoller en entier dans Neon → SQL Editor → Run, **avant** de fusionner. Les données et les mots de passe restent. Sans cela, le back-office en ligne affiche « Le serveur ne répond pas ».

E-mails : variables et réglages dans `docs/emails.md`.

## Comment ça marche

- Les règles sont celles de l'écran (`src/lib/booking.ts`), recontrôlées au moment d'enregistrer sous un verrou par jour, commun aux deux projets : la dernière table ne part qu'une fois.
- Une demande renvoyée après une coupure garde son identifiant : pas de doublon.
- Limites par visiteur : 10 réservations par heure, 10 essais de mot de passe par quart d'heure. L'adresse IP est hachée, jamais gardée en clair.
- Le back-office n'accepte aucun script extérieur ni affichage dans une autre page (`gestion/vercel.json`).
- Changer `STAFF_PASSWORD` puis redéployer déconnecte tous les appareils.
- Serveur muet : le client voit le numéro de téléphone ; la maison voit que la liste peut dater.

## Vérifier

- `TEST_DATABASE_URL=postgres://…@localhost/… node --experimental-strip-types scripts/check-api.ts` : base **locale et jetable**, ses tables sont effacées.
- En local : `npm run dev` (site, variables dans `.env.local`) et `npm run dev:gestion` (back-office, variables dans `gestion/.env.local`) ; jamais commités.

## Avant l'ouverture aux vrais clients

Retirer le bandeau de test (`booking.demo`, `order.demo` dans `src/data/content.ts`), `TEST` à `false` dans `src/data/emails.ts`, effacer les réservations et commandes d'essai. Un compte par personne avec double vérification, durée de conservation et suppression automatique des données, retour en arrière de 7 jours (offre Neon payante), chiffres réels des gérants.
