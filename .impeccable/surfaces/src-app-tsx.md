---
version: 1
slug: "src-app-tsx"
primary_target: "src/App.tsx"
related_targets: []
---

# Surface: home (single-page site, l-hirondelle/src/App.tsx)

Mode: Persuade. Audience and job: see PRODUCT.md (decide it's worth it, know what to order, find the door).
Constraints (user, 2026-12-21): keep the devanture blue, the intro flight video, the Carte Secrète + « Montrer en salle ». Watercolours may go. Copy may be rewritten (facts stay exact; update docs/copywriting_complet_l_hirondelle.md). Real photos will be shot; until then, marked « photo à venir » placeholders. Typography (user, 2026-12-21): Fleur's faces, Helvetica Neue Light titles + Courier Prime body; Chinese stays Ma Shan Zheng.
Decisions (user, 2026-12-21): header transparent over the devanture only (paper from the blue band on); the press mention is moved out of « avis » into a sticky quote that the day photos pass over (Fleur E5).
Reference: Wix Studio template « Fleur » (fr.wix.com/website-template/view/html/3302), user asked for a faithful structural replica. Own assets and copy only; no Wix images or drawings copied.

## Direction contract

THESIS: A neighbourhood bistro's printed card, in Hunan, in the devanture blue: food photos do the persuading, the text reads like a menu, not a story. Refuses the zen ink-wash restaurant page (our old porcelain site) and the dark gold « restaurant élégant » default.

OWN-WORLD: White paper ground #FFFFFF, header and footer included; Fleur's cream #FFF6E3 only under the pinned quote and the day photos (user, 2026-12-23) with neutral #F8F8F8 for « Ce qu'on sert » and « Ils en parlent », flat full-width devanture-blue #2238A8 fields with white text (Fleur's yellow role), black #111 single-stroke line drawings of Hunan objects (wok, chopsticks, chili, rice bowl, swallow), menu-like small caps labels, staggered real photos with one-line captions, vermilion #B8352A only for spice. No cards, no shadows, no rounded tiles.

STORY: Visitor sees a dish, knows the place is Hunan on the quay, scans the day in photos, reads the offers (carte, carte secrète, formules), sees what people say, then finds hours, address and the way in. Action: Venir ce soir / Réserver (tel when number exists).

FIRST VIEWPORT: After the intro video, the watercolour devanture (last frame of the flight; adaptation of Fleur's full-bleed video, cited: user keeps the intro video) under a header transparent over the devanture only (burger left opening Fleur's full-screen menu, wordmark centred and underlined, « La carte → », « Click & Collect → » when online ordering exists, « Réserver → » right, as Fleur's plain text links with a hand-drawn arrow, never buttons (user, 2026-12-25); mobile: wordmark left, burger right, plus the thumb action bar kept from the incumbent); a blue band across the bottom: « L'Hirondelle. Cuisine du Hunan » left in large caps, three lines of plain copy right, primary action (tel:) in the band.

FORM: Bistro bleu (Impeccable's pick; seed:bc92ac30565dbdd7 not corroborated on this machine, treat the roll as skipped). Sections in order: hero band, blue « la maison » field with looping line drawings + Jing & Chen paragraph, pinned press quote with the staggered day photos passing over it (time captions), « La carte » three offers on grey, wide room photo (only once the real photo exists), avis (Google placeholders, dev only), Carte Secrète (cobalt field, Chinese names first, French names wiped in on click, CLAUDE.md §4D), Réserver (centred title, row of facts + « Appeler pour réserver »), 4-column footer with wordmark and swallow drawing. Motion: Fleur's measured effects via src/lib/motion.ts, nothing under reduced motion.

FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
