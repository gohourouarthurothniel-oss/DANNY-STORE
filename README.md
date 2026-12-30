# Danny Store — site vitrine e-commerce

Site statique haut de gamme pour Danny Store : HTML, CSS et JavaScript
modulaires, sans build. GSAP + ScrollTrigger, Lenis (défilement fluide) et
Three.js (poussière fine du héros) sont servis localement depuis `js/vendor/`
(copiés depuis les dépendances installées dans `.agents/skills`).

## Lancer le site

```powershell
python -m http.server 8132 --bind 127.0.0.1
```

Puis ouvrir <http://127.0.0.1:8132/>.

## Structure

```text
DANISTORE/
  index.html
  css/style.css          Direction éditoriale noir / blanc cassé / gris
  js/
    loader.js            Voile de chargement bref
    products.js          Catalogue fictif (9 pièces, prix en FCFA)
    main.js              Filtres, tailles, panier local, newsletter
    motion.js            GSAP : entrée héros, parallaxes, lookbook épinglé,
                         révélations, boutons magnétiques, Lenis
    three-hero.js        Particules Three.js du héros (module)
    vendor/              gsap, ScrollTrigger, lenis, three (locaux)
  assets/
    fonts/archivo-var.woff2
    images/hero/         Veste moto détourée (fond transparent)
    images/lookbook/     Portraits studio libres de droits (Pexels)
    images/products/     Pièces détourées sur fond transparent (pngimg)
```

## Parcours

1. **Héros cinématique** : typographie géante animée par lignes masquées,
   veste détourée en parallaxe souris (plans à profondeurs différentes),
   poussière Three.js discrète, étiquette produit cliquable.
2. **Campagne** : story-scroll vertical épinglé en trois temps — titre géant
   « Casse les codes » sur image centrale avec tuiles produits flottantes,
   triptyque « Conçue pour le froid » qui s’ouvre depuis le centre, puis
   rangée « Le look complet » ; compteur 01/03 et barre de progression.
   Sans mouvement autorisé, les trois temps restent empilés et lisibles.
3. **Le portant** : les 9 pièces suspendues à des cintres sur une barre,
   en story-scroll épinglé — le défilement vertical fait défiler tous les
   cintres horizontalement, avec balancement proportionnel à la vitesse et
   barre de progression (repli glisser/molette en mouvement réduit).
4. **Lookbook** : story-scroll horizontal épinglé (ScrollTrigger) piloté par
   le défilement vertical, sur mobile comme sur bureau, avec parallaxe
   interne des photos, légendes animées par panneau, compteur 01/03 et barre
   de progression ; repli en scroll horizontal natif uniquement en
   mouvement réduit.
5. **Collection** : filtres par famille, cartes avec révélation des tailles
   au survol, sélection de taille puis ajout au panier.
6. **Panier** : tiroir latéral, quantités, sous-total, persistance locale.
7. **Studio** : image éditoriale en parallaxe interne et manifeste.

## Accessibilité et performance

- `prefers-reduced-motion` coupe Lenis, Three.js, le pin horizontal et les
  entrées GSAP (le contenu reste intégralement lisible).
- Animations limitées à `transform`, `opacity` et `clip-path`.
- Le canvas Three.js se met en pause hors écran et sur mobile tactile
  il reste léger (260 points, pixel ratio plafonné).

## Crédits médias

- Photos studio : Pexels (licence libre), crédits sur les pages des photos.
- Pièces détourées : pngimg.com (usage libre personnel), converties en WebP.
- Noms de pièces, descriptions et prix : **fictifs**, créés pour cette
  démonstration.
