# Kit de préparation Google Play Store — HandiVie+

## Ce qui est inclus dans ce dossier
1. `manifest.json` : manifeste PWA configuré pour `https://fhrdm2017-cmd.github.io/handiviemieux/`.
2. `sw.js` : Service Worker de mise en cache pour le fonctionnement hors ligne de base.
3. `playstore-adapt.js` : masque/supprime le bouton **Télécharger** (inutile dans l'application installée depuis Google Play) tout en conservant toutes les fonctionnalités (Parler & Écouter, Pass Prioritaire, Pilulier & Jour, Lecteur FALC, Calme & Temps, Loisirs & Jeux, Sport & Santé, 20 Aides, GPS & Lieux PMR, Urgence ICE).
4. `assetlinks.json` : modèle à placer sur votre site (`.well-known/assetlinks.json`) avec l'empreinte SHA-256 de votre clé de signature Android afin de masquer la barre d'adresse Chrome en mode TWA.
5. `PRIVACY_POLICY.md` : base de politique de confidentialité à publier sur une URL publique (ex. GitHub Pages) et à renseigner dans Google Play Console.

## Étapes pour générer le fichier `.aab` (Trusted Web Activity)
1. Installez Node.js et Bubblewrap CLI :
   `npm i -g @bubblewrap/cli`
2. Initialisez le projet Android :
   `bubblewrap init --manifest https://fhrdm2017-cmd.github.io/handiviemieux/manifest.json`
3. Construisez l'App Bundle (`.aab`) signé :
   `bubblewrap build`
4. Récupérez l'empreinte SHA-256 de votre keystore (`keytool -list -v -keystore android.keystore`) et publiez `.well-known/assetlinks.json` sur `https://fhrdm2017-cmd.github.io/handiviemieux/.well-known/assetlinks.json`.

## Points critiques avant validation Google Play
* **Abonnement 2,00 €/mois :** remplacez tout déverrouillage purement local/simulé par une facturation conforme aux règles Google Play Billing (et prévoyez un mode/accès de test pour les évaluateurs Google).
* **Icônes PNG :** générez `icons/icon-192.png`, `icons/icon-512.png` et `icons/icon-512-maskable.png` (512x512 avec marge de sécurité pour icône adaptative).
* **Permissions & Data safety :** déclarez l'accès GPS uniquement à la demande et les données d'urgence/santé/routine dans la section *Sécurité des données* de Play Console.
