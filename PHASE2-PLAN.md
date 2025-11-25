# 📋 Phase 2 - Fonctionnalités Manquantes

**Date de début**: 2025-11-25
**Statut**: 🚧 En cours
**Priorité**: Haute

---

## 🎯 Objectifs de la Phase 2

Ajouter les fonctionnalités essentielles manquantes pour transformer VOIE TV en une application production-ready avec authentification, persistance des données, et protections avancées.

---

## 📊 Vue d'ensemble des Sous-phases

| Sous-phase | Priorité | Complexité | Temps estimé | Statut |
|------------|----------|------------|--------------|--------|
| 2.A - Rate Limiting | 🔴 Critique | Faible | 1h | ⏳ Prochaine |
| 2.B - Authentification Simple | 🔴 Critique | Moyenne | 2-3h | ⏸️ En attente |
| 2.C - Base de Données | 🟡 Haute | Haute | 3-4h | ⏸️ En attente |
| 2.D - Améliorations UX | 🟢 Moyenne | Moyenne | 2h | ⏸️ En attente |

---

## 🚀 Phase 2.A - Rate Limiting (Quick Win)

### Objectif
Protéger les routes API contre les abus et limiter les coûts des API externes.

### Implémentation

#### Option 1: Middleware Next.js Simple (Recommandé pour MVP)
```typescript
// src/middleware.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

export function middleware(request: NextRequest) {
  const ip = request.ip ?? request.headers.get('x-forwarded-for') ?? 'unknown';
  const now = Date.now();

  // Rate limits
  const MAX_REQUESTS = 20; // requests per window
  const WINDOW_MS = 60000; // 1 minute

  const record = rateLimitMap.get(ip);

  if (!record || now > record.resetTime) {
    rateLimitMap.set(ip, { count: 1, resetTime: now + WINDOW_MS });
    return NextResponse.next();
  }

  if (record.count >= MAX_REQUESTS) {
    return NextResponse.json(
      { error: 'Too many requests' },
      { status: 429 }
    );
  }

  record.count++;
  return NextResponse.next();
}

export const config = {
  matcher: '/api/:path*',
};
```

#### Option 2: Upstash Redis (Production)
- Plus robuste pour applications distribuées
- Persiste entre les redéploiements
- Gratuit jusqu'à 10k requêtes/jour

**Packages nécessaires**:
```bash
pnpm add @upstash/redis @upstash/ratelimit
```

### Livrables
- [ ] Middleware de rate limiting
- [ ] Configuration par route (chat: 20/min, images: 5/min)
- [ ] Messages d'erreur clairs
- [ ] Tests de charge

---

## 🔐 Phase 2.B - Authentification Simple

### Objectif
Permettre aux utilisateurs de créer des comptes et sauvegarder leurs conversations.

### Architecture Choisie: Supabase Auth (Recommandé)

**Pourquoi Supabase?**
- ✅ Gratuit jusqu'à 50k MAU
- ✅ Auth + Database intégrés
- ✅ Support OAuth (Google, GitHub, etc.)
- ✅ Row Level Security (RLS)
- ✅ Excellent avec Next.js

### Installation
```bash
pnpm add @supabase/supabase-js @supabase/auth-helpers-nextjs
```

### Schéma Auth
```sql
-- Users table (auto-créée par Supabase Auth)
-- auth.users

-- Public profiles
CREATE TABLE profiles (
  id UUID REFERENCES auth.users PRIMARY KEY,
  email TEXT,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS Policies
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);
```

### Composants à créer
1. **AuthProvider** - Context pour l'état d'authentification
2. **LoginModal** - Modal de connexion/inscription
3. **ProfileMenu** - Menu utilisateur avec avatar
4. **ProtectedRoute** - HOC pour routes protégées

### Livrables
- [ ] Configuration Supabase
- [ ] AuthProvider component
- [ ] Login/Signup UI
- [ ] Profile management
- [ ] Session persistence

---

## 💾 Phase 2.C - Base de Données & Persistance

### Objectif
Sauvegarder les conversations, plans, et préférences utilisateur.

### Schéma de Base de Données

```sql
-- Conversations
CREATE TABLE conversations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users NOT NULL,
  title TEXT NOT NULL,
  system_prompt_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Messages
CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  conversation_id UUID REFERENCES conversations(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
  content TEXT NOT NULL,
  is_voice_input BOOLEAN DEFAULT FALSE,
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Plans
CREATE TABLE plans (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  phases JSONB NOT NULL,
  tags TEXT[],
  status TEXT DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- User Preferences
CREATE TABLE user_preferences (
  user_id UUID REFERENCES auth.users PRIMARY KEY,
  theme TEXT DEFAULT 'system',
  default_voice TEXT DEFAULT 'nova',
  default_system_prompt TEXT DEFAULT 'general_interreligious',
  preferences JSONB,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS Policies for all tables
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;

-- Conversations policies
CREATE POLICY "Users can view own conversations"
  ON conversations FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own conversations"
  ON conversations FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own conversations"
  ON conversations FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own conversations"
  ON conversations FOR DELETE
  USING (auth.uid() = user_id);

-- Messages policies (inherited from conversations)
CREATE POLICY "Users can view own messages"
  ON messages FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM conversations
      WHERE conversations.id = messages.conversation_id
      AND conversations.user_id = auth.uid()
    )
  );

-- Similar policies for plans and preferences...
```

