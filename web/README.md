# Millésime — web

App Next.js (PWA) pour cataloguer sa cave à vin : photo face/dos, régénération
d'image par IA, extraction automatique des infos d'étiquette, notation et
suggestions d'accords mets-vins.

## Prérequis

- Node.js 20+
- Un projet Supabase (voir `../supabase/schema.sql`)
- Une clé API Gemini ([Google AI Studio](https://aistudio.google.com/apikey))

## Configuration

1. Copier `.env.example` en `.env.local` et renseigner les 3 variables.
2. Dans Supabase, exécuter `../supabase/schema.sql` dans le SQL Editor.
3. Connexion par code PIN (site réservé à une seule personne) : renseigner
   `OWNER_EMAIL` (email du compte Supabase de la propriétaire, qui doit déjà
   exister) et `INITIAL_PIN` (code de départ, 4 à 12 chiffres). Une fois le
   code changé depuis la page Réglages, `INITIAL_PIN` n'est plus utilisé.
   `SUPABASE_SERVICE_ROLE_KEY` est requis. Aucun email n'est envoyé.
4. Conseillé : dans Supabase Auth > Providers > Email, désactiver
   "Allow new users to sign up" pour que personne d'autre ne puisse créer de compte.

## Développement

```bash
npm install
npm run dev
```

L'app est accessible sur `http://localhost:3000`.

## Installation sur iPhone (PWA)

Ouvrir l'URL du site dans Safari, puis Partager > "Sur l'écran d'accueil".
Aucune publication sur l'App Store n'est nécessaire.
