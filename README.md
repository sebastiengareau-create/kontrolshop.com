# Site www.kontrolshop.com

Site de vente du logiciel kontrolshop : une seule page statique (HTML, CSS et
un peu de JavaScript, sans dépendance ni compilation). À part de l'appli
(dépôt `sgwebsite`) : il ne lit aucune base et ne touche à aucun client.

```
index.html     page d'accueil (onglets des déclinaisons, formulaire de démo)
garage/ ferme/ copropriete/ immobilier/ vr/   une page par déclinaison (référencement)
prix/          prix de chaque déclinaison, options, mise en route offerte
garage-moto/ centre-de-pneus/   pages de créneau de kontrolshop Garage (référencement),
               générées une fois puis modifiées à la main comme les autres
carnet-entretien-loi-16/  guide du carnet d'entretien de la Loi 16 (copropriété), compte à
               rebours jusqu'au 15 août 2028 ; revérifier les règles avant de le modifier
tracabilite-bovins/  guide de la traçabilité des bovins (boucles ATQ, Attestra) et du registre
               de kontrolshop Ferme ; revérifier les règles avant de le modifier
calcul-hausse-loyer/  calculateur gratuit de hausse de loyer (méthode du TAL) — script commun
               js/calcul-hausse-loyer.js ; ajouter chaque janvier le pourcentage publié
               par le TAL dans POURCENTAGES (et dans l'appli, POURCENTAGES_BASE_TAL)
comparaison/   kontrolshop face à Gem-car, Sage 50 et Odoo (coût sur 3 ans, fonctions),
               et fonctions Immobilier et Copropriété face à ImmoAdmin, MonParc,
               CondoAide et Kohabit (vérifiés sur leurs sites le 9 décembre 2026)
en/            version anglaise : même structure, adresses en anglais (voir plus bas)
styles.css     style commun à toutes les pages
videos/        vidéos de présentation d'une minute (MP4 1080p) et leur image d'aperçu,
               section « Vidéo » (#video) des pages Immobilier et Copropriété ;
               nouvelle version : nouveau nom de fichier (cache de 30 jours)
img/           logos métal des déclinaisons (WebP), logo, icônes
robots.txt, sitemap.xml
404.html       page « introuvable » (ErrorDocument dans .htaccess), noindex
favicon.ico    icône demandée d'office par les navigateurs et Google
.github/workflows/publier.yml   publication chez WHC
.htaccess      HTTPS et www obligatoires, cache (hébergement Apache de WHC)
```

## Voir le site sur son ordinateur

Ouvrir `index.html` dans le navigateur, tout simplement.

## Modifier

- **Textes** : directement dans `index.html` (sections `#declinaisons`,
  `#points-forts`, `#exemple`, `#questions`, `#contact`) et dans
  `<déclinaison>/index.html`.
