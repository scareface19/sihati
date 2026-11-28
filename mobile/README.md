# SIHATI Mobile (صحّتي) - Compagnon Médical Patient

Application mobile native développée avec **React Native**, **Expo SDK 51** et **Expo Router v3**.
Spécialement conçue pour les patients en Algérie, conforme à la loi 18-07 sur la protection des données de santé.

---

## 📱 Fonctionnalités Principales

1. **Authentification Sécurisée par SMS OTP :**
   - Saisie du numéro algérien (`+213 ...`)
   - Validation par code OTP à 6 chiffres
2. **Tableau de Bord Santé :**
   - Suivi des constantes vitales (Tension artérielle, Glycémie à jeun)
   - Rappel important de renouvellement d'ordonnance
   - Prochain rendez-vous médical avec localisation et date
   - Rappels quotidiens des prises de médicaments avec validation interactive
3. **Dossier Médical Partagé 360° :**
   - Fiche d'urgence vitale (Groupe sanguin O+, Allergies critiques, ALD)
   - Organisation par spécialité médicale (Cardiologie, Endocrinologie, Pneumologie, Médecine Générale, etc.)
   - Timeline chronologique des consultations, comptes-rendus et ordonnances
   - Numérisation et téléversement de documents (ordonnances, radios, analyses)
4. **Annuaire des Médecins & Prise de Rendez-vous en Ligne :**
   - Recherche par spécialité et par Wilaya
   - Fiches praticiens avec notation, avis et tarifs
   - Sélection du jour et du créneau horaire avec confirmation instantanée
5. **Carte Chifa 3D & SOS Urgence :**
   - Numérisation et QR Code Chifa (couverture 80% CNAS)
   - Déclencheur SOS d'alerte pour la Protection Civile et les proches

---

## 🚀 Démarrage en Mode Développement

```bash
cd mobile
npm install
npx expo start
```

Scannez le QR Code affiché dans votre terminal avec l'application **Expo Go** (disponible sur Google Play Store et Apple App Store).

---

## 📦 Génération des Fichiers APK (Android) & IPA (iOS)

Le projet est pré-configuré avec **EAS (Expo Application Services)** via le fichier `eas.json`.

### 1. Installation de l'outil EAS CLI
```bash
npm install -g eas-cli
eas login
```

### 2. Générer le fichier APK Android (Installation directe sans Google Play)
```bash
npx eas build -p android --profile preview
```
*Le build dans le cloud génère directement un lien pour télécharger le fichier `.apk` prêt à installer sur n'importe quel smartphone Android.*

### 3. Générer le bundle Google Play Store (AAB)
```bash
npx eas build -p android --profile production
```

### 4. Générer l'application iOS (IPA / TestFlight)
```bash
npx eas build -p ios --profile production
```

---

## ⚙️ Configuration EAS (`eas.json`)

Le fichier `eas.json` inclus à la racine de `/mobile` contient :
- Profil `preview` configuré avec `"buildType": "apk"` pour tester immédiatement sur appareil.
- Profil `production` pour les livraisons officielles sur les stores.
