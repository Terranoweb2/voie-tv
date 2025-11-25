# 🚦 Rate Limiting - VOIE TV

**Status**: ✅ Implémenté
**Date**: 2025-11-25
**Version**: 1.0.0

---

## 📋 Vue d'Ensemble

Le rate limiting protège l'application contre les abus et contrôle les coûts des API externes (DeepSeek et OpenAI). Il limite le nombre de requêtes qu'un client peut effectuer dans une fenêtre de temps donnée.

---

## 🎯 Limites Configurées

| Route | Limite | Fenêtre | Raison |
|-------|--------|---------|--------|
| `/api/chat` | 20 req/min | 60s | Modéré pour usage normal |
| `/api/images` | 5 req/min | 60s | DALL-E 3 est coûteux (~$0.04/image) |
| Autres `/api/*` | 30 req/min | 60s | Par défaut sécurisé |

---

## 🏗️ Architecture

### Fichier Principal
**[src/middleware.ts](src/middleware.ts)** - Middleware Next.js qui intercepte toutes les requêtes API

### Fonctionnement

```
┌─────────────┐
│   Client    │
└──────┬──────┘
       │ Request
       ▼
┌─────────────────────┐
│   Middleware        │
│  (Rate Limiting)    │
└──────┬──────────────┘
       │ Checks:
       │ - IP address
       │ - Route
       │ - Request count
       │ - Time window
       ▼
  ┌────┴────┐
  │ Allowed?│
  └────┬────┘
       │
   ┌───┴───┐
   │  Yes  │  No
   ▼       ▼
┌──────┐ ┌────────────┐
│ API  │ │ 429 Error  │
│Route │ │Too Many    │
│      │ │Requests    │
└──────┘ └────────────┘
```

### Stockage

**Développement**: In-memory Map (simple, rapide)
- ✅ Pas de dépendance externe
- ✅ Performance excellente
- ⚠️  Perdu au redémarrage
- ⚠️  Ne fonctionne pas avec instances multiples

**Production recommandée**: Upstash Redis
- ✅ Persiste entre redéploiements
- ✅ Partagé entre instances
- ✅ Gratuit jusqu'à 10k req/jour
- Installation: `pnpm add @upstash/redis @upstash/ratelimit`

---

## 🔧 Configuration

### Modifier les Limites

Éditez [src/middleware.ts](src/middleware.ts:25-41):

```typescript
const RATE_LIMITS = {
  '/api/chat': {
    maxRequests: 20,        // Nombre max de requêtes
    windowMs: 60000,        // Fenêtre en millisecondes (1 min)
    message: 'Message personnalisé',
  },
  // ...
};
```

### Headers de Réponse

Toutes les réponses incluent des headers informatifs:

```http
X-RateLimit-Limit: 20           # Limite totale
X-RateLimit-Remaining: 15       # Requêtes restantes
X-RateLimit-Reset: 2025-11-25T12:00:00Z  # Réinitialisation
```

### Réponse 429 (Rate Limit Exceeded)

```json
{
  "error": "Rate limit exceeded",
  "message": "Trop de requêtes de chat. Veuillez patienter 1 minute.",
  "retryAfter": 45,
  "resetTime": "2025-11-25T12:00:00Z"
}
```

Headers additionnels:
```http
HTTP/1.1 429 Too Many Requests
Retry-After: 45
X-RateLimit-Limit: 20
X-RateLimit-Remaining: 0
X-RateLimit-Reset: 2025-11-25T12:00:00Z
```

---

## 🧪 Tests

### Interface de Test

Ouvrir: **http://localhost:3000/test-ratelimit.html**

**Fonctionnalités**:
- ✅ Test unitaire par route
- ✅ Test de burst (envois multiples)
- ✅ Test de charge configurable
- ✅ Statistiques en temps réel
- ✅ Visualisation des headers

### Tests Manuels

#### Test 1: Limite Chat (20/min)
```bash
# Envoyer 25 requêtes rapidement
for i in {1..25}; do
  curl -X POST http://localhost:3000/api/chat \
    -H "Content-Type: application/json" \
    -d '{"messages":[{"role":"user","content":"test"}],"stream":false}' \
    -w "\nStatus: %{http_code}\n" &
done
```

**Résultat attendu**: 20 succès (200), 5 rejets (429)

#### Test 2: Limite Images (5/min)
```bash
# Envoyer 10 requêtes
for i in {1..10}; do
  curl -X POST http://localhost:3000/api/images \
    -H "Content-Type: application/json" \
    -d '{"prompt":"test"}' \
    -w "\nStatus: %{http_code}\n" &
done
```

**Résultat attendu**: 5 succès (200), 5 rejets (429)

---

## 💻 Intégration Client

### Gérer les Erreurs 429

**Dans api-service.ts**:

```typescript
export async function* streamChatResponse(options: ChatOptions) {
  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(options),
    });

    // Gérer rate limiting
    if (response.status === 429) {
      const error = await response.json();
      const retryAfter = error.retryAfter;

      throw new Error(
        `Rate limit atteint. Veuillez patienter ${retryAfter} secondes.`
      );
    }

    // ... reste du code
  } catch (error) {
    // Afficher toast ou notification
    console.error('Rate limit:', error);
    throw error;
  }
}
```

