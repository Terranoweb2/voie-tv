
const OPENAI_API_KEY = process.env.NEXT_PUBLIC_OPENAI_API_KEY || '';
const OPENAI_API_URL = process.env.NEXT_PUBLIC_OPENAI_API_URL || 'https://api.openai.com/v1';

export interface DalleImageOptions {
  prompt: string;
  size?: '1024x1024' | '1792x1024' | '1024x1792';
  quality?: 'standard' | 'hd';
  style?: 'vivid' | 'natural';
  n?: number;
}

export interface DalleImageResponse {
  created: number;
  data: Array<{
    url: string;
    revised_prompt?: string;
  }>;
}

export async function generateImageWithDalle(
  options: DalleImageOptions
): Promise<DalleImageResponse> {
  const {
    prompt,
    size = '1024x1024',
    quality = 'hd',
    style = 'vivid',
    n = 1
  } = options;

  try {
    const response = await fetch(`${OPENAI_API_URL}/images/generations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'dall-e-3',
        prompt,
        size,
        quality,
        style,
        n,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        `OpenAI API error: ${response.status} - ${errorData.error?.message || response.statusText}`
      );
    }

    const data: DalleImageResponse = await response.json();
    return data;
  } catch (error) {
    console.error('DALL-E 3 generation error:', error);
    throw error;
  }
}

export function detectImageGenerationIntent(message: string): boolean {
  const imageKeywords = [
    'génère une image',
    'crée une image',
    'dessine',
    'illustre',
    'montre-moi',
    'visualise',
    'image de',
    'photo de',
    'illustration de',
    'représentation de',
    'génère',
    'crée',
  ];

  const lowerMessage = message.toLowerCase();
  return imageKeywords.some(keyword => lowerMessage.includes(keyword));
}

export function extractImagePromptFromMessage(message: string): string {
  const patterns = [
    /(?:génère|crée|dessine|illustre|montre-moi|visualise)\s+(?:une\s+)?(?:image|photo|illustration)\s+(?:de|d'|représentant)\s+(.+)/i,
    /(?:image|photo|illustration)\s+(?:de|d'|représentant)\s+(.+)/i,
    /(?:génère|crée)\s+(.+)/i,
  ];

  for (const pattern of patterns) {
    const match = message.match(pattern);
    if (match && match[1]) {
      return match[1].trim();
    }
  }

  return message;
}

export function enhanceReligiousImagePrompt(basePrompt: string): string {
  const religiousContext = `
Create a respectful, artistic, and high-quality image representing: ${basePrompt}.
The image should be:
- Culturally sensitive and respectful of religious traditions
- Artistically beautiful with attention to historical and cultural details
- Appropriate for educational and spiritual purposes
- Rich in symbolism and meaning
- Professional quality suitable for religious education
`;

  return religiousContext.trim();
}
