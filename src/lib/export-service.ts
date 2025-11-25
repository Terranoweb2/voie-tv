
import { Conversation } from '@/types/chat';

export class ExportService {
  exportToMarkdown(conversation: Conversation): string {
    let markdown = `# ${conversation.title}\n\n`;
    markdown += `**Créé le:** ${new Date(conversation.createdAt).toLocaleString('fr-FR')}\n`;
    markdown += `**Mis à jour le:** ${new Date(conversation.updatedAt).toLocaleString('fr-FR')}\n`;
    markdown += `**Messages:** ${conversation.messages.length}\n\n`;
    markdown += `---\n\n`;

    conversation.messages.forEach((message, index) => {
      const role = message.role === 'user' ? '👤 Utilisateur' : '🤖 VOIE TV';
      const timestamp = new Date(message.timestamp).toLocaleString('fr-FR');
      
      markdown += `## ${role}\n`;
      markdown += `*${timestamp}*\n\n`;
      markdown += `${message.content}\n\n`;
      markdown += `---\n\n`;
    });

    return markdown;
  }

  exportToJSON(conversation: Conversation): string {
    return JSON.stringify(conversation, null, 2);
  }

  exportToText(conversation: Conversation): string {
    let text = `${conversation.title}\n`;
    text += `${'='.repeat(conversation.title.length)}\n\n`;
    text += `Créé le: ${new Date(conversation.createdAt).toLocaleString('fr-FR')}\n`;
    text += `Mis à jour le: ${new Date(conversation.updatedAt).toLocaleString('fr-FR')}\n`;
    text += `Messages: ${conversation.messages.length}\n\n`;

    conversation.messages.forEach((message) => {
      const role = message.role === 'user' ? 'UTILISATEUR' : 'VOIE TV';
      const timestamp = new Date(message.timestamp).toLocaleString('fr-FR');
      
      text += `[${timestamp}] ${role}:\n`;
      text += `${message.content}\n\n`;
      text += `${'-'.repeat(80)}\n\n`;
    });

    return text;
  }

  downloadFile(content: string, filename: string, mimeType: string): void {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  exportConversation(conversation: Conversation, format: 'markdown' | 'json' | 'txt'): void {
    const timestamp = new Date().toISOString().split('T')[0];
    const safeTitle = conversation.title.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    
    let content: string;
    let filename: string;
    let mimeType: string;

    switch (format) {
      case 'markdown':
        content = this.exportToMarkdown(conversation);
        filename = `${safeTitle}_${timestamp}.md`;
        mimeType = 'text/markdown';
        break;
      case 'json':
        content = this.exportToJSON(conversation);
        filename = `${safeTitle}_${timestamp}.json`;
        mimeType = 'application/json';
        break;
      case 'txt':
        content = this.exportToText(conversation);
        filename = `${safeTitle}_${timestamp}.txt`;
        mimeType = 'text/plain';
        break;
    }

    this.downloadFile(content, filename, mimeType);
  }
}

export const exportService = new ExportService();