### Retry avec Backoff

```typescript
async function fetchWithRetry(url: string, options: any, maxRetries = 3) {
  for (let i = 0; i < maxRetries; i++) {
    const response = await fetch(url, options);

    if (response.status === 429) {
      const retryAfter = parseInt(
        response.headers.get('Retry-After') || '60'
      );

      console.log(`Rate limited. Retrying after ${retryAfter}s...`);
      await new Promise(resolve => setTimeout(resolve, retryAfter * 1000));
      continue;
    }

    return response;
  }

  throw new Error('Max retries reached');
}
```

### Afficher l'État au User

```typescript
// Dans ChatContainer
const [rateLimitInfo, setRateLimitInfo] = useState({
  remaining: null,
  limit: null,
  reset: null,
});

// Après chaque requête
const response = await fetch('/api/chat', options);
setRateLimitInfo({
  remaining: response.headers.get('X-RateLimit-Remaining'),
  limit: response.headers.get('X-RateLimit-Limit'),
  reset: response.headers.get('X-RateLimit-Reset'),
});
```

```jsx
// Dans le UI
{rateLimitInfo.remaining && (
  <div className="text-xs text-muted-foreground">
    {rateLimitInfo.remaining}/{rateLimitInfo.limit} requêtes restantes
  </div>
)}
```

---

## 📊 Monitoring

### Logs Console

Le middleware log automatiquement:
```
[Rate Limit] IP: 127.0.0.1, Route: /api/chat, Count: 15/20
[Rate Limit] IP: 127.0.0.1, Route: /api/chat - BLOCKED (20/20)
```

### Métriques à Surveiller

En production, monitorer:
- Nombre de requêtes 429
- IPs avec le plus de rejets
- Routes les plus sollicitées
- Patterns d'abus

### Intégration Monitoring (Recommandé)

```typescript
// Dans middleware.ts
import { track } from '@/lib/analytics';

if (record.count >= config.maxRequests) {
  // Log pour monitoring
  track('rate_limit_exceeded', {
    ip: clientId,
    route: pathname,
    timestamp: now,
  });

  return NextResponse.json(...);
}
```

---

## 🔄 Migration vers Upstash Redis

### 1. Configuration

```bash
# Installer les packages
pnpm add @upstash/redis @upstash/ratelimit
```

Ajouter dans [.env.local](.env.local):
```env
UPSTASH_REDIS_REST_URL=your_url
UPSTASH_REDIS_REST_TOKEN=your_token
```

### 2. Nouveau Middleware

```typescript
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

const redis = Redis.fromEnv();

const rateLimiters = {
  chat: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(20, '1 m'),
  }),
  images: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(5, '1 m'),
  }),
};

export async function middleware(request: NextRequest) {
  const ip = getClientIdentifier(request);

  let ratelimit;
  if (pathname.startsWith('/api/chat')) {
    ratelimit = rateLimiters.chat;
  } else if (pathname.startsWith('/api/images')) {
    ratelimit = rateLimiters.images;
  }

  const { success, limit, remaining, reset } = await ratelimit.limit(ip);

  if (!success) {
    return NextResponse.json(
      { error: 'Rate limit exceeded' },
      { status: 429 }
    );
  }

  return NextResponse.next();
}
```

---

## ⚠️ Considérations

### Limites Actuelles

1. **In-memory storage**
   - ⚠️  Perdu au restart
   - ⚠️  Pas de partage entre instances
   - ✅  OK pour développement et petite échelle

2. **Identification par IP**
   - ⚠️  Peut bloquer plusieurs users derrière même proxy
   - ⚠️  VPN peut contourner
   - ✅  Simple et efficace pour la plupart des cas

### Améliorations Futures

1. **Rate limiting par utilisateur authentifié**
   - Plus précis que par IP
   - Limites différentes par plan (free/premium)

2. **Quotas mensuels**
   - Limiter coûts à long terme
   - Ex: 1000 messages/mois, 50 images/mois

3. **Alertes automatiques**
   - Notifier admin si abuse détecté
   - Bloquer automatiquement IPs suspectes

---

## 📚 Ressources

- [Next.js Middleware Docs](https://nextjs.org/docs/app/building-your-application/routing/middleware)
- [Upstash Rate Limiting](https://upstash.com/docs/redis/features/ratelimiting)
- [HTTP 429 Spec](https://developer.mozilla.org/en-US/docs/Web/HTTP/Status/429)

---

## ✅ Checklist de Déploiement

- [x] Middleware implémenté
- [x] Limites configurées par route
- [x] Headers informatifs ajoutés
- [x] Messages d'erreur clairs
- [x] Interface de test créée
- [ ] Tests automatisés (optionnel)
- [ ] Migration vers Upstash Redis (si multi-instances)
- [ ] Monitoring en production
- [ ] Documentation client

---

**Status**: ✅ **Phase 2.A Complétée**
**Prochaine étape**: Phase 2.B - Authentification
