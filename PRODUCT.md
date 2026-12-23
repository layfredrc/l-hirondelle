# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
- Bordeaux locals choosing where to eat.
- Tourists walking the quays, mostly on a phone.
- Chinese food fans who know Hunan/Sichuan cooking and want the real thing.
- The Chinese community of Bordeaux.

The job for all of them: decide this place is worth it, know what to order, and find the door.

## Product Purpose
Showcase site (site vitrine) for L'Hirondelle, a Hunan restaurant at 43 Quai Richelieu, Bordeaux, run by Jing & Chen. Success is a visitor who **walks in**: they know where it is, what it costs roughly, and what to order (including from the secret menu).

## Positioning
Authentic Hunan cooking by its owners, facing the Garonne: two menus (French and Chinese), a "Carte Secrète" of insider dishes, and a "Montrer en salle" mode that shows a dish's Chinese name full-screen to point at when ordering.

## Operating Context
Visitors arrive on a phone near the quay or while planning a night out. Orders happen in the dining room; the site prepares them for it (menu, spice levels, show-in-room names).

## Capabilities and Constraints
- Home page (« Bistro bleu », 2026-12-21): intro flight video, then the devanture with a blue band (name, facts, action, open/closed); « La maison » (Jing & Chen); the day in photos; « Ce qu'on sert » (la carte, Carte Secrète, formules); reviews/mentions; Carte Secrète; footer with address, hours, access and directions.
- Page « À propos » (`/a-propos/`): Jing & Chen, the house, Hunan cooking; its action leads to `/#reserver`.
- Menu page at `/carte/` (split screen); secret menu unlock; show-dish modal.
- Languages: **French and Chinese**. The site is French today; Chinese is a required language (scope of the Chinese version still to define).
- All copy comes from `docs/copywriting_complet_l_hirondelle.md` via `src/data/content.ts`; no invented text.
- From the call with the restaurant (2026-12-23): a big buzz followed the Guide Ultime video; no Uber Eats / Deliveroo delivery; no redesign of their menu; « omakase »-style menus exist for regulars (details unknown: do not publish yet).
- To discuss with the chef: online booking and click & collect (`docs/fleur-audit.md` §10).
- Hours, Monday closing and phone number confirmed by the owners' French menu (2026-12-23).
- Open: prices and names that differ between the two menus, dishes missing from both (Yi Wan Xiang, braised sea bass, Hunan tofu), allergens, owners' photo.

## Brand Commitments
Name L'Hirondelle; Chinese sign name 湘辣诱惑 (Xiāng Là Yòu Huò). Voice: short, plain, factual, like a bistro menu card; no storytelling register. Binding art direction lives in `CLAUDE.md` and `DESIGN.md`: structure modelled on the Wix Studio « Fleur » template (own assets and copy only), the devanture blue #2238A8 as full-bleed fields, single-stroke line drawings, real photos, vermilion only for spice. Must keep: devanture blue, intro flight video, Carte Secrète + « Montrer en salle ». Typography (decided 2026-12-21): Helvetica Neue Light titles, Courier Prime body, Ma Shan Zheng for Chinese.

## Evidence on Hand
- Line drawings (swallow, wok, chili, rice bowl): `src/components/Doodles.tsx`. Seal and chili icon: `public/assets/`.
- Photos: a shoot is planned (dishes, kitchen, room, terrace). Until then, four Unsplash-licensed stand-ins in `public/photos/`, visibly marked « Photo d'illustration »; room and terrace stay « Photo à venir ». Original watercolours remain in `sources/img/` (not deployed).
- Intro flight video: `public/intro/vol.mp4`.
- Reviews are placeholders (marked, shown in dev only): do not present them as real. Wanted: real quotes from Google reviews, food influencers (e.g. Le Guide Ultime, Chifan Paris) and press, with links, only from after Jing & Chen took over (a 2012 blog post predates the July 2016 change of owner). No real testimonials, prices or photos to fabricate.

## Product Principles
1. Get people through the door: address, access and "what to order" always within reach.
2. Real Hunan, no filter: spice is there to wake the dish, never to hide it.
3. Bridge two languages: a French visitor and a Chinese speaker should both feel the place is for them.
4. Show, don't decorate: real photos of the dishes carry the page; drawings and blue fields only frame them.
