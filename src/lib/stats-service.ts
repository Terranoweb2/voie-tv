
import { Conversation } from '@/types/chat';
import { ConversationStats } from '@/types/advanced-features';

export class StatsService {
  calculateStats(conversations: Conversation[]): ConversationStats {
    const totalConversations = conversations.length;
    const totalMessages = conversations.reduce((sum, conv) => sum + conv.messages.length, 0);
    const averageMessagesPerConversation = totalConversations > 0 
      ? Math.round(totalMessages / totalConversations) 
      : 0;

    const dayActivity: Record<string, number> = {};
    let totalCharacters = 0;

    conversations.forEach((conv) => {
      conv.messages.forEach((msg) => {
        const day = new Date(msg.timestamp).toLocaleDateString('fr-FR');
        dayActivity[day] = (dayActivity[day] || 0) + 1;
        totalCharacters += msg.content.length;
      });
    });

    const mostActiveDay = Object.entries(dayActivity)
      .sort(([, a], [, b]) => b - a)[0]?.[0] || 'N/A';

    return {
      totalConversations,
      totalMessages,
      averageMessagesPerConversation,
      mostActiveDay,
      totalCharacters,
    };
  }

  getActivityByDay(conversations: Conversation[]): Record<string, number> {
    const activity: Record<string, number> = {};

    conversations.forEach((conv) => {
      conv.messages.forEach((msg) => {
        const day = new Date(msg.timestamp).toLocaleDateString('fr-FR');
        activity[day] = (activity[day] || 0) + 1;
      });
    });

    return activity;
  }

  getMessagesByRole(conversations: Conversation[]): { user: number; assistant: number } {
    let user = 0;
    let assistant = 0;

    conversations.forEach((conv) => {
      conv.messages.forEach((msg) => {
        if (msg.role === 'user') user++;
        else assistant++;
      });
    });

    return { user, assistant };
  }

  getAverageResponseTime(conversations: Conversation[]): number {
    let totalTime = 0;
    let count = 0;

    conversations.forEach((conv) => {
      for (let i = 1; i < conv.messages.length; i++) {
        if (conv.messages[i].role === 'assistant' && conv.messages[i - 1].role === 'user') {
          totalTime += conv.messages[i].timestamp - conv.messages[i - 1].timestamp;
          count++;
        }
      }
    });

    return count > 0 ? Math.round(totalTime / count) : 0;
  }
}

export const statsService = new StatsService();
