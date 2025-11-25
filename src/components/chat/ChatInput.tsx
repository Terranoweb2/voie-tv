
'use client';

import { useState, useRef, KeyboardEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Send, Paperclip, Image as ImageIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { VoiceControl } from '@/components/advanced/VoiceControl';
import { useIsMobile } from '@/hooks/use-mobile';

interface ChatInputProps {
  onSend: (message: string, isVoiceInput?: boolean) => void;
  disabled?: boolean;
  placeholder?: string;
  onVoiceChange?: (voice: string) => void;
  isSpeakingEnabled?: boolean;
  onSpeakingToggle?: (enabled: boolean) => void;
}

export function ChatInput({ 
  onSend, 
  disabled, 
  placeholder = "Posez votre question...",
  onVoiceChange,
  isSpeakingEnabled,
  onSpeakingToggle
}: ChatInputProps) {
  const [input, setInput] = useState('');
  const [isVoiceMessage, setIsVoiceMessage] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const isMobile = useIsMobile();

  const handleSend = () => {
    if (input.trim() && !disabled) {
      onSend(input.trim(), isVoiceMessage);
      setInput('');
      setIsVoiceMessage(false);
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = Math.min(e.target.scrollHeight, isMobile ? 120 : 200) + 'px';
  };

  const handleVoiceTranscript = (transcript: string) => {
    setInput(prev => prev + (prev ? ' ' : '') + transcript);
    setIsVoiceMessage(true);
  };

  return (
    <div className="border-t bg-background p-2 md:p-4 shrink-0">
      <div className="max-w-4xl mx-auto space-y-2 md:space-y-3">
        <div className="flex items-center justify-between px-1">
          <VoiceControl 
            onTranscript={handleVoiceTranscript}
            onSpeakToggle={onSpeakingToggle}
          />
          <span className="text-[10px] md:text-xs text-muted-foreground">
            {input.length}/2000
          </span>
        </div>

        <div className="relative flex items-end gap-1 md:gap-2">
          <div className="flex-1 relative min-w-0">
            <Textarea
              ref={textareaRef}
              value={input}
              onChange={handleInput}
              onKeyDown={handleKeyDown}
              placeholder={placeholder}
              disabled={disabled}
              className={cn(
                "resize-none pr-16 md:pr-24",
                isMobile ? "min-h-[50px] max-h-[120px] py-3 text-sm" : "min-h-[60px] max-h-[200px] py-4"
              )}
              rows={1}
            />
            <div className="absolute right-1 md:right-2 bottom-1 md:bottom-2 flex gap-0.5 md:gap-1">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-7 w-7 md:h-8 md:w-8 p-0"
                disabled={disabled}
              >
                <Paperclip className="h-3 w-3 md:h-4 md:w-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-7 w-7 md:h-8 md:w-8 p-0"
                disabled={disabled}
              >
                <ImageIcon className="h-3 w-3 md:h-4 md:w-4" />
              </Button>
            </div>
          </div>
          
          <Button
            onClick={handleSend}
            disabled={!input.trim() || disabled}
            size={isMobile ? "default" : "lg"}
            className={cn(
              "rounded-xl shrink-0",
              "bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700",
              isMobile ? "h-[50px] w-[50px] p-0" : "h-[60px] px-6"
            )}
          >
            <Send className={isMobile ? "h-4 w-4" : "h-5 w-5"} />
          </Button>
        </div>
        
        <div className="text-[10px] md:text-xs text-muted-foreground text-center px-1">
          {isMobile ? "Entrée pour envoyer" : "Appuyez sur Entrée pour envoyer, Shift+Entrée pour une nouvelle ligne"}
        </div>
      </div>
    </div>
  );
}