### Services à créer
1. **conversation-db.ts** - CRUD pour conversations
2. **message-db.ts** - CRUD pour messages
3. **plan-db.ts** - CRUD pour plans
4. **sync-service.ts** - Sync localStorage ↔ DB

### Migration LocalStorage → Database
```typescript
// Migration automatique au premier login
async function migrateLocalStorageToDb() {
  const localConversations = chatStorage.getAllConversations();

  for (const conv of localConversations) {
    await db.conversations.create({
      title: conv.title,
      messages: conv.messages,
      // ...
    });
  }

  // Clear localStorage après migration
  chatStorage.clear();
}
```

### Livrables
- [ ] Schéma SQL complet
- [ ] Services database TypeScript
- [ ] Migration localStorage → DB
- [ ] Sync automatique
- [ ] Backup/Export fonctionnel

---

## 🎨 Phase 2.D - Améliorations UX

### 2.D.1 - Mobile First

**Problèmes actuels**:
- Sidebar prend trop de place sur mobile
- Inputs trop petits
- Navigation difficile

**Solutions**:
1. **Bottom Sheet pour mobile**
   ```bash
   pnpm add vaul # Déjà installé
   ```

2. **Responsive Chat Input**
   - Boutons plus grands sur mobile
   - Auto-focus intelligent
   - Clavier virtuel bien géré

3. **Navigation optimisée**
   - Bottom navigation bar sur mobile
   - Swipe gestures
   - Haptic feedback

### 2.D.2 - Édition/Suppression de Messages

**Fonctionnalités**:
1. **Menu contextuel sur message**
   - ✏️ Éditer (user messages seulement)
   - 🗑️ Supprimer
   - 📋 Copier
   - 🔄 Régénérer (assistant messages)

2. **Édition inline**
   ```typescript
   const [editingMessageId, setEditingMessageId] = useState<string | null>(null);

   function handleEdit(messageId: string, newContent: string) {
     // Update message
     // Optionally regenerate responses after edited message
   }
   ```

3. **Confirmation avant suppression**
   - Alert dialog pour actions destructives

### 2.D.3 - Partage de Conversations

**Méthodes**:
1. **Lien public** (anonymisé)
   ```
   https://voie-tv.vercel.app/shared/abc123
   ```

2. **Export formaté**
   - PDF avec styling
   - Markdown pour blog
   - Image (screenshot)

3. **Embed code**
   ```html
   <iframe src="https://voie-tv.vercel.app/embed/abc123"></iframe>
   ```

### Livrables
- [ ] Mobile-first redesign
- [ ] Message editing
- [ ] Share functionality
- [ ] Better loading states
- [ ] Error boundaries

---

## 📦 Dépendances Additionnelles

```json
{
  "dependencies": {
    "@supabase/supabase-js": "^2.39.0",
    "@supabase/auth-helpers-nextjs": "^0.8.7",
    "@upstash/redis": "^1.28.0",
    "@upstash/ratelimit": "^1.0.0",
    "date-fns": "^3.0.0", // Déjà installé
    "nanoid": "^5.0.0"
  },
  "devDependencies": {
    "@types/node": "^20.0.0" // Déjà installé
  }
}
```

---

## 🧪 Plan de Tests

### Tests Unitaires
- [ ] Rate limiting middleware
- [ ] Auth helpers
- [ ] Database services
- [ ] Sync logic

### Tests d'Intégration
- [ ] Login flow complet
- [ ] Création/lecture conversations
- [ ] Migration localStorage
- [ ] API rate limits

### Tests E2E (Optionnel)
- [ ] Parcours utilisateur complet
- [ ] Responsive design
- [ ] Performance

---

## 📈 Métriques de Succès

| Métrique | Objectif |
|----------|----------|
| Temps de chargement | < 2s |
| Taux d'erreur API | < 1% |
| Conversions signup | > 20% |
| Mobile usability score | > 90/100 |
| Lighthouse Performance | > 90/100 |

---

## ⚠️ Risques & Mitigations

| Risque | Impact | Probabilité | Mitigation |
|--------|--------|-------------|------------|
| Coûts Supabase dépassés | 🔴 Haute | 🟡 Moyenne | Monitoring + Alertes |
| Migration données ratée | 🔴 Haute | 🟢 Faible | Tests + Backups |
| Performance DB | 🟡 Moyenne | 🟡 Moyenne | Indexes + Pagination |
| Complexité auth | 🟡 Moyenne | 🟢 Faible | Supabase simplifie |

---

## 🚀 Ordre d'Implémentation Recommandé

### Semaine 1
1. ✅ Phase 2.A - Rate Limiting (1h)
2. ⏳ Phase 2.B - Auth setup (3h)

### Semaine 2
3. ⏸️ Phase 2.C - Database (4h)
4. ⏸️ Phase 2.D.1 - Mobile UX (2h)

### Semaine 3
5. ⏸️ Phase 2.D.2 - Message editing (1h)
6. ⏸️ Phase 2.D.3 - Sharing (2h)
7. ⏸️ Tests & Polish (2h)

---

## 📚 Ressources

- [Supabase Docs](https://supabase.com/docs)
- [Next.js Auth](https://nextjs.org/docs/authentication)
- [Upstash Rate Limiting](https://upstash.com/docs/redis/features/ratelimiting)
- [Mobile-First Design](https://web.dev/mobile-first/)

---

## 🎯 Prochaine Action

**Commencer par Phase 2.A - Rate Limiting**

Voulez-vous que je commence l'implémentation maintenant?
