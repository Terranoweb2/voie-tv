
import { PromptSuggestion } from '@/types/chat';

// Re-export the type for convenience
export type { PromptSuggestion };

export const promptSuggestions: PromptSuggestion[] = [
  {
    id: 'trinity',
    title: 'La Trinité',
    description: 'Comprendre le concept de la Trinité dans le christianisme',
    icon: 'Cross',
    prompt: 'Explique-moi le concept de la Trinité dans le christianisme et comment il est compris par les différentes dénominations.',
    category: 'christianity'
  },
  {
    id: 'five-pillars',
    title: 'Les Cinq Piliers',
    description: 'Découvrir les fondements de l\'Islam',
    icon: 'Moon',
    prompt: 'Quels sont les Cinq Piliers de l\'Islam et quelle est leur signification spirituelle ?',
    category: 'islam'
  },
  {
    id: 'comparative',
    title: 'Étude Comparative',
    description: 'Comparer les croyances religieuses',
    icon: 'Scale',
    prompt: 'Compare les concepts de salut dans le christianisme et l\'islam, en mettant en évidence les similitudes et les différences.',
    category: 'comparative'
  },
  {
    id: 'prayer',
    title: 'La Prière',
    description: 'Les pratiques de prière dans différentes religions',
    icon: 'HandHeart',
    prompt: 'Comment la prière est-elle pratiquée dans le christianisme, l\'islam et le judaïsme ? Quelles sont les similitudes ?',
    category: 'comparative'
  },
  {
    id: 'bible-study',
    title: 'Étude Biblique',
    description: 'Créer un plan d\'étude de la Bible',
    icon: 'BookOpen',
    prompt: 'Crée-moi un plan d\'étude biblique de 30 jours sur le thème de la foi et de la persévérance.',
    category: 'planning'
  },
  {
    id: 'interfaith',
    title: 'Dialogue Inter-religieux',
    description: 'Promouvoir la compréhension mutuelle',
    icon: 'Users',
    prompt: 'Quels sont les principes clés pour un dialogue inter-religieux respectueux et constructif ?',
    category: 'comparative'
  },
  {
    id: 'religious-art',
    title: 'Art Religieux',
    description: 'Symbolisme dans l\'art sacré',
    icon: 'Sparkles',
    prompt: 'Explique-moi le symbolisme dans l\'art religieux chrétien et islamique.',
    category: 'general'
  },
  {
    id: 'fasting',
    title: 'Le Jeûne',
    description: 'Pratiques de jeûne dans les religions',
    icon: 'Sunrise',
    prompt: 'Compare les pratiques de jeûne dans le christianisme (Carême) et l\'islam (Ramadan).',
    category: 'comparative'
  },
  {
    id: 'jesus-teachings',
    title: 'Enseignements de Jésus',
    description: 'Les paraboles et sermons',
    icon: 'Book',
    prompt: 'Explique-moi les principales paraboles de Jésus et leurs enseignements moraux.',
    category: 'christianity'
  },
  {
    id: 'quran-study',
    title: 'Étude du Coran',
    description: 'Comprendre les sourates',
    icon: 'BookOpen',
    prompt: 'Crée-moi un plan d\'étude du Coran pour débutants sur 4 semaines.',
    category: 'planning'
  },
  {
    id: 'prophets',
    title: 'Les Prophètes',
    description: 'Figures prophétiques communes',
    icon: 'Users',
    prompt: 'Quels prophètes sont communs au christianisme et à l\'islam ? Compare leurs rôles.',
    category: 'comparative'
  },
  {
    id: 'church-history',
    title: 'Histoire de l\'Église',
    description: 'Les grandes périodes',
    icon: 'Church',
    prompt: 'Résume les grandes périodes de l\'histoire de l\'Église chrétienne.',
    category: 'christianity'
  },
  {
    id: 'islamic-history',
    title: 'Histoire de l\'Islam',
    description: 'Des origines à aujourd\'hui',
    icon: 'Moon',
    prompt: 'Présente les grandes périodes de l\'histoire de l\'Islam depuis le Prophète Muhammad.',
    category: 'islam'
  },
  {
    id: 'spiritual-growth',
    title: 'Croissance Spirituelle',
    description: 'Plan de développement personnel',
    icon: 'Heart',
    prompt: 'Crée un plan de croissance spirituelle sur 3 mois incluant prière, méditation et étude.',
    category: 'planning'
  },
  {
    id: 'baptism',
    title: 'Le Baptême',
    description: 'Signification et pratique',
    icon: 'Droplet',
    prompt: 'Explique la signification du baptême dans les différentes traditions chrétiennes.',
    category: 'christianity'
  },
  {
    id: 'ramadan',
    title: 'Le Ramadan',
    description: 'Mois sacré de l\'Islam',
    icon: 'Moon',
    prompt: 'Explique les pratiques et la signification spirituelle du Ramadan.',
    category: 'islam'
  },
  {
    id: 'ethics',
    title: 'Éthique Religieuse',
    description: 'Principes moraux comparés',
    icon: 'Shield',
    prompt: 'Compare les principes éthiques fondamentaux du christianisme et de l\'islam.',
    category: 'comparative'
  },
  {
    id: 'afterlife',
    title: 'La Vie Après la Mort',
    description: 'Croyances eschatologiques',
    icon: 'Infinity',
    prompt: 'Compare les croyances sur la vie après la mort dans le christianisme et l\'islam.',
    category: 'comparative'
  },
  {
    id: 'weekly-devotion',
    title: 'Dévotion Hebdomadaire',
    description: 'Plan de méditation',
    icon: 'Calendar',
    prompt: 'Crée un plan de dévotion hebdomadaire avec lectures bibliques et temps de prière.',
    category: 'planning'
  },
  {
    id: 'general-question',
    title: 'Question Générale',
    description: 'Posez votre question',
    icon: 'Lightbulb',
    prompt: 'J\'aimerais en savoir plus sur les religions du monde et leurs enseignements.',
    category: 'general'
  }
];

// Get suggestions by specific category
export function getSuggestionsByCategory(category: string): PromptSuggestion[] {
  return promptSuggestions.filter(p => p.category === category);
}

// Get all religious suggestions (christianity, islam, comparative)
export function getReligiousSuggestions(): PromptSuggestion[] {
  const religiousCategories = ['christianity', 'islam', 'comparative'];
  return promptSuggestions.filter(p => religiousCategories.includes(p.category || ''));
}

// Get random suggestions from all categories
export function getRandomSuggestions(count: number = 8): PromptSuggestion[] {
  const shuffled = [...promptSuggestions].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

// Legacy function for backward compatibility
export function getPromptsByCategory(category: string): PromptSuggestion[] {
  return getSuggestionsByCategory(category);
}

export function getAllCategories(): string[] {
  return Array.from(new Set(promptSuggestions.map(p => p.category || 'general')));
}
