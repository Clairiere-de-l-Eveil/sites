# La Clairière de l’Éveil

Boutique vitrine responsive, exportée depuis la version 2 du site. Le catalogue de créations, les filtres, le panier et la préparation d'une demande de commande sur Facebook fonctionnent entièrement dans le navigateur. Aucun serveur, aucune base de données ni aucun service de paiement n'est requis.

## Démarrer

Ouvrir `index.html` dans un navigateur. Pour utiliser le site en HTTP local :

```bash
python3 -m http.server 8000
```

Puis ouvrir `http://localhost:8000`. L'ensemble du dossier est déployable tel quel chez un hébergeur de sites statiques.

## Structure

- `index.html` : contenu, navigation et structure de la boutique.
- `styles.css` : identité visuelle et adaptation aux écrans mobiles.
- `catalogue.js` : modèles, catégories et prix.
- `shop.js` : filtres, panier, préparation et copie de la demande Facebook.
- `script.js` : menu mobile et galerie.
- `assets/` : images et logo.

## Mettre à jour un tarif

Chaque article dans `catalogue.js` possède un champ `priceCents`. Sa valeur `null` signifie « Sur demande ». Pour un tarif confirmé de 15,90 €, remplacer la valeur par `1590` (en centimes). Le panier mettra à jour le total connu.

Les modèles sont présentés d'après les photos Facebook ; disponibilité, tarifs et conditions de livraison restent à confirmer par échange avec la boutique.

## Dépôt GitHub

Après installation et connexion de GitHub CLI (`gh auth login`), depuis le dossier décompressé :

```bash
git init -b main
git add .
git commit -m "Export de la boutique La Clairière de l’Éveil"
gh repo create la-clairiere-de-leveil --private --source=. --remote=origin --push
```

Si le dépôt existe déjà, utiliser son URL et éviter d'écraser les fichiers existants. Pour créer un dépôt public, choisir explicitement `--public` au lieu de `--private` après validation des droits de diffusion des images.

## Hébergement GitHub Pages (facultatif)

Dans GitHub, ouvrir les paramètres du dépôt, puis Pages. Si votre offre et la visibilité choisie le permettent, sélectionner le déploiement depuis une branche : `main`, dossier `/ (root)`. Le fichier `.nojekyll` permet de servir directement les fichiers statiques. Le site ChatGPT d'origine n'est pas modifié par cet export.

Le visuel d'accueil est une illustration générée ; les autres photographies et le logo sont issus du profil Facebook de La Clairière de l'Éveil. Vérifier les droits de diffusion avant une mise en ligne publique.
