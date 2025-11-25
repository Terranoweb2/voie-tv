
'use client';

import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  RefreshCw,
  Mail,
  FileText,
  Lightbulb,
  Code,
  Sparkles,
  Languages,
  ListChecks,
  BarChart,
  FolderKanban,
  Calendar,
  GraduationCap,
  Briefcase,
  Cross,
  Moon,
  Columns3,
  Droplet,
  HandHeart,
  Heart,
  Shield,
  BookOpen,
  Book,
  Users,
  Link,
  Scale,
  Sunrise,
  Church,
  Infinity
} from 'lucide-react';
import { getRandomSuggestions, getReligiousSuggestions, getSuggestionsByCategory } from '@/data/prompt-suggestions';
import type { PromptSuggestion as ReligiousPromptSuggestion } from '@/data/prompt-suggestions';
import { useIsMobile } from '@/hooks/use-mobile';

interface PromptSuggestionsProps {
  onSelectPrompt: (prompt: string) => void;
}

type PromptCategory = 'all' | 'religion' | 'planning' | 'learning' | 'christianity' | 'islam' | 'comparative' | 'general';

const iconMap: Record<string, any> = {
  Mail,
  FileText,
  Lightbulb,
  Code,
  Sparkles,
  Languages,
  ListChecks,
  BarChart,
  FolderKanban,
  Calendar,
  GraduationCap,
  Briefcase,
  Cross,
  Moon,
  Columns3,
  Droplet,
  HandHeart,
  Heart,
  Shield,
  BookOpen,
  Book,
  Users,
  Link,
  Scale,
  Sunrise,
  Church,
  Infinity,
};

export function PromptSuggestions({ onSelectPrompt }: PromptSuggestionsProps) {
  const [suggestions, setSuggestions] = useState<ReligiousPromptSuggestion[]>([]);
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState<PromptCategory>('all');
  const isMobile = useIsMobile();

  useEffect(() => {
    setMounted(true);
    setSuggestions(getRandomSuggestions(isMobile ? 4 : 8));
  }, [isMobile]);

  const handleRefresh = () => {
    const count = isMobile ? 4 : 8;
    if (activeTab === 'all') {
      setSuggestions(getRandomSuggestions(count));
    } else if (activeTab === 'religion') {
      setSuggestions(getReligiousSuggestions().slice(0, count));
    } else if (
      activeTab === 'christianity' ||
      activeTab === 'islam' ||
      activeTab === 'comparative' ||
      activeTab === 'planning' ||
      activeTab === 'general'
    ) {
      const categorySuggestions = getSuggestionsByCategory(activeTab);
      setSuggestions(categorySuggestions.slice(0, count));
    } else {
      setSuggestions(getRandomSuggestions(count));
    }
  };

  const handleTabChange = (value: string) => {
    const tabValue = value as PromptCategory;
    setActiveTab(tabValue);
    const count = isMobile ? 4 : 8;

    if (tabValue === 'all') {
      setSuggestions(getRandomSuggestions(count));
    } else if (tabValue === 'religion') {
      setSuggestions(getReligiousSuggestions().slice(0, count));
    } else if (
      tabValue === 'christianity' ||
      tabValue === 'islam' ||
      tabValue === 'comparative' ||
      tabValue === 'planning' ||
      tabValue === 'general'
    ) {
      const categorySuggestions = getSuggestionsByCategory(tabValue);
      setSuggestions(categorySuggestions.slice(0, count));
    } else {
      setSuggestions(getRandomSuggestions(count));
    }
  };

  if (!mounted) {
    return (
      <div className="space-y-4 md:space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-2xl md:text-4xl font-bold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">
            Bonjour, bienvenue sur VOIE TV
          </h1>
          <p className="text-sm md:text-lg text-muted-foreground">
            Votre assistant IA inter-religieux
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4 max-w-4xl mx-auto">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-20 md:h-24 rounded-lg bg-muted/50 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 md:space-y-6">
      <div className="text-center space-y-2 md:space-y-3">
        <h1 className="text-2xl md:text-4xl font-bold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent px-2">
          Bonjour, bienvenue sur VOIE TV
        </h1>
        <p className="text-sm md:text-lg text-muted-foreground px-2">
          Votre assistant IA spécialisé en études inter-religieuses
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2 md:gap-4 text-xs md:text-sm text-muted-foreground px-2">
          <div className="flex items-center gap-1 md:gap-2">
            <Cross className="h-3 w-3 md:h-4 md:w-4" />
            <span>Christianisme</span>
          </div>
          <div className="flex items-center gap-1 md:gap-2">
            <Moon className="h-3 w-3 md:h-4 md:w-4" />
            <span>Islam</span>
          </div>
          <div className="flex items-center gap-1 md:gap-2">
            <Link className="h-3 w-3 md:h-4 md:w-4" />
            <span className="hidden sm:inline">Dialogue Inter-religieux</span>
            <span className="sm:hidden">Dialogue</span>
          </div>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full max-w-4xl mx-auto">
        <TabsList className="grid w-full grid-cols-4 h-auto">
          <TabsTrigger value="all" className="text-xs md:text-sm py-2">Tout</TabsTrigger>
          <TabsTrigger value="religion" className="text-xs md:text-sm py-2">Religion</TabsTrigger>
          <TabsTrigger value="planning" className="text-xs md:text-sm py-2">Plans</TabsTrigger>
          <TabsTrigger value="learning" className="text-xs md:text-sm py-2">Étude</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-4 md:mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
            {suggestions.map((suggestion) => {
              const Icon = iconMap[suggestion.icon];
              return (
                <Card
                  key={suggestion.id}
                  className="p-3 md:p-4 cursor-pointer hover:bg-accent transition-colors group"
                  onClick={() => onSelectPrompt(suggestion.prompt)}
                >
                  <div className="flex items-start gap-2 md:gap-3">
                    <div className="p-1.5 md:p-2 rounded-lg bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors shrink-0">
                      <Icon className="h-4 w-4 md:h-5 md:w-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold mb-1 text-sm md:text-base truncate">{suggestion.title}</h3>
                      <p className="text-xs md:text-sm text-muted-foreground line-clamp-2">{suggestion.description}</p>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </TabsContent>
      </Tabs>

      <div className="flex justify-center">
        <Button
          variant="outline"
          onClick={handleRefresh}
          className="gap-2 text-xs md:text-sm"
          size={isMobile ? "sm" : "default"}
        >
          <RefreshCw className="h-3 w-3 md:h-4 md:w-4" />
          Rafraîchir les suggestions
        </Button>
      </div>

      <div className="max-w-2xl mx-auto p-4 md:p-6 bg-muted/30 rounded-lg">
        <h3 className="font-semibold mb-2 md:mb-3 text-center text-sm md:text-base">💡 Exemples de questions</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-1 md:gap-2 text-xs md:text-sm">
          <div className="space-y-1">
            <p className="text-muted-foreground">• Explique-moi la Trinité</p>
            <p className="text-muted-foreground">• Qu'est-ce que le Tawhid ?</p>
            <p className="text-muted-foreground">• Les cinq piliers de l'Islam</p>
          </div>
          <div className="space-y-1">
            <p className="text-muted-foreground">• Compare la prière chrétienne et islamique</p>
            <p className="text-muted-foreground">• Points communs entre les religions</p>
            <p className="text-muted-foreground">• Crée un plan d'étude biblique</p>
          </div>
        </div>
      </div>
    </div>
  );
}
