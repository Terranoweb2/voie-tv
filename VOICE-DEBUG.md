# 🐛 Debug Mode Vocal - VOIE TV

## Problème Actuel

La page reste bloquée sur "Écoute en cours..." malgré la correction des routes API.

## Erreurs Visibles dans la Console

1. **Erreurs Zoer (NON LIÉES)**:
   ```
   Failed to obtain the basic Settings
   errorCode: 'APP_NOT_EXIST'
   errorMessage: 'APP_NOT_EXIST'
   ```
   ⚠️ Ces erreurs viennent de `/zoer_proxy` et n'affectent PAS le mode vocal

2. **Erreur favicon (NON LIÉE)**:
   ```
   GET http://localhost:3000/favicon.ico 404
   ```
   ⚠️ Erreur cosmétique sans impact

## Diagnostics à Vérifier

### 1. Permissions Microphone

**Vérifier dans le navigateur**:
- Chrome: `chrome://settings/content/microphone`
- Localhost devrait être autorisé

**Test manuel**:
```javascript
// Dans la console du navigateur
navigator.mediaDevices.getUserMedia({ audio: true })
  .then(stream => {
    console.log('✅ Microphone OK', stream);
    stream.getTracks().forEach(t => t.stop());
  })
  .catch(err => console.error('❌ Microphone error:', err));
```

### 2. État du MediaRecorder

Le problème possible: `MediaRecorder` ne se termine jamais.

**Causes potentielles**:
- Détection de silence ne fonctionne pas
- `analyser` n'est pas connecté correctement
- Pas de son détecté (seuil trop élevé)

### 3. Logs de Debug

Ajouter des logs dans `voice-service.ts`:

```typescript
// Dans detectSilence
if (average > SOUND_THRESHOLD) {
  console.log('🎤 Son détecté:', average); // <-- Ajouter
  lastSoundTime = Date.now();
  // ...
}

// Dans startListening
this.mediaRecorder.onstop = async () => {
  console.log('⏹️ Recording stopped'); // <-- Ajouter
  // ...
};
```

## Solutions Possibles

### Solution 1: Forcer l'arrêt après timeout

Dans `voice-service.ts`, ajouter un timeout de sécurité:

```typescript
async startListening(...) {
  // Timeout de sécurité (30 secondes max)
  const maxRecordingTime = 30000;
  const timeoutId = setTimeout(() => {
    console.warn('⏱️ Timeout - Arrêt forcé');
    if (this.mediaRecorder && this.isRecording) {
      this.mediaRecorder.stop();
    }
  }, maxRecordingTime);

  this.mediaRecorder.onstop = async () => {
    clearTimeout(timeoutId); // Annuler timeout
    // ... reste du code
  };
}
```

### Solution 2: Bouton d'arrêt manuel

Ajouter un bouton "Arrêter l'écoute" dans l'UI:

```typescript
// Dans voice/page.tsx
{voiceState === 'listening' && (
  <Button onClick={() => voiceService.stopListening()}>
    Arrêter manuellement
  </Button>
)}
```

### Solution 3: Réduire seuil de silence

Si pas de son détecté:

```typescript
// Dans voice-service.ts
const SOUND_THRESHOLD = 5; // Actuellement
// Essayer:
const SOUND_THRESHOLD = 2; // Plus sensible
```

### Solution 4: Logs détaillés

Activer logs détaillés temporairement:

```typescript
this.silenceDetectionInterval = setInterval(() => {
  // ...
  const average = sum / bufferLength;

  // LOG DÉTAILLÉ
  if (Math.random() < 0.1) { // Log 10% du temps
    console.log('Audio level:', average, 'Threshold:', SOUND_THRESHOLD);
  }

  // ...
}, CHECK_INTERVAL);
```

## Test Rapide

### 1. Test sans détection de silence

Modifier `startListening` pour arrêter après 5 secondes:

```typescript
// Remplacer
this.detectSilence(stream, () => { ... });

// Par
setTimeout(() => {
  if (this.mediaRecorder && this.isRecording) {
    this.mediaRecorder.stop();
  }
}, 5000); // Arrêt après 5s
```

Si ça fonctionne → Le problème est dans `detectSilence()`

### 2. Test manuel dans console

```javascript
// Dans la console navigateur sur /voice
voiceService.stopListening();
// Voir si ça débloque
```

## Prochaines Étapes

1. **Vérifier permissions** microphone dans navigateur
2. **Tester avec timeout** simple (5 secondes)
3. **Ajouter logs** pour voir niveaux audio
4. **Tester avec seuil** plus bas
5. **Ajouter bouton** arrêt manuel

## Variables d'Environnement

**À vérifier dans `.env.local`**:
```env
OPENAI_API_KEY=sk-xxx... # ✅ Présent
```

**Tester routes API**:
```bash
# Test TTS
curl -X POST http://localhost:3000/api/voice/speak \
  -H "Content-Type: application/json" \
  -d '{"text":"test","voice":"nova"}'

# Devrait retourner audio MP3
```

## Notes

- Les erreurs Zoer (`APP_NOT_EXIST`) sont **normales** et peuvent être ignorées
- Ces erreurs viennent d'une intégration Zoer.ai qui n'est pas configurée
- Le mode vocal **n'en dépend pas**

---

**Status**: 🐛 En debug
**Action recommandée**: Ajouter timeout de sécurité + bouton arrêt manuel
