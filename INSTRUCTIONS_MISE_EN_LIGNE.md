# Guide final — Mettre HandiVie+ en ligne sur le Play Store

Toutes les fonctionnalités de HandiVie+ sont conservées, et le bouton **Télécharger** est masqué automatiquement par `playstore-adapt.js`.

## 1. Mettre les fichiers sur GitHub Pages
Copiez le contenu de ce dossier dans votre dépôt `handiviemieux` (à la racine du site) :
- `manifest.json`
- `sw.js`
- `playstore-adapt.js`
- `icons/icon-192.png`
- `icons/icon-512.png`
- `icons/icon-512-maskable.png`
- `.well-known/assetlinks.json`

Ajoutez les 3 lignes de `SNIPPET_INDEX_HTML.txt` dans votre `index.html`, puis faites un *commit & push*.

## 2. Générer le fichier `.aab` avec Bubblewrap
Dans un terminal :
```bash
npm i -g @bubblewrap/cli
bubblewrap init --manifest https://fhrdm2017-cmd.github.io/handiviemieux/manifest.json
bubblewrap build
```
Cela produit un fichier `app-release-bundle.aab` ainsi qu'une clé de signature (`android.keystore`).

## 3. Lier le domaine au paquet Android (sans barre d'adresse)
Récupérez l'empreinte SHA-256 de votre clé :
```bash
keytool -list -v -keystore android.keystore -alias android
```
Copiez la valeur `SHA256` dans `.well-known/assetlinks.json` à la place de `REMPLACER_PAR_EMPREINTE_SHA256_DU_KEYSTORE_RELEASE`, puis renvoyez sur GitHub Pages.

## 4. Publier dans Google Play Console
1. Créez l'application **HandiVie+** dans Google Play Console.
2. Remplissez la fiche Play Store, la politique de confidentialité et la section *Sécurité des données* (GPS à la demande, données d'urgence ICE / pilulier / suivi quotidien).
3. Configurez l'abonnement mensuel à **2,00 €/mois** dans *Monétisation > Produits > Abonnements* (et gardez un accès de test actif pour l'équipe de revue Google).
4. Importez `app-release-bundle.aab` et soumettez à la validation.
