
'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { systemPrompts, getSystemPromptById } from '@/data/system-prompts';
import { chatStorage } from '@/lib/chat-storage';
import { Search, Shield, Scale, Sparkles, BookOpen, ChevronDown, Check } from 'lucide-react';
import { toast } from 'sonner';
import { useIsMobile } from '@/hooks/use-mobile';

const iconMap: Record<string, any> = {
  Search,
  Shield,
  Scale,
  Sparkles,
  BookOpen,
};

interface SystemPromptSelectorProps {
  onPromptChange?: (promptId: string) => void;
}

export function SystemPromptSelector({ onPromptChange }: SystemPromptSelectorProps) {
  const [currentPromptId, setCurrentPromptId] = useState<string>('general_interreligious');
  const [mounted, setMounted] = useState(false);
  const isMobile = useIsMobile();

  useEffect(() => {
    setMounted(true);
    const savedPromptId = chatStorage.getCurrentSystemPromptId();
    if (savedPromptId) {
      setCurrentPromptId(savedPromptId);
    }
  }, []);

  const handlePromptChange = (promptId: string) => {
    setCurrentPromptId(promptId);
    chatStorage.setCurrentSystemPromptId(promptId);
    onPromptChange?.(promptId);
    
    const prompt = getSystemPromptById(promptId);
    toast.success(`Mode changé : ${prompt?.name}`);
  };

  if (!mounted) {
    return null;
  }

  const currentPrompt = getSystemPromptById(currentPromptId);
  const CurrentIcon = currentPrompt ? iconMap[currentPrompt.icon] : Sparkles;

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'islam':
        return 'bg-green-500/10 text-green-700 dark:text-green-400';
      case 'christianity':
        return 'bg-blue-500/10 text-blue-700 dark:text-blue-400';
      case 'comparative':
        return 'bg-purple-500/10 text-purple-700 dark:text-purple-400';
      default:
        return 'bg-gray-500/10 text-gray-700 dark:text-gray-400';
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="gap-1 md:gap-2 h-8 md:h-9 text-xs md:text-sm px-2 md:px-3">
          <CurrentIcon className="h-3 w-3 md:h-4 md:w-4 shrink-0" />
          <span className="hidden sm:inline truncate max-w-[100px] md:max-w-none">{currentPrompt?.name}</span>
          <ChevronDown className="h-3 w-3 md:h-4 md:w-4 opacity-50 shrink-0" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[85vw] max-w-sm md:w-80">
        <DropdownMenuLabel className="text-xs md:text-sm">Mode d'Analyse</DropdownMenuLabel>
        <DropdownMenuSeparator />
        
        {systemPrompts.map((prompt) => {
          const Icon = iconMap[prompt.icon];
          const isActive = prompt.id === currentPromptId;
          
          return (
            <DropdownMenuItem
              key={prompt.id}
              onClick={() => handlePromptChange(prompt.id)}
              className="flex flex-col items-start gap-2 p-2 md:p-3 cursor-pointer"
            >
              <div className="flex items-center justify-between w-full">
                <div className="flex items-center gap-2 min-w-0">
                  <Icon className="h-3 w-3 md:h-4 md:w-4 shrink-0" />
                  <span className="font-medium text-xs md:text-sm truncate">{prompt.name}</span>
                </div>
                {isActive && <Check className="h-3 w-3 md:h-4 md:w-4 text-primary shrink-0" />}
              </div>
              <p className="text-[10px] md:text-xs text-muted-foreground line-clamp-2">{prompt.description}</p>
              <Badge variant="secondary" className={`${getCategoryColor(prompt.category)} text-[10px] md:text-xs`}>
                {prompt.category === 'islam' && 'Islam'}
                {prompt.category === 'christianity' && 'Christianisme'}
                {prompt.category === 'comparative' && 'Comparatif'}
                {prompt.category === 'general' && 'Général'}
              </Badge>
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
