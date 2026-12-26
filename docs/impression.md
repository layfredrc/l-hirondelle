# Impression automatique des commandes

Deux façons, au choix (jamais les deux ensemble : chaque commande sortirait deux fois) :
- **imprimante USB branchée sur un ordinateur** (celle du restaurant, Tysso PRP-085IIIT) : section suivante ;
- **imprimante réseau** Star ou Epson qui interroge le serveur : le reste de ce document.

## Imprimante USB, par le navigateur

`gestion/src/autoPrint.ts` (file et réglage), `Bon` dans `Slips.tsx`, réglage dans Commandes → « Impression auto » (`AutoPrintDialog.tsx`).

- **Réglage par appareil**, éteint par défaut : seul le PC de l'imprimante l'active. L'activer imprime un essai ; les commandes déjà à l'écran ne sortent pas.
- Une nouvelle commande sort dans les 10 s, un bon à la fois. Acceptée entre-temps sur un autre appareil, elle sort quand même.
- L'appareil retient les commandes imprimées (`localStorage`) : recharger ne réimprime rien ; celles arrivées page fermée sortent à la réouverture. Deux onglets ne font pas de doublon.
- **Sans fenêtre de confirmation** : le navigateur doit être lancé avec `--kiosk-printing`, dans un profil à part ; la ligne à coller dans Windows + R est donnée par l'écran. Il imprime alors sur l'imprimante par défaut de Windows.
- Limites : le PC doit rester allumé, connecté, la fenêtre ouverte. Le navigateur ne sait pas si le papier manque ; « Imprimer le bon » (menu de la commande) en ressort un, marqué « COPIE ». Une annulation ne sort pas de bon.

## Imprimante réseau

Prototype, éteint tant que `PRINTER_KEY` n'existe pas. Vérifié avec des imprimantes simulées (Star et Epson), **jamais sur une vraie**.

## Principe

L'imprimante appelle elle-même notre serveur toutes les quelques secondes (« un ticket pour moi ? »), imprime, puis confirme. Ni ordinateur allumé, ni réglage de la box.

- `gestion/api/printer.ts` : l'adresse appelée. Star CloudPRNT (HTTP) et Epson Server Direct Print, reconnues toutes seules.
- `gestion/server/printer.ts` : la file (table `tickets`), déduite des commandes ; le site public n'y touche pas.
- `gestion/server/ticket.ts` : le ticket, dessiné en image de 576 points (papier de **80 mm**), chinois compris (`ticket-font.bin`, fabriquée par `scripts/make-ticket-font.mjs`).

## Ce qui se passe si…

| Cas | Résultat |
|---|---|
| Plus de papier, capot ouvert | Bandeau rouge dans le back-office ; le ticket sort une fois le problème réglé |
| Imprimante muette plus de 90 s pendant le service | Bandeau « ne répond plus », et « Ticket pas encore imprimé » sur la commande |
| Imprimé, mais confirmation perdue | Il ressort après une minute, marqué « PEUT-ÊTRE EN DOUBLE » |
| Annulée avant l'impression | Rien ne sort |
| Annulée après | Ticket « ANNULÉE », 20 s plus tard (délai « Défaire ») |
| Rétablie ensuite, ou « Réimprimer le ticket » | Ticket marqué « COPIE » |
| Commande passée la nuit | Imprimée une heure avant le service suivant |

La file ne marche que d'une heure avant chaque service à une heure après : en dehors, le serveur répond sans toucher à la base, qui s'endort (heures gratuites de Neon).

## Brancher une imprimante

1. Recoller `db/schema.sql` dans Neon → Run, **avant** de fusionner.
2. Vercel → `l-hirondelle-gestion` → variable `PRINTER_KEY` (`openssl rand -hex 24`), puis Redeploy.
3. Dans la page de réglages de l'imprimante (son adresse IP dans un navigateur) :
   - **Epson** : Server Direct Print activé, Server 1 → URL `https://ADRESSE-DU-BACK-OFFICE/api/printer?key=LA_CLE`, intervalle 5 s.
   - **Star** : CloudPRNT activé, même URL, intervalle 5 s.
4. Le bandeau « ne s'est pas encore connectée » disparaît pendant le service. Au premier branchement, toutes les commandes en cours s'impriment.

L'adresse contient la clé : elle donne accès aux tickets en attente (nom, téléphone). Ne pas la partager ; la changer dans Vercel en cas de doute.

## À vérifier sur la vraie imprimante

Largeur (papier de 80 mm), coupe du papier, codes d'erreur (papier, capot), réglage « URL Encode » d'Epson, longueur de l'URL acceptée, certificat HTTPS, partage avec la caisse.
