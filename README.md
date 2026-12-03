# Portfolio — Aristide Cédric Bassolé

**En ligne :** https://aristidecedricbassole-cyber.github.io/
**Raccourci :** https://bit.ly/AristideCedricBassole
**E-mail :** aristidecedricbassole@gmail.com · **WhatsApp :** +226 56 16 22 55

Photographe, vidéaste et facilitateur indépendant — Ouagadougou, Burkina Faso.

## Contenu du site

- Hero avec portrait détouré sur fond navy, badges et horloge GMT
- 01 · Résultats — chiffres et preuves de production
- 02 · Compétences — photo, vidéo, storytelling, facilitation
- 03 · Services + méthode en 4 étapes
- 04 · Projets — galerie de 12 photos, reportage FILO de 6 photos, 4 cartes projet
- 05 · À propos — parcours, valeurs, AIESEC
- 06 · Questions fréquentes — 6 réponses (délais, formats, collaboration)
- 07 · Contact — WhatsApp, e-mail, LinkedIn et formulaire `mailto:`

## Galerie photographique

**12 photos réelles** dans `assets/galerie/`, affichées **entières**
(`object-fit: contain`) sur un fond flouté, avec une hauteur de cadre animée
selon le format portrait / paysage.

Fonctions : lecture automatique (6,5 s), pause/reprise, flèches, points,
balayage tactile, clavier (`←` `→` `Home` `End`), lightbox synchronisée,
pause au survol ou au focus.

Chaque photo existe en **deux largeurs WebP** (`-700.webp` et `-1300.webp`)
utilisées via `srcset` / `sizes` pour réduire le poids sur mobile.

## Projet réel — Bookcamp FILO

Reportage de **6 images** (`assets/filo/`) réalisé pour préparer le bookcamp des
amis de la Foire Internationale du Livre de Ouagadougou : portrait avec
l'ouvrage « Relations Publiques en Afrique », lecture, prise de notes, partage
de livres, lecture en plein air et portrait noir & blanc.

## Images

- `assets/portrait-480.webp` / `portrait-853.webp` : portrait détouré, fond navy
- `assets/og-image.jpg` : carte de partage 1200 × 630
- `assets/icon-192.png`, `icon-512.png`, `apple-touch-icon.png` : icônes
- `assets/galerie/*` : 12 photos, versions JPG (source) + WebP 700/1300
- `assets/filo/*` : 6 photos, versions JPG (source) + WebP 700/1300

## Technique

- HTML/CSS/JS statiques, sans dépendance de build
- Accessibilité : navigation clavier, focus visible, `aria-*`, piège de focus
  dans la recherche et la lightbox, bouton pause du diaporama, `inert`
- `prefers-reduced-motion` respecté (loader, curseur, parallaxe, autoplay)
- SEO : Open Graph, Twitter Card, JSON-LD (Person, WebSite, FAQPage),
  `robots.txt`, `sitemap.xml`, `manifest.webmanifest`, page `404.html`
- Thème clair/sombre mémorisé, sans flash au chargement

## Déploiement

Hébergement GitHub Pages, dépôt `aristidecedricbassole-cyber.github.io`,
branche `main`. Les fichiers sont publiés via l'interface web GitHub
(`/upload/main`), puis vérifiés sur l'URL publique.

## Notes

- Le projet SONABEL a été retiré.
- Aucun témoignage fictif : la section 06 est une FAQ honnête et utile.
- Les images « Projet type » de démonstration ont été remplacées par de vraies photos.
