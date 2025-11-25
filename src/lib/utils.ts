
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Nettoie le texte des balises Markdown de formatage (###, **, etc.)
 * tout en préservant le contenu et la structure
 */
export function cleanMarkdownFormatting(text: string): string {
  let cleaned = text;

  // Supprimer les titres Markdown (### Titre)
  cleaned = cleaned.replace(/^#{1,6}\s+(.+)$/gm, '$1');

  // Supprimer le gras (**texte** ou __texte__)
  cleaned = cleaned.replace(/\*\*(.+?)\*\*/g, '$1');
  cleaned = cleaned.replace(/__(.+?)__/g, '$1');

  // Supprimer l'italique (*texte* ou _texte_) mais pas les listes
  cleaned = cleaned.replace(/(?<!\*)\*(?!\*)(.+?)\*(?!\*)/g, '$1');
  cleaned = cleaned.replace(/(?<!_)_(?!_)(.+?)_(?!_)/g, '$1');

  // Nettoyer les lignes vides multiples
  cleaned = cleaned.replace(/\n{3,}/g, '\n\n');

  return cleaned.trim();
}
