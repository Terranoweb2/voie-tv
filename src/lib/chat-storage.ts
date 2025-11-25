
import { Conversation, Message } from '@/types/chat';

const STORAGE_KEY = 'voie_tv_conversations';
const CURRENT_CONVERSATION_KEY = 'voie_tv_current_conversation';
const TAGS_KEY = 'voie_tv_tags';
const SETTINGS_KEY = 'voie_tv_settings';
const SYSTEM_PROMPT_KEY = 'voie_tv_system_prompt';

export const chatStorage = {
  getAllConversations(): Conversation[] {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  },

  getConversation(id: string): Conversation | null {
    const conversations = this.getAllConversations();
    return conversations.find(c => c.id === id) || null;
  },

  saveConversation(conversation: Conversation): void {
    const conversations = this.getAllConversations();
    const index = conversations.findIndex(c => c.id === conversation.id);
    
    if (index >= 0) {
      conversations[index] = conversation;
    } else {
      conversations.unshift(conversation);
    }
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations));
  },

  deleteConversation(id: string): void {
    const conversations = this.getAllConversations();
    const filtered = conversations.filter(c => c.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  },

  getCurrentConversationId(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(CURRENT_CONVERSATION_KEY);
  },

  setCurrentConversationId(id: string): void {
    localStorage.setItem(CURRENT_CONVERSATION_KEY, id);
  },

  createConversation(title: string = 'Nouvelle conversation'): Conversation {
    const conversation: Conversation = {
      id: `conv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      title,
      messages: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
      isFavorite: false,
      tags: [],
      isArchived: false,
    };
    
    this.saveConversation(conversation);
    this.setCurrentConversationId(conversation.id);
    
    return conversation;
  },

  addMessage(conversationId: string, message: Message): void {
    const conversation = this.getConversation(conversationId);
    if (!conversation) return;
    
    conversation.messages.push(message);
    conversation.updatedAt = Date.now();
    
    if (conversation.messages.length === 1 && message.role === 'user') {
      conversation.title = message.content.slice(0, 50) + (message.content.length > 50 ? '...' : '');
    }
    
    this.saveConversation(conversation);
  },

  updateConversationTitle(id: string, title: string): void {
    const conversation = this.getConversation(id);
    if (!conversation) return;
    
    conversation.title = title;
    conversation.updatedAt = Date.now();
    this.saveConversation(conversation);
  },

  toggleFavorite(id: string): void {
    const conversation = this.getConversation(id);
    if (!conversation) return;
    
    conversation.isFavorite = !conversation.isFavorite;
    conversation.updatedAt = Date.now();
    this.saveConversation(conversation);
  },

  addTag(conversationId: string, tag: string): void {
    const conversation = this.getConversation(conversationId);
    if (!conversation) return;
    
    if (!conversation.tags) conversation.tags = [];
    if (!conversation.tags.includes(tag)) {
      conversation.tags.push(tag);
      conversation.updatedAt = Date.now();
      this.saveConversation(conversation);
    }
  },

  removeTag(conversationId: string, tag: string): void {
    const conversation = this.getConversation(conversationId);
    if (!conversation) return;
    
    if (conversation.tags) {
      conversation.tags = conversation.tags.filter(t => t !== tag);
      conversation.updatedAt = Date.now();
      this.saveConversation(conversation);
    }
  },

  archiveConversation(id: string): void {
    const conversation = this.getConversation(id);
    if (!conversation) return;
    
    conversation.isArchived = true;
    conversation.updatedAt = Date.now();
    this.saveConversation(conversation);
  },

  unarchiveConversation(id: string): void {
    const conversation = this.getConversation(id);
    if (!conversation) return;
    
    conversation.isArchived = false;
    conversation.updatedAt = Date.now();
    this.saveConversation(conversation);
  },

  getAllTags(): string[] {
    const conversations = this.getAllConversations();
    const tagsSet = new Set<string>();
    
    conversations.forEach(conv => {
      conv.tags?.forEach(tag => tagsSet.add(tag));
    });
    
    return Array.from(tagsSet);
  },

  getSettings(): any {
    if (typeof window === 'undefined') return {};
    const data = localStorage.getItem(SETTINGS_KEY);
    return data ? JSON.parse(data) : {};
  },

  saveSettings(settings: any): void {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  },

  getCurrentSystemPromptId(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(SYSTEM_PROMPT_KEY);
  },

  setCurrentSystemPromptId(id: string): void {
    localStorage.setItem(SYSTEM_PROMPT_KEY, id);
  },
};
