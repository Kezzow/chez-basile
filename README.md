# Chez Basile

Site vitrine d'une pizzeria de quartier fictive : une pizza géante à faire tourner pour choisir son dîner, une carte dessinée en code, un atelier pour composer sa pizza et un ticket de commande à lire au téléphone.

HTML, CSS et JavaScript, sans dépendance ni étape de build.

## Lancer le site

Ouvrir `index.html` dans un navigateur, ou :

```
python -m http.server 8123
```

puis aller sur http://localhost:8123

## Modifier

- `js/app.js` : la carte, les prix, les ingrédients et les horaires sont en haut du fichier
- `js/pizza.js` : le dessin des pizzas et des garnitures
- `index.html` : les textes et l'adresse
- `css/style.css` : les couleurs et la mise en page

Le nom, l'adresse, le téléphone, les horaires et les prix sont des exemples. Le numéro de téléphone est présent dans `index.html` et dans `js/app.js`.

## Travailler à plusieurs et mettre en ligne

1. La première fois : `git clone https://github.com/Kezzow/chez-basile.git`
2. Avant chaque session : `git pull`
3. Après les modifications : `git add -A`, `git commit -m "description"`, puis `git push`

Chaque push sur la branche `main` met le site en ligne automatiquement sur Vercel.

`vercel.json` empêche Google de référencer cette démo. À retirer si le site devient un vrai site public.