- **Référencement** : chaque page a son `<title>`, sa description, son image
  de partage (`img/og-*.jpg`, 1200×630) et ses données structurées
  (`application/ld+json` : logiciel, fil d'Ariane, FAQ). Une nouvelle page
  s'ajoute aussi à `sitemap.xml`. Garder la FAQ des données structurées
  pareille au texte affiché.
- **Après une modification de `styles.css`** : changer la version dans le
  lien `/styles.css?v=…` de toutes les pages, sinon les navigateurs gardent
  l'ancien style en mémoire.
- **Prix des concurrents** (`comparaison/`) : relevés à la date indiquée sur
  la page, avec leurs sources. Les revérifier avant chaque modification de la
  page et mettre la date à jour : une publicité comparative doit être exacte.
  Dans les tableaux de fonctions, « — » = non mentionné dans les sources
  trouvées (jamais « Non » sans source).
- **Formule complète Copropriété et Immobilier** (`prix/`) : 50 % sous la
  soumission écrite d'un concurrent pour un ensemble équivalent — un
  engagement vérifiable, pas « 50 % de moins que toute la concurrence ».
- **Démo présélectionnée** : `/?secteur=garage|ferme|copropriete|immobilier|premium#contact`.
- **Nom de la déclinaison VR** : affichée « kontrolshop VR » (en anglais
  « kontrolshop RV ») ; dans le code (variable `--premium`, `secteur=premium`,
  onglet `t-premium`) elle garde son ancien nom `premium`.
- **Couleurs des déclinaisons** : variables `--garage`, `--ferme`, `--copro`,
  `--premium` en haut de `styles.css` — garder celles de `lib/marque.js`.
- **Logos** : générés depuis `public/marque/kontrolshop-metal-<secteur>.png`
  du dépôt `sgwebsite` :
  `convert … -resize 820x -strip -quality 82 img/metal-<secteur>.webp`.
  Le logo VR vient de `kontrolshop-metal-premium.png` → `img/metal-vr.webp`
  (en anglais `…-premium-en.png` → `img/metal-vr-en.webp`, mot **RV**).
  **Une image modifiée change de nom** : les navigateurs gardent les images
  30 jours (`.htaccess`) et ne verraient pas la nouvelle. Version anglaise :
  `kontrolshop-metal-<secteur>-en.png` → `img/metal-<secteur>-en.webp`
  (FARM, CONDO, REAL ESTATE, RV ; GARAGE est le même logo dans les deux
  langues, `en/` utilise donc `metal-garage.webp`).
- **Images de partage** (`img/og-*.jpg`, 1200×630) : le logo métal, 1040 px
  de large, centré sur un dégradé radial
  `convert -size 1200x630 radial-gradient:'#1d2431'-'#0f1217' \( logo.png -resize 1040x \) -gravity center -composite -strip -quality 84 og-….jpg`.
  `og-accueil` : les logos Garage, Ferme, Copropriété et VR, 1100 px de large
  chacun, posés à +0+0, +1140+0, +0+590 et +1140+590 sur 2240×1140, puis
  réduits à 1120 px de large sur le même dégradé. Les pages de `en/` utilisent
  les versions `og-*-en.jpg` (sauf `og-garage.jpg`, identique).
- **Version anglaise** (`en/`) : chaque page française a sa traduction, et
  chaque modification de texte se fait **dans les deux langues**.

  | Français | Anglais |
  |---|---|
  | `/` | `/en/` |
  | `/garage/` | `/en/garage/` |
  | `/ferme/` | `/en/farm/` |
  | `/copropriete/` | `/en/condo/` |
  | `/immobilier/` | `/en/real-estate/` |
  | `/vr/` | `/en/rv/` |
  | `/prix/` | `/en/pricing/` |
  | `/comparaison/` | `/en/comparison/` |
  | `/calcul-hausse-loyer/` | `/en/rent-increase-calculator/` |
  | `/garage-moto/` | `/en/motorcycle-shop/` |
  | `/carnet-entretien-loi-16/` | `/en/condo-maintenance-log/` |
  | `/tracabilite-bovins/` | `/en/cattle-traceability/` |
  | `/centre-de-pneus/` | `/en/tire-shop/` |

  Les deux versions se pointent l'une l'autre : balises
  `<link rel="alternate" hreflang=…>` dans `<head>`, bouton **EN / FR** de
  l'en-tête et lien du pied de page. Une nouvelle page s'ajoute dans les deux
  langues, avec ces liens, et dans `sitemap.xml` (deux entrées, avec leurs
  `xhtml:link`). Démo présélectionnée en anglais :
  `/en/?sector=garage|farm|condo|real-estate|premium#contact`. Le logiciel
  lui-même est en français : la FAQ de `/en/` le dit, à changer si une
  version anglaise de l'interface arrive.
- **Fiches PDF** (bouton « Fiche en PDF » des pages Immobilier et
  Copropriété : `immobilier/kontrolshop-immobilier.pdf`,
  `en/real-estate/kontrolshop-real-estate.pdf`,
  `copropriete/kontrolshop-copropriete.pdf`, `en/condo/kontrolshop-condo.pdf`) :
  fabriquées à partir des pages par `python3 fiches/fabriquer.py` (Chromium par
  Playwright) — mêmes fonctions, avantages et marche à suivre. À relancer après
  chaque modification de ces pages, sinon la fiche ne suit plus la page.
- **Courriel de contact** : `info@kontrolshop.com` (4 endroits dans
  `index.html` et autant dans `en/index.html`). Le formulaire ouvre le logiciel de courriel du visiteur,
  déjà rempli — pas de serveur à entretenir.

## Mise en ligne : hébergement WHC (cPanel)

Le domaine est chez WHC. Le site y est **publié automatiquement** par GitHub
(`.github/workflows/publier.yml`) : chaque modification de ce
dépôt arrivée dans `main` est envoyée par FTP sécurisé, seulement les
fichiers changés. On peut aussi relancer à la main : GitHub → Actions →
« Publier kontrolshop.com » → Run workflow.

### À faire une seule fois

1. **cPanel → Comptes FTP** : créer un compte (ex. `deploiement`) dont le
   **Répertoire** est le dossier du site `www.kontrolshop.com`
   (`public_html` si c'est le domaine principal du compte cPanel — voir
   cPanel → Domaines, colonne « Racine du document »). Noter le serveur FTP
   affiché par « Configurer le client FTP » (souvent `ftp.kontrolshop.com`).
2. **GitHub → ce dépôt → Settings → Secrets and variables → Actions →
   New repository secret**, trois secrets :
   - `FTP_SERVEUR` : le nom d'hôte du serveur (cPanel, colonne de droite,
     ex. `xxxx.whc.ca`) — `ftp.kontrolshop.com` ne marche qu'une fois les DNS
     propagés
   - `FTP_UTILISATEUR` : le nom complet du compte (ex. `deploiement@kontrolshop.com`)
   - `FTP_MOT_DE_PASSE` : son mot de passe
3. Le site est envoyé dans `public_html/` du compte FTP (qui s'ouvre dans
   `/home/<compte cPanel>/`). Si `kontrolshop.com` a une autre « Racine du
   document » (cPanel → Domaines), ajouter dans l'onglet **Variables** :
   `FTP_DOSSIER` = ce chemin vu depuis le compte FTP, terminé par `/`.
4. **cPanel → SSL/TLS Status** : lancer AutoSSL pour `kontrolshop.com` et
   `www.kontrolshop.com` (certificat gratuit). `.htaccess` envoie tout vers
   `https://www.kontrolshop.com`.
5. GitHub → Actions → « Publier kontrolshop.com » → **Run workflow**.

Une branche `claude/…` fait seulement un **essai** : connexion FTP et liste
de ce qui serait envoyé, sans rien changer sur l'hébergement.

Tant que les secrets ne sont pas réglés, le workflow ne publie rien et
l'indique par un avertissement — il n'échoue pas.
