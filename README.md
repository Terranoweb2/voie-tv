# 🕊️ VOIE TV - Assistant IA Inter-Religieux

Application Next.js moderne offrant un assistant IA spécialisé dans le dialogue inter-religieux, alimenté par DeepSeek et enrichi de capacités de génération d'images via DALL-E 3.

## ✨ Fonctionnalités

- 💬 **Chat IA Intelligent** - Conversations contextuelles avec streaming en temps réel
- 🎨 **Génération d'Images** - Création d'illustrations religieuses avec DALL-E 3
- 🗣️ **Contrôle Vocal** - Interface vocale pour interactions mains-libres
- 📋 **Gestion de Plans** - Création et suivi de plans d'études religieuses
- 🔍 **Recherche Avancée** - Recherche dans l'historique des conversations
- 📊 **Statistiques** - Analyse de l'utilisation et des sujets abordés
- 📥 **Export Multi-format** - Export en TXT, JSON, Markdown
- 🌓 **Mode Sombre/Clair** - Thème adaptatif
- 🔒 **Sécurité Renforcée** - API keys protégées, headers de sécurité

## 🏗️ Stack Technique

- **Framework**: Next.js 15.2.4 (App Router + Turbopack)
- **React**: 19.1.0
- **TypeScript**: 5.8.3
- **Styling**: Tailwind CSS 4.1.11
- **UI Components**: Radix UI + shadcn/ui
- **AI Services**:
  - DeepSeek (Chat & Raisonnement)
  - OpenAI DALL-E 3 (Génération d'images)
- **Database**: PostgreSQL + PostgREST
- **Package Manager**: pnpm

## 🚀 Installation

### Prérequis

- Node.js 20+
- pnpm (recommandé) ou npm
- Clés API DeepSeek et OpenAI

### Étapes d'installation

1. **Cloner le projet**
   ```bash
   git clone <votre-repo>
   cd "VOIE TV"
   ```

2. **Installer les dépendances**
   ```bash
   pnpm install
   ```

3. **Configurer les variables d'environnement**
   ```bash
   cp .env.example .env.local
   ```

4. **Ajouter vos clés API dans `.env.local`**
   ```env
   DEEPSEEK_API_KEY=votre_clé_deepseek
   OPENAI_API_KEY=votre_clé_openai
   ```

   Obtenir vos clés:
   - DeepSeek: https://platform.deepseek.com/
   - OpenAI: https://platform.openai.com/

5. **Lancer le serveur de développement**
   ```bash
   pnpm dev
   ```

6. **Ouvrir l'application**

   Naviguer vers [http://localhost:3000](http://localhost:3000)

## 🧪 Tests

Pour tester les routes API sécurisées:

```
http://localhost:3000/test-api.html
```

Cette interface permet de:
- Tester l'API de chat (DeepSeek)
- Tester la génération d'images (DALL-E)
- Vérifier la sécurité des clés API

## 🔒 Sécurité

Ce projet implémente des mesures de sécurité robustes:

- ✅ Clés API protégées côté serveur uniquement
- ✅ Routes API proxy pour éviter l'exposition des secrets
- ✅ Headers de sécurité (CSP, X-Frame-Options, etc.)
- ✅ CORS configuré de manière restrictive
- ✅ Validation des entrées utilisateur

**Voir [SECURITY.md](SECURITY.md) pour plus de détails.**

## 📁 Structure du Projet

```
VOIE TV/
├── src/
│   ├── app/                    # Pages Next.js (App Router)
│   │   ├── api/                # Routes API sécurisées ⭐
│   │   │   ├── chat/           # Proxy DeepSeek
│   │   │   └── images/         # Proxy DALL-E
│   │   ├── page.tsx            # Page d'accueil
│   │   ├── plans/              # Gestion des plans
│   │   └── voice/              # Mode vocal
│   ├── components/
│   │   ├── chat/               # Composants de chat
│   │   ├── advanced/           # Fonctionnalités avancées
│   │   ├── plan/               # Gestion des plans
│   │   └── ui/                 # Composants UI réutilisables
│   ├── lib/                    # Services & utilitaires
│   │   ├── api-service.ts      # Client API sécurisé ⭐
│   │   ├── ai-service.ts       # Service IA principal
│   │   ├── deepseek-service.ts # DeepSeek integration
│   │   ├── dalle-service.ts    # DALL-E integration
│   │   └── ...
│   ├── data/                   # Données statiques
│   │   ├── bible-versions.ts
│   │   └── religious-knowledge.ts
│   └── types/                  # Types TypeScript
├── public/                     # Assets statiques
├── .env.local                  # Variables d'environnement (gitignored)
├── .env.example                # Template de configuration ⭐
├── SECURITY.md                 # Documentation sécurité ⭐
└── test-api.html               # Interface de test ⭐

⭐ = Nouveaux fichiers (Phase 1)
```

## 🎯 Scripts Disponibles

```bash
pnpm dev          # Démarre le serveur de développement
pnpm build        # Build de production
pnpm start        # Lance le serveur de production
pnpm lint         # Vérifie le code avec ESLint
```

## 🚀 Déploiement

### Vercel (Recommandé)

1. Pusher le code sur GitHub
2. Importer dans Vercel
3. Configurer les variables d'environnement:
   - `DEEPSEEK_API_KEY`
   - `OPENAI_API_KEY`
   - `ALLOWED_ORIGINS` (votre domaine)
4. Déployer

### Autres Plateformes

Compatible avec:
- Railway
- Render
- Netlify
- Docker

## 📝 Changelog

### Phase 1 - Sécurité & Configuration ✅

- Migration des clés API vers variables d'environnement
- Création de routes API sécurisées (`/api/chat`, `/api/images`)
- Amélioration de la configuration CORS
- Ajout de headers de sécurité
- Documentation complète de sécurité
- Interface de test des API

**Détails complets**: [PHASE1-COMPLETED.md](PHASE1-COMPLETED.md)

## 🤝 Contribution

Les contributions sont les bienvenues! Veuillez:

1. Fork le projet
2. Créer une branche (`git checkout -b feature/AmazingFeature`)
3. Commit vos changements (`git commit -m 'Add AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrir une Pull Request

## 📄 Licence

Ce projet est sous licence MIT.

## 📧 Contact

Pour toute question ou suggestion:
- Issues GitHub: [Ouvrir un ticket]
- Email: votre-email@example.com

## 🙏 Remerciements

- [Next.js](https://nextjs.org) - Framework React
- [DeepSeek](https://deepseek.com) - Modèle IA
- [OpenAI](https://openai.com) - DALL-E 3
- [Radix UI](https://radix-ui.com) - Composants UI
- [Tailwind CSS](https://tailwindcss.com) - Styling

---

**Fait avec ❤️ pour promouvoir le dialogue inter-religieux**
