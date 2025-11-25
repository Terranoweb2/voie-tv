
'use client';

import { useState, useEffect } from 'react';
import { Message } from '@/types/chat';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Copy, ThumbsUp, ThumbsDown, RotateCw, ListChecks, Download } from 'lucide-react';
import { toast } from 'sonner';
import { cn, cleanMarkdownFormatting } from '@/lib/utils';
import { PlanView } from '@/components/plan/PlanView';
import { planStorage } from '@/lib/plan-storage';
import { useIsMobile } from '@/hooks/use-mobile';
import Image from 'next/image';

interface ChatMessageProps {
  message: Message;
  onRegenerate?: () => void;
  isStreaming?: boolean;
}

export function ChatMessage({ message, onRegenerate, isStreaming = false }: ChatMessageProps) {
  const isUser = message.role === 'user';
  const [showPlan, setShowPlan] = useState(false);
  const [showCursor, setShowCursor] = useState(isStreaming);
  const isMobile = useIsMobile();

  useEffect(() => {
    setShowCursor(isStreaming);
  }, [isStreaming]);

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    toast.success('Message copié dans le presse-papiers');
  };

  const hasPlanAttached = message.attachedPlan !== undefined;

  const extractImageUrl = (content: string): string | null => {
    const imageRegex = /!\[.*?\]\((https?:\/\/[^\)]+)\)/;
    const match = content.match(imageRegex);
    return match ? match[1] : null;
  };

  const imageUrl = !isUser ? extractImageUrl(message.content) : null;

  const handleDownloadImage = async () => {
    if (!imageUrl) return;
    
    try {
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `voie-tv-image-${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast.success('Image téléchargée avec succès');
    } catch (error) {
      toast.error('Erreur lors du téléchargement de l\'image');
    }
  };

  const formatContent = (content: string) => {
    const cleanedContent = isUser ? content : cleanMarkdownFormatting(content);
    
    const imageRegex = /!\[.*?\]\((https?:\/\/[^\)]+)\)/g;
    const parts = cleanedContent.split(imageRegex);
    const images = cleanedContent.match(imageRegex);
    
    return parts.map((part, index) => {
      if (images && index < images.length) {
        const imageMatch = images[index].match(/!\[.*?\]\((https?:\/\/[^\)]+)\)/);
        if (imageMatch) {
          const url = imageMatch[1];
          return (
            <div key={`img-${index}`} className="my-4 rounded-lg overflow-hidden border border-border">
              <Image
                src={url}
                alt="Image générée"
                width={1024}
                height={1024}
                className="w-full h-auto"
                unoptimized
              />
            </div>
          );
        }
      }
      
      const codeParts = part.split(/```(\w+)?\n([\s\S]*?)```/g);
      
      return codeParts.map((codePart, codeIndex) => {
        if (codeIndex % 3 === 2) {
          const language = codeParts[codeIndex - 1] || 'text';
          return (
            <pre key={`code-${index}-${codeIndex}`} className="bg-muted p-2 md:p-4 rounded-lg my-2 overflow-x-auto">
              <code className="text-xs md:text-sm font-mono break-all">{codePart}</code>
            </pre>
          );
        } else if (codeIndex % 3 === 0) {
          return codePart.split('\n').map((line, lineIndex) => {
            if (line.startsWith('• ') || line.startsWith('- ')) {
              return <li key={`line-${index}-${codeIndex}-${lineIndex}`} className="ml-3 md:ml-4 text-sm md:text-base">{line.substring(2)}</li>;
            }
            if (line.startsWith('**') && line.endsWith('**')) {
              return <p key={`line-${index}-${codeIndex}-${lineIndex}`} className="font-bold mb-2 text-sm md:text-base break-words">{line.replace(/\*\*/g, '')}</p>;
            }
            return line ? <p key={`line-${index}-${codeIndex}-${lineIndex}`} className="mb-2 text-sm md:text-base break-words">{line}</p> : <br key={`line-${index}-${codeIndex}-${lineIndex}`} />;
          });
        }
        return null;
      });
    });
  };

  const allPlans = planStorage.getAllPlans();
  const latestPlan = allPlans.length > 0 ? allPlans[0] : null;
  const shouldShowPlanButton = !isUser && latestPlan && message.content.includes('plan');

  return (
    <div className={cn(
      "flex gap-2 md:gap-4 p-3 md:p-6 group",
      isUser ? "bg-background" : "bg-muted/30"
    )}>
      <Avatar className="h-6 w-6 md:h-8 md:w-8 shrink-0">
        <AvatarFallback className={cn(
          "text-xs md:text-sm",
          isUser ? "bg-primary text-primary-foreground" : "bg-gradient-to-br from-purple-500 to-indigo-600 text-white"
        )}>
          {isUser ? 'U' : 'VT'}
        </AvatarFallback>
      </Avatar>

      <div className="flex-1 space-y-2 overflow-hidden min-w-0">
        <div className="font-semibold text-xs md:text-sm">
          {isUser ? 'Vous' : 'VOIE TV'}
        </div>
        
        <div className="prose prose-sm dark:prose-invert max-w-none relative">
          {formatContent(message.content)}
          {showCursor && !isUser && (
            <span className="inline-block w-0.5 h-4 md:h-5 bg-primary ml-0.5 animate-pulse cursor-blink" />
          )}
        </div>

        {shouldShowPlanButton && !showPlan && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowPlan(true)}
            className="gap-2 mt-4 text-xs md:text-sm h-8 md:h-9"
          >
            <ListChecks className="h-3 w-3 md:h-4 md:w-4" />
            Voir le plan détaillé
          </Button>
        )}

        {showPlan && latestPlan && (
          <div className="mt-4">
            <PlanView 
              plan={latestPlan} 
              onUpdate={(updatedPlan) => {
                planStorage.savePlan(updatedPlan);
              }}
            />
          </div>
        )}

        {!isUser && !isStreaming && (
          <div className="flex flex-wrap gap-1 md:gap-2 opacity-0 group-hover:opacity-100 transition-opacity pt-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleCopy}
              className="h-7 md:h-8 text-xs md:text-sm"
            >
              <Copy className="h-3 w-3 mr-1" />
              {!isMobile && "Copier"}
            </Button>
            {imageUrl && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleDownloadImage}
                className="h-7 md:h-8 text-xs md:text-sm"
              >
                <Download className="h-3 w-3 mr-1" />
                {!isMobile && "Télécharger"}
              </Button>
            )}
            {onRegenerate && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onRegenerate}
                className="h-7 md:h-8 text-xs md:text-sm"
              >
                <RotateCw className="h-3 w-3 mr-1" />
                {!isMobile && "Régénérer"}
              </Button>
            )}
            <Button variant="ghost" size="sm" className="h-7 md:h-8 p-1 md:p-2">
              <ThumbsUp className="h-3 w-3" />
            </Button>
            <Button variant="ghost" size="sm" className="h-7 md:h-8 p-1 md:p-2">
              <ThumbsDown className="h-3 w-3" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
