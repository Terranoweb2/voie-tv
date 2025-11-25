
'use client';

import { useState, useEffect } from 'react';
import { ProjectPlan } from '@/types/chat';
import { planStorage } from '@/lib/plan-storage';
import { PlanView } from '@/components/plan/PlanView';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Plus, 
  Search, 
  Filter, 
  Calendar, 
  CheckCircle2, 
  Clock,
  Trash2,
  ArrowLeft,
  FolderKanban,
  ListChecks
} from 'lucide-react';
import { toast } from 'sonner';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export default function PlansPage() {
  const [plans, setPlans] = useState<ProjectPlan[]>([]);
  const [selectedPlan, setSelectedPlan] = useState<ProjectPlan | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('all');

  useEffect(() => {
    loadPlans();
  }, []);

  const loadPlans = () => {
    const allPlans = planStorage.getAllPlans();
    setPlans(allPlans);
  };

  const handleDeletePlan = (planId: string) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce plan ?')) {
      planStorage.deletePlan(planId);
      loadPlans();
      if (selectedPlan?.id === planId) {
        setSelectedPlan(null);
      }
      toast.success('Plan supprimé avec succès');
    }
  };

  const handleUpdatePlan = (updatedPlan: ProjectPlan) => {
    planStorage.savePlan(updatedPlan);
    loadPlans();
    setSelectedPlan(updatedPlan);
  };

  const calculatePlanProgress = (plan: ProjectPlan) => {
    const allTasks = plan.phases.flatMap(p => p.tasks);
    if (allTasks.length === 0) return 0;
    const completedTasks = allTasks.filter(t => t.status === 'completed').length;
    return Math.round((completedTasks / allTasks.length) * 100);
  };

  const filteredPlans = plans.filter(plan => {
    const matchesSearch = plan.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         plan.description?.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (filterType === 'all') return matchesSearch;
    return matchesSearch && plan.tags?.includes(filterType);
  });

  const getPlanStats = (plan: ProjectPlan) => {
    const totalTasks = plan.phases.reduce((sum, p) => sum + p.tasks.length, 0);
    const completedTasks = plan.phases.reduce((sum, p) => 
      sum + p.tasks.filter(t => t.status === 'completed').length, 0
    );
    const inProgressTasks = plan.phases.reduce((sum, p) => 
      sum + p.tasks.filter(t => t.status === 'in-progress').length, 0
    );

    return { totalTasks, completedTasks, inProgressTasks };
  };

  if (selectedPlan) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b p-4 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-10">
          <div className="container mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedPlan(null)}
                className="gap-2"
              >
                <ArrowLeft className="h-4 w-4" />
                Retour aux plans
              </Button>
            </div>
            <Link href="/">
              <Button variant="outline" size="sm">
                Retour au chat
              </Button>
            </Link>
          </div>
        </header>

        <main className="container mx-auto p-6">
          <PlanView 
            plan={selectedPlan} 
            onUpdate={handleUpdatePlan}
            onDelete={() => {
              handleDeletePlan(selectedPlan.id);
              setSelectedPlan(null);
            }}
          />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b p-4 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-10">
        <div className="container mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-purple-600 to-indigo-600 flex items-center justify-center text-white">
              <FolderKanban className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-bold text-lg">Mes Plans de Projet</h1>
              <p className="text-xs text-muted-foreground">
                {plans.length} plan{plans.length > 1 ? 's' : ''} créé{plans.length > 1 ? 's' : ''}
              </p>
            </div>
          </div>
          <Link href="/">
            <Button variant="outline" size="sm">
              Retour au chat
            </Button>
          </Link>
        </div>
      </header>

      <main className="container mx-auto p-6">
        <div className="mb-6 space-y-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher un plan..."
                className="pl-10"
              />
            </div>
            <Tabs value={filterType} onValueChange={setFilterType} className="w-full md:w-auto">
              <TabsList>
                <TabsTrigger value="all">Tous</TabsTrigger>
                <TabsTrigger value="project">Projets</TabsTrigger>
                <TabsTrigger value="event">Événements</TabsTrigger>
                <TabsTrigger value="learning">Apprentissage</TabsTrigger>
                <TabsTrigger value="business">Business</TabsTrigger>
                <TabsTrigger value="personal">Personnel</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          {plans.length === 0 && (
            <Card className="p-12 text-center">
              <div className="flex flex-col items-center gap-4">
                <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center">
                  <ListChecks className="h-8 w-8 text-muted-foreground" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-2">Aucun plan créé</h3>
                  <p className="text-muted-foreground mb-4">
                    Commencez par créer un plan de projet dans le chat avec VOIE TV
                  </p>
                  <Link href="/">
                    <Button className="gap-2">
                      <Plus className="h-4 w-4" />
                      Créer un plan
                    </Button>
                  </Link>
                </div>
              </div>
            </Card>
          )}

          {filteredPlans.length === 0 && plans.length > 0 && (
            <Card className="p-8 text-center">
              <p className="text-muted-foreground">
                Aucun plan ne correspond à votre recherche
              </p>
            </Card>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredPlans.map((plan) => {
              const progress = calculatePlanProgress(plan);
              const stats = getPlanStats(plan);

              return (
                <Card 
                  key={plan.id}
                  className="cursor-pointer hover:shadow-lg transition-shadow"
                  onClick={() => setSelectedPlan(plan)}
                >
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg mb-2">{plan.title}</CardTitle>
                        {plan.description && (
                          <CardDescription className="line-clamp-2">
                            {plan.description}
                          </CardDescription>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeletePlan(plan.id);
                        }}
                        className="h-8 w-8 p-0"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex flex-wrap gap-2">
                      {plan.tags?.map(tag => (
                        <Badge key={tag} variant="secondary" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Progression</span>
                        <span className="font-semibold">{progress}%</span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-purple-600 to-indigo-600 transition-all"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <ListChecks className="h-3 w-3" />
                        <span>{stats.totalTasks}</span>
                      </div>
                      <div className="flex items-center gap-1 text-green-600">
                        <CheckCircle2 className="h-3 w-3" />
                        <span>{stats.completedTasks}</span>
                      </div>
                      <div className="flex items-center gap-1 text-yellow-600">
                        <Clock className="h-3 w-3" />
                        <span>{stats.inProgressTasks}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-muted-foreground pt-2 border-t">
                      <Calendar className="h-3 w-3" />
                      <span>
                        Créé le {new Date(plan.createdAt).toLocaleDateString('fr-FR')}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}
