# Back-office (`gestion/`)

React, shadcn/ui, TanStack Query. Cinq écrans, un cadre commun (`Shell.tsx`) : barre latérale, onglets en bas sur téléphone.

| Écran | Contenu |
|---|---|
| Accueil | À accepter, commandes et réservations du jour, prochains retraits et arrivées, chiffres sur 7 jours, 30 jours ou 3 mois |
| Commandes | Trois colonnes, temps restant avant le retrait ; ticket à glisser d'une colonne à l'autre, retour à l'étape d'avant |
| Réservations | La journée, service par service ; aujourd'hui, le service en cours d'abord |
| Clients | Répertoire, 20 par page : recherche (nom, téléphone, e-mail), tri (récents, habitués, A à Z), fiche avec commandes, réservations et tickets ; import et export Excel ou CSV |
| Historique | Commandes ou réservations, 20 par page, recherche (nom, téléphone, n°) et statut |

## Les chiffres
- **Chiffre d'affaires** : commandes à emporter non annulées, à la date du retrait. Les repas en salle n'y sont pas, la base ne les connaît pas.
- **Réservations et couverts** : attendus ou arrivés ; les tables pas venues et les annulations sont à part.
- Aujourd'hui compte dans la période ; la comparaison porte sur la période de même durée juste avant.
- Les essais comptent comme le reste : vider les tables avant l'ouverture.

## Le répertoire client
- Il se déduit des commandes et des réservations, complétées par les clients importés (`src/lib/customers.ts`, `gestion/server/customers.ts`, table `customers`).
- Un client = un téléphone, écrit avec 0, 33 ou +33 ; à défaut, un e-mail. Sans l'un ni l'autre, pas de fiche : la réservation reste dans l'historique.
- Nom et coordonnées : ceux de la dernière demande. Les annulations ne comptent pas, les absences sont signalées.
- Données personnelles : la durée de conservation à fixer avant l'ouverture (`reservation-serveur.md`) vaut aussi pour lui.

## Importer et exporter des clients
- **Avant la mise en ligne** : rejouer `db/schema.sql` dans Neon (table `customers`), sinon l'écran « Clients » ne répond pas.
- Import (`ImportDialog.tsx`, `src/lib/customerFile.ts`) : `.xlsx` ou CSV (virgule, point-virgule, tabulation, UTF-8 ou Windows), 10 000 lignes et 5 Mo au plus, première feuille seulement. Le fichier est lu dans le navigateur ; les colonnes sont reconnues, puis corrigées à la main, avec un aperçu.
- Un téléphone ou un e-mail par ligne, sinon elle est ignorée et signalée. Un client déjà connu est complété : la case remplie du fichier l'emporte, la case vide n'efface rien. Un 0 perdu par Excel est remis.
- Après l'import, on peut retirer les nouveaux d'un coup ; sur une fiche, « Retirer les informations importées » (demande d'un client). Ses commandes et réservations restent.
- Export : tout le répertoire. Les fichiers exportés se réimportent. En CSV, une apostrophe protège les textes qu'Excel prendrait pour une formule.
- Bibliothèques `read-excel-file` et `write-excel-file`, chargées à la demande, version sans « worker » (interdits par la CSP).
- Ces fichiers contiennent des données personnelles : n'importer que des clients informés, et ne rien leur envoyer sans leur accord.

## Le ticket client
- Contenu au choix : **plats**, **note de repas**, ou **les deux** (deux feuilles). Rien n'est enregistré.
- **Commande** : `ReceiptDialog.tsx`, ouvert depuis la fiche du client, la commande (menu du ticket, « Terminées ») ou l'historique. Plats et total connus.
- **Nouvelle fiche repas** : `MealBuilder.tsx`, une page entière ouverte depuis « Clients », la fiche d'un client ou une de ses réservations. Client cherché dans le répertoire (`ClientPicker.tsx`) ou nom tapé à la main ; un nom tapé ne crée pas de client.
- Les plats s'y ajoutent en touchant des tuiles (`mealCard.ts` : carte, puis Carte Secrète), ou « Autre chose » pour une boisson ou un plat du jour. Le prix de la carte est proposé et se corrige (supplément d'un menu) ; sans prix confirmé, la maison le saisit. Le total est leur somme. Pour la note seule, elle recopie le montant de la caisse.
- Imprimé par le navigateur, sur l'imprimante de l'appareil (rouleau de 80 mm ou A4). L'imprimante de cuisine (`impression.md`) n'est pas utilisée.
- Ni SIRET ni TVA tant que la maison ne les a pas donnés : le ticket dit qu'il ne remplace pas celui de la caisse. « ESSAI » disparaît avec `TEST` (`src/data/emails.ts`).

