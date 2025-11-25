
'use client';

import { useState, useEffect, useRef } from 'react';
import { Message, Conversation } from '@/types/chat';
import { chatStorage } from '@/lib/chat-storage';
import { streamAIResponse } from '@/lib/ai-service';
import { voiceService } from '@/lib/voice-service';
import { getSystemPromptById } from '@/data/system-prompts';
import { ChatMessage } from './ChatMessage';
import { ChatInput } from './ChatInput';
import { PromptSuggestions } from './PromptSuggestions';
import { ConversationSidebar } from './ConversationSidebar';
import { SystemPromptSelector } from './SystemPromptSelector';
import { SearchDialog } from '@/components/advanced/SearchDialog';
import { ExportDialog } from '@/components/advanced/ExportDialog';
import { StatsDialog } from '@/components/advanced/StatsDialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Loader2, Search, Download, BarChart3, FolderKanban, Cross, Moon, Menu, Mic } from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';
import { toast } from 'sonner';
import Link from 'next/link';
import Image from 'next/image';
import { useIsMobile } from '@/hooks/use-mobile';

export function ChatContainer() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [statsOpen, setStatsOpen] = useState(false);
  const [isSpeakingEnabled, setIsSpeakingEnabled] = useState(false);
  const [selectedVoice, setSelectedVoice] = useState('nova');
  const [currentSystemPromptId, setCurrentSystemPromptId] = useState<string>('general_interreligious');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [streamingMessageId, setStreamingMessageId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const isMobile = useIsMobile();

  const currentConversation = conversations.find(c => c.id === currentConversationId);

  useEffect(() => {
    const loadedConversations = chatStorage.getAllConversations();
    setConversations(loadedConversations);
    
    const currentId = chatStorage.getCurrentConversationId();
    if (currentId && loadedConversations.find(c => c.id === currentId)) {
      setCurrentConversationId(currentId);
    }

    const savedPromptId = chatStorage.getCurrentSystemPromptId();
    if (savedPromptId) {
      setCurrentSystemPromptId(savedPromptId);
    }
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [currentConversation?.messages, isGenerating]);

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        switch (e.key) {
          case 'k':
            e.preventDefault();
            setSearchOpen(true);
            break;
          case 'n':
            e.preventDefault();
            handleNewConversation();
            break;
          case 'e':
            e.preventDefault();
            if (currentConversation) {
              setExportOpen(true);
            }
            break;
        }
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [currentConversation]);

  const handleNewConversation = () => {
    const newConv = chatStorage.createConversation();
    setConversations([newConv, ...conversations]);
    setCurrentConversationId(newConv.id);
    setSidebarOpen(false);
  };

  const handleSelectConversation = (id: string) => {
    setCurrentConversationId(id);
    chatStorage.setCurrentConversationId(id);
    setSidebarOpen(false);
  };

  const handleDeleteConversation = (id: string) => {
    chatStorage.deleteConversation(id);
    setConversations(conversations.filter(c => c.id !== id));
    if (currentConversationId === id) {
      setCurrentConversationId(null);
    }
  };

  const handleRenameConversation = (id: string, title: string) => {
    chatStorage.updateConversationTitle(id, title);
    setConversations(conversations.map(c => 
      c.id === id ? { ...c, title } : c
    ));
  };

  const handleSystemPromptChange = (promptId: string) => {
    setCurrentSystemPromptId(promptId);
  };

  const handleSendMessage = async (content: string, isVoiceInput: boolean = false) => {
    let convId = currentConversationId;
    
    if (!convId) {
      const newConv = chatStorage.createConversation();
      setConversations([newConv, ...conversations]);
      convId = newConv.id;
      setCurrentConversationId(convId);
    }

    const userMessage: Message = {
      id: `msg_${Date.now()}_user`,
      role: 'user',
      content,
      timestamp: Date.now(),
      isVoiceInput,
    };

    chatStorage.addMessage(convId, userMessage);
    
    setConversations(prev => prev.map(c => 
      c.id === convId 
        ? { ...c, messages: [...c.messages, userMessage], updatedAt: Date.now() }
        : c
    ));

    setIsGenerating(true);

    const assistantMessageId = `msg_${Date.now()}_assistant`;
    const assistantMessage: Message = {
      id: assistantMessageId,
      role: 'assistant',
      content: '',
      timestamp: Date.now(),
    };

    setStreamingMessageId(assistantMessageId);

    const conv = chatStorage.getConversation(convId);
    if (!conv) return;

    let fullContent = '';
    
    const systemPrompt = getSystemPromptById(currentSystemPromptId);
    
    const shouldAutoSpeak = isVoiceInput;
    
    if (shouldAutoSpeak && !isSpeakingEnabled) {
      setIsSpeakingEnabled(true);
      toast.success('🔊 Lecture vocale activée automatiquement');
    }
    
    try {
      for await (const chunk of streamAIResponse(
        [...conv.messages, userMessage],
        systemPrompt?.prompt
      )) {
        fullContent += chunk;
        
        setConversations(prev => prev.map(c => {
          if (c.id === convId) {
            const existingMsgIndex = c.messages.findIndex(m => m.id === assistantMessage.id);
            const updatedMessage = { ...assistantMessage, content: fullContent };
            
            if (existingMsgIndex >= 0) {
              const newMessages = [...c.messages];
              newMessages[existingMsgIndex] = updatedMessage;
              return { ...c, messages: newMessages };
            } else {
              return { ...c, messages: [...c.messages, updatedMessage] };
            }
          }
          return c;
        }));

        if (scrollRef.current) {
          scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
      }

      assistantMessage.content = fullContent;
      chatStorage.addMessage(convId, assistantMessage);

      if ((isSpeakingEnabled || shouldAutoSpeak) && voiceService.isSpeechSynthesisSupported()) {
        try {
          toast.info('🔊 Lecture de la réponse en cours...');
          await voiceService.speak(fullContent, { voice: selectedVoice });
        } catch (error) {
          console.error('OpenAI TTS error:', error);
          toast.error('Erreur lors de la lecture vocale');
        }
      }
      
    } catch (error) {
      console.error('Error generating response:', error);
      toast.error('Erreur lors de la génération de la réponse');
    } finally {
      setIsGenerating(false);
      setStreamingMessageId(null);
    }
  };

  const handleRegenerateLastMessage = async () => {
    if (!currentConversation || currentConversation.messages.length < 2) return;

    const messages = [...currentConversation.messages];
    messages.pop();
    
    setConversations(prev => prev.map(c => 
      c.id === currentConversationId 
        ? { ...c, messages }
        : c
    ));

    const lastUserMessage = messages[messages.length - 1];
    if (lastUserMessage?.role === 'user') {
      await handleSendMessage(lastUserMessage.content, lastUserMessage.isVoiceInput);
    }
  };

  const handleSearchSelect = (conversationId: string, messageId: string) => {
    setCurrentConversationId(conversationId);
    chatStorage.setCurrentConversationId(conversationId);
    
    setTimeout(() => {
      const messageElement = document.getElementById(messageId);
      if (messageElement) {
        messageElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        messageElement.classList.add('highlight-message');
        setTimeout(() => messageElement.classList.remove('highlight-message'), 2000);
      }
    }, 100);
  };

  const handleVoiceChange = (voice: string) => {
    setSelectedVoice(voice);
  };

  return (
    <div className="flex h-screen overflow-hidden">
      <ConversationSidebar
        conversations={conversations}
        currentConversationId={currentConversationId}
        onSelectConversation={handleSelectConversation}
        onNewConversation={handleNewConversation}
        onDeleteConversation={handleDeleteConversation}
        onRenameConversation={handleRenameConversation}
        isOpen={sidebarOpen}
        onOpenChange={setSidebarOpen}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="border-b px-3 py-2 md:p-4 flex items-center justify-between bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 shrink-0">
          <div className="flex items-center gap-2 md:gap-3 min-w-0">
            {isMobile && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSidebarOpen(true)}
                className="shrink-0 h-8 w-8 p-0"
              >
                <Menu className="h-5 w-5" />
              </Button>
            )}
            <Image
              src="https://res.cloudinary.com/dxy0fiahv/image/upload/v1764055775/logo_voitv_ocxr4i.png"
              alt="VOIE TV Logo"
              width={40}
              height={40}
              className="shrink-0 h-8 w-8 md:h-10 md:w-10 rounded-lg object-contain"
              priority
            />
            <div className="min-w-0">
              <h1 className="font-bold text-sm md:text-lg truncate">VOIE TV</h1>
              <p className="text-[10px] md:text-xs text-muted-foreground flex items-center gap-1 md:gap-2">
                <Cross className="h-2 w-2 md:h-3 md:w-3 shrink-0" />
                <Moon className="h-2 w-2 md:h-3 md:w-3 shrink-0" />
                <span className="hidden sm:inline truncate">Assistant IA Inter-Religieux</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 md:gap-2 shrink-0">
            <Link href="/voice">
              <Button
                variant="ghost"
                size="sm"
                className="gap-2 bg-gradient-to-r from-purple-500/10 to-indigo-500/10 hover:from-purple-500/20 hover:to-indigo-500/20"
              >
                <Mic className="h-4 w-4" />
                <span className="hidden lg:inline">Mode Vocal</span>
              </Button>
            </Link>

            <SystemPromptSelector onPromptChange={handleSystemPromptChange} />

            {!isMobile && (
              <>
                <Link href="/plans">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="gap-2"
                  >
                    <FolderKanban className="h-4 w-4" />
                    <span className="hidden lg:inline">Mes Plans</span>
                  </Button>
                </Link>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSearchOpen(true)}
                  className="gap-2"
                >
                  <Search className="h-4 w-4" />
                  <span className="hidden lg:inline">Rechercher</span>
                  <kbd className="hidden lg:inline pointer-events-none h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium opacity-100">
                    <span className="text-xs">⌘</span>K
                  </kbd>
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setStatsOpen(true)}
                  className="gap-2"
                >
                  <BarChart3 className="h-4 w-4" />
                  <span className="hidden lg:inline">Stats</span>
                </Button>

                {currentConversation && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setExportOpen(true)}
                    className="gap-2"
                  >
                    <Download className="h-4 w-4" />
                    <span className="hidden lg:inline">Exporter</span>
                  </Button>
                )}
              </>
            )}

            <ThemeToggle />
          </div>
        </header>

        <div className="flex-1 overflow-y-auto" ref={scrollRef}>
          <div className="max-w-4xl mx-auto px-3 py-4 md:p-6">
            {!currentConversation || currentConversation.messages.length === 0 ? (
              <div className="py-6 md:py-12">
                <PromptSuggestions onSelectPrompt={handleSendMessage} />
              </div>
            ) : (
              <div className="space-y-0">
                {currentConversation.messages.map((message, index) => (
                  <ChatMessage
                    key={message.id}
                    message={message}
                    isStreaming={message.id === streamingMessageId}
                    onRegenerate={
                      index === currentConversation.messages.length - 1 && 
                      message.role === 'assistant' && 
                      !isGenerating
                        ? handleRegenerateLastMessage
                        : undefined
                    }
                  />
                ))}
                {isGenerating && (
                  <div className="flex items-center gap-2 p-4 md:p-6 text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span className="text-sm">VOIE TV réfléchit...</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <ChatInput
          onSend={handleSendMessage}
          disabled={isGenerating}
          placeholder={
            currentConversation && currentConversation.messages.length > 0
              ? "Continuez la conversation..."
              : "Posez votre question religieuse à VOIE TV..."
          }
          onVoiceChange={handleVoiceChange}
          isSpeakingEnabled={isSpeakingEnabled}
          onSpeakingToggle={setIsSpeakingEnabled}
        />
      </div>

      <SearchDialog
        open={searchOpen}
        onOpenChange={setSearchOpen}
        conversations={conversations}
        onSelectResult={handleSearchSelect}
      />

      <ExportDialog
        open={exportOpen}
        onOpenChange={setExportOpen}
        conversation={currentConversation || null}
      />

      <StatsDialog
        open={statsOpen}
        onOpenChange={setStatsOpen}
        conversations={conversations}
      />
    </div>
  );
}
