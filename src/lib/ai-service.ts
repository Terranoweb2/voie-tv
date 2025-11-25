
import { Message } from '@/types/chat';
import { generateProjectPlan, detectPlanIntent } from './plan-generator';
import { planStorage } from './plan-storage';
import { streamDeepSeekResponse, convertMessagesToDeepSeek } from './deepseek-service';
import { getDefaultSystemPrompt } from '@/data/system-prompts';
import { 
  generateImageWithDalle, 
  detectImageGenerationIntent, 
  extractImagePromptFromMessage,
  enhanceReligiousImagePrompt 
} from './dalle-service';

export async function generateAIResponse(
  messages: Message[],
  systemPromptOverride?: string
): Promise<string> {
  const lastMessage = messages[messages.length - 1];
  
  if (detectImageGenerationIntent(lastMessage?.content || '')) {
    try {
      const userPrompt = extractImagePromptFromMessage(lastMessage.content);
      const enhancedPrompt = enhanceReligiousImagePrompt(userPrompt);
      
      const imageResult = await generateImageWithDalle({
        prompt: enhancedPrompt,
        size: '1024x1024',
        quality: 'hd',
        style: 'vivid',
      });

      const imageUrl = imageResult.data[0]?.url;
      const revisedPrompt = imageResult.data[0]?.revised_prompt;

      return `🎨 **Image générée avec succès !**

![Image générée](${imageUrl})

**Votre demande :** ${userPrompt}

${revisedPrompt ? `**Prompt optimisé :** ${revisedPrompt}` : ''}

**Caractéristiques de l'image :**
• Résolution : 1024x1024 pixels (Haute qualité)
• Modèle : DALL-E 3 (OpenAI)
• Style : Vivid (Couleurs vibrantes et détails riches)
• Qualité : HD

L'image a été générée avec respect des traditions religieuses et culturelles. Elle est adaptée à un usage éducatif et spirituel.

💡 **Astuce :** Vous pouvez cliquer avec le bouton droit sur l'image pour la télécharger ou l'enregistrer.`;
    } catch (error) {
      console.error('Image generation error:', error);
      return `❌ **Erreur lors de la génération de l'image**

Je n'ai pas pu générer l'image demandée. Cela peut être dû à :
• Une surcharge temporaire de l'API OpenAI
• Un problème de connexion réseau
• Un contenu qui ne respecte pas les politiques d'utilisation

**Suggestions :**
1. Reformulez votre demande de manière plus descriptive
2. Assurez-vous que votre demande respecte les directives éthiques
3. Réessayez dans quelques instants

Je reste disponible pour répondre à vos questions religieuses et spirituelles ! 🙏`;
    }
  }
  
  const planIntent = detectPlanIntent(lastMessage?.content || '');
  if (planIntent) {
    const plan = generateProjectPlan(planIntent);
    planStorage.savePlan(plan);
    
    return `Excellent ! J'ai créé un plan détaillé pour "${plan.title}". Voici la structure :

**📋 Plan de Projet : ${plan.title}**

${plan.description ? `*${plan.description}*\n\n` : ''}

**Phases du projet :**

${plan.phases.map((phase, index) => `
**${index + 1}. ${phase.title}**
${phase.description || ''}

Tâches principales :
${phase.tasks.slice(0, 3).map(task => `• ${task.title}${task.description ? ` - ${task.description}` : ''}`).join('\n')}
${phase.tasks.length > 3 ? `\n... et ${phase.tasks.length - 3} autres tâches` : ''}
`).join('\n')}

**📊 Statistiques :**
• Nombre total de phases : ${plan.phases.length}
• Nombre total de tâches : ${plan.phases.reduce((sum, p) => sum + p.tasks.length, 0)}
• Type de projet : ${plan.tags?.join(', ')}

Le plan complet est maintenant disponible dans votre interface. Vous pouvez :
✅ Cocher les tâches au fur et à mesure
📝 Modifier les détails
📥 Exporter le plan
📊 Suivre votre progression

Souhaitez-vous que je vous aide à personnaliser ce plan ou à ajouter des détails spécifiques ?`;
  }

  const deepSeekMessages = convertMessagesToDeepSeek(
    messages.map(m => ({ role: m.role, content: m.content }))
  );

  const systemPrompt = systemPromptOverride || getDefaultSystemPrompt().prompt;

  let fullResponse = '';
  
  try {
    for await (const chunk of streamDeepSeekResponse(deepSeekMessages, { systemPrompt })) {
      fullResponse += chunk;
    }
    
    return fullResponse || 'Désolé, je n\'ai pas pu générer une réponse. Veuillez réessayer.';
  } catch (error) {
    console.error('DeepSeek API error:', error);
    return `Je rencontre actuellement des difficultés techniques avec l'API DeepSeek. Voici une réponse de secours :

Je suis VOIE TV, votre assistant IA spécialisé en **études inter-religieuses**. 

**🕊️ Mes domaines d'expertise :**

• **Christianisme** : Trinité, Sacrements, Bible, Salut, Pratiques
• **Islam** : Tawhid, Cinq Piliers, Coran, Prophètes, Pratiques
• **Études Comparatives** : Points communs, différences, dialogue
• **Autres Religions** : Judaïsme, Hindouisme, Bouddhisme

**💡 Je peux aussi vous aider avec :**
• Planification d'études religieuses
• Création de plans de projet
• Rédaction et analyse
• Organisation et structuration
• **Génération d'images religieuses** (Demandez-moi de créer une illustration !)

Veuillez réessayer votre question dans un instant.`;
  }
}

