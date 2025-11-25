
'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Search, Clock } from 'lucide-react';
import { Conversation } from '@/types/chat';
import { searchService } from '@/lib/search-service';
import { SearchResult } from '@/types/advanced-features';
import { cn } from '@/lib/utils';

interface SearchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  conversations: Conversation[];
  onSelectResult: (conversationId: string, messageId: string) => void;
}

export function SearchDialog({ open, onOpenChange, conversations, onSelectResult }: SearchDialogProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);

  useEffect(() => {
    if (query.trim()) {
      const searchResults = searchService.searchConversations(conversations, query);
      setResults(searchResults);
    } else {
      setResults([]);
    }
  }, [query, conversations]);

  const handleSelectResult = (result: SearchResult) => {
    onSelectResult(result.conversationId, result.messageId);
    onOpenChange(false);
    setQuery('');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Rechercher dans les conversations</DialogTitle>
        </DialogHeader>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher un message..."
            className="pl-10"
            autoFocus
          />
        </div>

        <ScrollArea className="h-[400px] mt-4">
          {results.length === 0 && query.trim() && (
            <div className="text-center text-muted-foreground py-8">
              Aucun résultat trouvé
            </div>
          )}

          {results.length === 0 && !query.trim() && (
            <div className="text-center text-muted-foreground py-8">
              Commencez à taper pour rechercher
            </div>
          )}

          <div className="space-y-2">
            {results.map((result, index) => {
              const conversation = conversations.find(c => c.id === result.conversationId);
              
              return (
                <div
                  key={`${result.conversationId}-${result.messageId}-${index}`}
                  onClick={() => handleSelectResult(result)}
                  className={cn(
                    "p-4 rounded-lg border cursor-pointer",
                    "hover:bg-accent transition-colors"
                  )}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-sm">{conversation?.title}</span>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {new Date(result.timestamp).toLocaleDateString('fr-FR')}
                    </div>
                  </div>
                  <p 
                    className="text-sm text-muted-foreground line-clamp-2"
                    dangerouslySetInnerHTML={{ 
                      __html: searchService.highlightMatches(result.content, query) 
                    }}
                  />
                </div>
              );
            })}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
