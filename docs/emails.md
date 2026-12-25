# E-mails : confirmations, alertes, rappels

Site et back-office envoient par **Brevo** (300 e-mails par jour en gratuit, un expéditeur vérifié suffit pour tester). Sans clé, rien ne part et tout le reste marche.

## Qui reçoit quoi

| Quand | Le client | Le restaurant |
|---|---|---|
| Réservation sur le site | Confirmation | Alerte avec nom, téléphone, note |
| Réservation ajoutée par la maison, avec une adresse | Confirmation | |
| Date, heure ou couverts modifiés par la maison | Réservation mise à jour | |
| Réservation annulée par la maison | Annulation | |
| La veille (tâche planifiée, entre 9 h et 10 h UTC) | Rappel, sauf réservation prise le jour même | |
| Commande sur le site | Commande reçue | Alerte avec le détail et les noms chinois |
| Commande « Prête » | C'est prêt | |
| Commande annulée par la maison | Annulation | |

Textes : `src/data/emails.ts`. Mise en page et envoi : `server/mail.ts`.

## Mise en route (une fois)

1. **Neon** : recoller tout `db/schema.sql` dans SQL Editor → Run. **Avant de fusionner** : sans cela, le back-office en ligne ne lit plus les réservations.
2. **Brevo** : créer un compte, vérifier une adresse d'expéditeur (Senders), créer une clé API. Si Brevo limite les clés à des adresses IP autorisées, désactiver cette limite : Vercel n'a pas d'adresse fixe.
3. **Vercel**, dans les **deux** projets (`l-hirondelle` en Preview seulement, `l-hirondelle-gestion` en Production) :

   | Nom | Valeur |
   |---|---|
   | `BREVO_API_KEY` | la clé (la même dans les deux) |
   | `MAIL_FROM` | l'adresse vérifiée chez Brevo |
   | `MAIL_HOUSE` | la boîte qui reçoit les alertes ; vide, pas d'alerte |

4. Dans `l-hirondelle-gestion` seulement : `CRON_SECRET`, 32 caractères aléatoires (`openssl rand -hex 32`). Sans lui, pas de rappels.
5. Redéployer les deux projets.

Avec une adresse Gmail comme expéditeur, les messages risquent les indésirables et Brevo peut remplacer l'adresse visible. Pour l'ouverture : un nom de domaine, authentifié chez Brevo.

## Comment ça marche

- **File d'attente** (table `emails`) : la ligne s'écrit dans la même transaction que la réservation. Jamais d'e-mail pour une demande refusée, jamais de demande sans e-mail inscrit. La table ne contient ni adresse ni texte.
- Le site envoie juste après avoir répondu au client. Brevo en panne : la réservation passe quand même, et l'e-mail attend.
- **Reprise** : le back-office renvoie ce qui attend, toutes les 20 s quand il est ouvert, et la tâche du matin le fait sinon. Cinq essais, de plus en plus espacés.
- **« Défaire »** : après une action de la maison, l'e-mail attend 20 s. Au moment d'envoyer, on vérifie qu'il dit encore vrai ; sinon il est abandonné.
- **Adresse corrigée** : si la réponse s'est perdue et que le client renvoie sa demande avec une autre adresse, elle remplace la première. Pas de doublon.
- **Rétablie pendant l'envoi de l'annulation** : l'e-mail est marqué « en route », donc le client reçoit aussi la correction.
- **Échec définitif** : « E-mail non parti : appelez le client » s'affiche sur la réservation ou le ticket. Une adresse bien formée mais inexistante n'y apparaît pas : Brevo l'accepte, puis signale le rejet dans ses propres journaux.
- **Abus** : les e-mails aux clients ne reprennent ni le nom ni les précisions saisis (n'importe qui peut donner l'adresse d'un autre). 10 confirmations par jour au plus vers une même adresse ; au-delà, la demande passe, sans e-mail.
- L'accès du site à la base ne peut toujours lire aucune adresse.

## Avant une vraie mise en ligne

`TEST` à `false` dans `src/data/emails.ts` (retire « Essai » et la mention de test), nom de domaine, textes validés par la maison, lien pour annuler soi-même, suppression automatique des données clients.

## Imprimer les commandes toutes seules

Une page web ouverte normalement ne peut pas imprimer sans clic. Deux voies possibles, à choisir selon l'imprimante du restaurant :

- **Imprimante de tickets « cloud »** (par exemple Epson avec Server Direct Print) : elle interroge elle-même notre serveur toutes les quelques secondes et imprime, sans ordinateur allumé. Il faudrait une fonction de plus dans `gestion/api/`.
- **Ordinateur du restaurant** : Chrome lancé avec `--kiosk-printing` imprime sans fenêtre de confirmation sur l'imprimante par défaut. Le back-office doit rester ouvert.

À demander : marque et modèle de l'imprimante, réseau ou USB, ordinateur ou tablette au comptoir.
