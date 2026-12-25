# Back-office (`gestion/`)

React, shadcn/ui, TanStack Query. Quatre écrans, un cadre commun (`Shell.tsx`) : barre latérale, onglets en bas sur téléphone.

| Écran | Contenu |
|---|---|
| Accueil | À accepter, commandes et réservations du jour, prochains retraits et arrivées, chiffres sur 7 jours, 30 jours ou 3 mois |
| Commandes | Trois colonnes, temps restant avant le retrait ; ticket à glisser d'une colonne à l'autre, retour à l'étape d'avant |
| Réservations | La journée, service par service |
| Historique | Commandes ou réservations, 20 par page, recherche (nom, téléphone, n°) et statut |

## Les chiffres
- **Chiffre d'affaires** : commandes à emporter non annulées, à la date du retrait. Les repas en salle n'y sont pas, la base ne les connaît pas.
- **Réservations et couverts** : attendus ou arrivés ; les tables pas venues et les annulations sont à part.
- Aujourd'hui compte dans la période ; la comparaison porte sur la période de même durée juste avant.
- Les essais comptent comme le reste : vider les tables avant l'ouverture.

## Changer l'étape d'une commande
- **Glisser le ticket** (`OrderDrag.tsx`, `@dnd-kit/core`) vers n'importe quelle étape, dans les deux sens : tout de suite à la souris, après un court appui au doigt. Pendant le geste, une barre en bas propose « Remise », et toutes les étapes sur téléphone. Annuler reste dans le menu.
- **Revenir en arrière** : la flèche du ticket, ou le bouton dans « Terminées » (commandes du jour et des jours suivants). Une commande annulée est rétablie en « Acceptée ».
- Revenue dans « À accepter », une commande sonne de nouveau.
- L'e-mail « prête » part 20 s après : revenir avant, il ne part pas. Après, le ticket affiche qu'il faut prévenir le client, et l'e-mail n'est pas envoyé une seconde fois.

## Réactivité
- Une action s'affiche tout de suite (`src/lib/changes.ts`), puis part au serveur, une à la fois et dans l'ordre. Refusée, elle est retirée de l'écran avec un message.
- Commandes relues toutes les 10 s, réservations toutes les 20 s ; la page suivante de l'historique est chargée d'avance.
- La démo invente six mois d'historique (`src/lib/historyDemo.ts`), jamais inclus dans le vrai back-office.