## Changer l'étape d'une commande
- **Glisser le ticket** (`OrderDrag.tsx`, `@dnd-kit/core`) vers n'importe quelle étape, dans les deux sens : tout de suite à la souris, après un court appui au doigt. Pendant le geste, une barre en bas propose « Remise », et toutes les étapes sur téléphone. Annuler reste dans le menu.
- **Revenir en arrière** : la flèche du ticket, ou le bouton dans « Terminées » (commandes du jour et des jours suivants). Une commande annulée est rétablie en « Acceptée ».
- Revenue dans « À accepter », une commande sonne de nouveau.
- L'e-mail « prête » part 20 s après : revenir avant, il ne part pas. Après, le ticket affiche qu'il faut prévenir le client, et l'e-mail n'est pas envoyé une seconde fois.

## Pendant le service (réservations)
- **Aujourd'hui** : en retard, à venir, puis arrivés et annulées repliés ; un service fini passe en bas, sur une ligne, avec ses tables sans réponse. « Pas venus » apparaît sur la ligne après 15 min de retard.
- **Toucher une ligne** ouvre la fiche (`ReservationCard.tsx`) : appeler, arrivés, pas venus, modifier, annuler, ou décaler au prochain quart d'heure (aujourd'hui seulement, sans e-mail au client : il vient d'appeler).
- **Sans réservation** (`WalkIn.tsx`, pendant le service) : le nombre de personnes suffit, le site ne propose plus leurs places. « Défaire » la garde en annulée, la base n'efface rien.
- **Recherche** (`Upcoming.tsx`) : d'aujourd'hui aux jours suivants ; le passé est dans l'historique.
- **Nouvelle réservation du site** (`bookingNews.ts`) : message sans son et pastille sur l'onglet, « Voir » ouvre son jour (`#reservations/2026-12-28`).

## Fermer un jour ou un service
- **Fermer la journée** (Réservations, à côté de la date) ou l'interrupteur d'un service, aujourd'hui ou un autre jour. « Défaire » ou « Rouvrir la journée » pour revenir en arrière.
- Le site suit (`src/lib/closures.ts`) : « Fermé aujourd'hui · ouvre demain à 12h00 » et les deux prochaines fermetures dans le bandeau bleu de l'accueil, « Fermetures exceptionnelles » sous les horaires du footer, une ligne sur `/reservation/` et `/commander/`. Ni table ni retrait à ces heures-là, contrôlé aussi par le serveur.
- Rien n'est annulé tout seul : `ClosedNotice.tsx` liste les réservations et commandes à prévenir. Pas de rappel « À demain » pour un service fermé.
- **Click & Collect seul** : l'interrupteur en haut de Commandes, sans toucher à la salle. Il reste fermé jusqu'à ce qu'on le rouvre.
- La fiche Google n'est pas reliée : la modifier à part. Pour une salle pleine, ne pas fermer : baisser les couverts dans Réglages.

## Réactivité
- Une action s'affiche tout de suite (`src/lib/changes.ts`), puis part au serveur, une à la fois et dans l'ordre. Refusée, elle est retirée de l'écran avec un message.
- Commandes relues toutes les 10 s, réservations toutes les 20 s ; la page suivante de l'historique est chargée d'avance.
- La démo invente six mois d'historique (`src/lib/historyDemo.ts`), jamais inclus dans le vrai back-office.