export async function* streamAIResponse(
  messages: Message[],
  systemPromptOverride?: string
): AsyncGenerator<string> {
  const lastMessage = messages[messages.length - 1];

  if (detectImageGenerationIntent(lastMessage?.content || '')) {
    const fullResponse = await generateAIResponse(messages, systemPromptOverride);
    const words = fullResponse.split(' ');

    for (let i = 0; i < words.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 30 + Math.random() * 70));
      yield words[i] + (i < words.length - 1 ? ' ' : '');
    }
    return;
  }

  const planIntent = detectPlanIntent(lastMessage?.content || '');
  if (planIntent) {
    const fullResponse = await generateAIResponse(messages, systemPromptOverride);
    const words = fullResponse.split(' ');

    for (let i = 0; i < words.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 30 + Math.random() * 70));
      yield words[i] + (i < words.length - 1 ? ' ' : '');
    }
    return;
  }

  const systemPrompt = systemPromptOverride || getDefaultSystemPrompt().prompt;

  try {
    // Use our secure API route instead of calling DeepSeek directly
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages: messages.map(m => ({ role: m.role, content: m.content })),
        systemPrompt,
        stream: true,
        temperature: 0.7,
        maxTokens: 2000,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `API error: ${response.statusText}`);
    }

    const reader = response.body?.getReader();
    if (!reader) {
      throw new Error('Response body is not readable');
    }

    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        const trimmedLine = line.trim();
        if (!trimmedLine || trimmedLine === 'data: [DONE]') continue;

        if (trimmedLine.startsWith('data: ')) {
          try {
            const jsonData = JSON.parse(trimmedLine.slice(6));
            const content = jsonData.choices?.[0]?.delta?.content;

            if (content) {
              yield content;
            }
          } catch (e) {
            // Ignore parse errors for SSE
          }
        }
      }
    }
  } catch (error) {
    console.error('Chat API streaming error:', error);
    const fallbackMessage = `Je rencontre des difficultés techniques. Veuillez réessayer.`;
    const words = fallbackMessage.split(' ');

    for (let i = 0; i < words.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 50));
      yield words[i] + (i < words.length - 1 ? ' ' : '');
    }
  }
}
