
import { Conversation, Message } from '@/types/chat';
import { SearchResult } from '@/types/advanced-features';

export class SearchService {
  searchConversations(conversations: Conversation[], query: string): SearchResult[] {
    if (!query.trim()) return [];

    const results: SearchResult[] = [];
    const lowerQuery = query.toLowerCase();

    conversations.forEach((conversation) => {
      conversation.messages.forEach((message) => {
        const lowerContent = message.content.toLowerCase();
        
        if (lowerContent.includes(lowerQuery)) {
          const index = lowerContent.indexOf(lowerQuery);
          const matchScore = this.calculateMatchScore(message.content, query, index);
          
          results.push({
            conversationId: conversation.id,
            messageId: message.id,
            content: this.getContextSnippet(message.content, index, query.length),
            timestamp: message.timestamp,
            matchScore,
          });
        }
      });
    });

    return results.sort((a, b) => b.matchScore - a.matchScore);
  }

  private calculateMatchScore(content: string, query: string, index: number): number {
    let score = 100;
    
    if (index === 0) score += 50;
    
    const words = content.toLowerCase().split(/\s+/);
    const queryWords = query.toLowerCase().split(/\s+/);
    const matchingWords = queryWords.filter(qw => words.includes(qw)).length;
    score += (matchingWords / queryWords.length) * 50;
    
    score -= index * 0.1;
    
    return Math.max(0, score);
  }

  private getContextSnippet(content: string, index: number, queryLength: number, contextLength: number = 100): string {
    const start = Math.max(0, index - contextLength);
    const end = Math.min(content.length, index + queryLength + contextLength);
    
    let snippet = content.substring(start, end);
    
    if (start > 0) snippet = '...' + snippet;
    if (end < content.length) snippet = snippet + '...';
    
    return snippet;
  }

  highlightMatches(text: string, query: string): string {
    if (!query.trim()) return text;
    
    const regex = new RegExp(`(${query})`, 'gi');
    return text.replace(regex, '<mark>$1</mark>');
  }
}

export const searchService = new SearchService();
