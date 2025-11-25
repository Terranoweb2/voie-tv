
export interface VoiceSettings {
  enabled: boolean;
  language: string;
  rate: number;
  pitch: number;
  volume: number;
}

export interface ConversationTag {
  id: string;
  name: string;
  color: string;
}

export interface ConversationStats {
  totalConversations: number;
  totalMessages: number;
  averageMessagesPerConversation: number;
  mostActiveDay: string;
  totalCharacters: number;
}

export interface ExportFormat {
  type: 'pdf' | 'markdown' | 'json' | 'txt';
  includeTimestamps: boolean;
  includeMetadata: boolean;
}

export interface KeyboardShortcut {
  key: string;
  ctrl?: boolean;
  shift?: boolean;
  alt?: boolean;
  action: string;
  description: string;
}

export interface Theme {
  id: string;
  name: string;
  primary: string;
  secondary: string;
  accent: string;
}

export interface SearchResult {
  conversationId: string;
  messageId: string;
  content: string;
  timestamp: number;
  matchScore: number;
}
