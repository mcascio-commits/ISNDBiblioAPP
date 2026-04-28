# 📚 BIBLIOGEST — Guide de déploiement Railway
## Pas-à-pas pour non-techniciens

---

## 🧰 Ce dont vous avez besoin

- Un compte **Railway** (railway.app) — gratuit pour commencer
- Un compte **GitHub** (github.com) — gratuit
- Ce dossier de projet

---

## ÉTAPE 1 — Mettre le projet sur GitHub

### 1.1 Créer un compte GitHub (si pas encore fait)
1. Aller sur **github.com**
2. Cliquer **Sign up** → suivre les étapes
3. Vérifier votre e-mail

### 1.2 Créer un nouveau dépôt
1. Sur GitHub, cliquer le **+** en haut à droite → **New repository**
2. Nom : `bibliotheque-ecole`
3. Laisser tout le reste par défaut
4. Cliquer **Create repository**

### 1.3 Uploader les fichiers
1. Sur la page de votre dépôt vide, cliquer **uploading an existing file**
2. Glisser-déposer **tout le contenu** du dossier `bibliotheque/`
   ⚠️ Attention : glisser le **contenu** du dossier, pas le dossier lui-même
3. En bas, cliquer **Commit changes**

---

## ÉTAPE 2 — Créer la base de données sur Railway

1. Aller sur **railway.app** et se connecter
2. Cliquer **New Project**
3. Choisir **Provision PostgreSQL**
4. Railway crée automatiquement une base de données
5. Cliquer sur le bloc **Postgres** qui apparaît
6. Aller dans l'onglet **Variables**
7. Copier la valeur de **DATABASE_URL** (vous en aurez besoin plus tard)

---

## ÉTAPE 3 — Déployer l'application

1. Dans votre projet Railway, cliquer **+ New** → **GitHub Repo**
2. Autoriser Railway à accéder à GitHub si demandé
3. Sélectionner votre dépôt `bibliotheque-ecole`
4. Railway commence à construire l'application (2-3 minutes)

---

## ÉTAPE 4 — Configurer les variables d'environnement

1. Cliquer sur votre service (le bloc de l'application, pas Postgres)
2. Aller dans l'onglet **Variables**
3. Ajouter ces variables une par une avec **+ New Variable** :

| Nom de la variable   | Valeur à mettre                                      |
|----------------------|------------------------------------------------------|
| `DATABASE_URL`       | (coller l'URL copiée à l'étape 2)                   |
| `JWT_SECRET`         | (inventer une longue phrase secrète, ex: `MonEcoleEstLaMeilleure2024!!`) |
| `NODE_ENV`           | `production`                                         |
| `ADMIN_PASSWORD_1`   | (votre mot de passe admin principal)                 |
| `ADMIN_PASSWORD_2`   | (votre 2e mot de passe admin)                        |

4. Après chaque variable, cliquer **Add**
5. Une fois toutes les variables ajoutées, Railway redémarre automatiquement

---

## ÉTAPE 5 — Obtenir votre URL publique

1. Cliquer sur votre service applicatif
2. Aller dans l'onglet **Settings**
3. Dans la section **Domains**, cliquer **Generate Domain**
4. Railway vous donne une URL du type `bibliotheque-ecole.up.railway.app`
5. 🎉 Votre bibliothèque est en ligne !

---

## ÉTAPE 6 — Première connexion

1. Ouvrir l'URL générée dans votre navigateur
2. Cliquer **🔐 Admin** en haut à droite
3. Se connecter avec :
   - Login : `admin` / Mot de passe : celui configuré en `ADMIN_PASSWORD_1`
   - OU Login : `biblio` / Mot de passe : celui configuré en `ADMIN_PASSWORD_2`
4. Les comptes et la base de données se créent automatiquement au premier démarrage

---

## 🔑 Comptes administrateurs

| Login    | Mot de passe par défaut | Rôle              |
|----------|------------------------|-------------------|
| `admin`  | `biblio2024`           | Administrateur    |
| `biblio` | `ecole1234`            | Bibliothécaire    |

⚠️ **Changez ces mots de passe** via les variables d'environnement Railway !

---

## 📖 Utilisation — Côté administrateur

### Ajouter un livre
1. Aller dans **📚 Livres** → **+ Ajouter un livre**
2. **Option rapide** : saisir l'ISBN dans le champ ISBN et appuyer Entrée
   → Les informations se remplissent automatiquement depuis OpenLibrary & Google Books
3. Compléter/corriger les champs si nécessaire
4. Le **code CDU est généré automatiquement** selon le genre et l'auteur
5. Cliquer **💾 Enregistrer**

### Imprimer une étiquette CDU
1. Dans la liste des livres, cliquer **🖨️** sur la ligne du livre
2. Cliquer **Imprimer l'étiquette**
3. Format : 60mm × 30mm (étiquettes standard)

### Enregistrer un prêt
1. Dans **📚 Livres**, cliquer **📖 Prêt** sur le livre souhaité
2. Choisir la durée : 1, 2 ou 3 semaines, ou date précise
3. Sélectionner l'élève dans la liste OU créer un nouvel élève
4. Cliquer **Enregistrer le prêt**

### Gérer les retours
1. Aller dans **📖 Emprunts**
2. Les retards apparaissent en rouge avec un badge ⚠️
3. Cliquer **✅ Rendu** quand le livre est retourné

---

## 🎓 Utilisation — Côté élève (interface publique)

1. L'élève ouvre l'URL de la bibliothèque
2. Il peut chercher un livre, filtrer par genre ou niveau
3. Cliquer **Détails** pour voir le résumé
4. Cliquer **📖 Emprunter** → choisir la durée → indiquer son nom/classe
5. Un message de confirmation avec la date de retour s'affiche

---

## ❓ Problèmes fréquents

**L'application ne démarre pas**
→ Vérifier que `DATABASE_URL` est bien configurée dans les variables Railway

**"Identifiants incorrects"**
→ Vérifier que `ADMIN_PASSWORD_1` et `ADMIN_PASSWORD_2` sont bien définies
→ Lors du premier démarrage, attendre 30 secondes que les comptes soient créés

**L'ISBN ne trouve pas le livre**
→ Certains livres ne sont pas dans OpenLibrary/Google Books
→ Saisir les informations manuellement

**Le CDU n'apparaît pas**
→ Saisir au moins le genre et commencer à taper le nom d'auteur
→ Le code se génère automatiquement dès que les deux champs sont remplis

---

## 📞 Structure du code (pour référence)

```
bibliotheque/
├── server/
│   ├── index.js      ← Serveur principal (API)
│   ├── db.js         ← Connexion PostgreSQL
│   ├── cdu.js        ← Génération des codes CDU
│   └── schema.sql    ← Structure de la base de données
├── client/
│   └── src/
│       ├── App.js        ← Interface principale
│       ├── components.js ← Formulaires et modales
│       ├── api.js        ← Appels vers le serveur
│       └── constants.js  ← Styles et constantes
├── package.json      ← Configuration Node.js
├── railway.json      ← Configuration Railway
└── GUIDE.md          ← Ce fichier
```
