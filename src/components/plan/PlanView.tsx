
'use client';

import { useState } from 'react';
import { ProjectPlan, ProjectPhase, Task } from '@/types/chat';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  ChevronDown, 
  ChevronRight, 
  Calendar, 
  Clock, 
  CheckCircle2, 
  Circle,
  AlertCircle,
  Download,
  Share2,
  Edit,
  Trash2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { planStorage } from '@/lib/plan-storage';
import { toast } from 'sonner';

interface PlanViewProps {
  plan: ProjectPlan;
  onUpdate?: (plan: ProjectPlan) => void;
  onDelete?: () => void;
}

export function PlanView({ plan, onUpdate, onDelete }: PlanViewProps) {
  const [expandedPhases, setExpandedPhases] = useState<Set<string>>(new Set(plan?.phases?.map(p => p.id)));

  const togglePhase = (phaseId: string) => {
    const newExpanded = new Set(expandedPhases);
    if (newExpanded.has(phaseId)) {
      newExpanded.delete(phaseId);
    } else {
      newExpanded.add(phaseId);
    }
    setExpandedPhases(newExpanded);
  };

  const toggleTaskStatus = (phaseId: string, taskId: string) => {
    const updatedPhases: ProjectPhase[] = plan?.phases?.map((phase) => {
      if (phase.id === phaseId) {
        const updatedTasks: Task[] = phase.tasks.map((task) => {
          if (task.id === taskId) {
            const newStatus: Task['status'] =
              task.status === 'completed' ? 'todo' : 'completed';
            return {
              ...task,
              status: newStatus,
              completedAt: newStatus === 'completed' ? Date.now() : undefined,
            };
          }
          return task;
        });
        return { ...phase, tasks: updatedTasks };
      }
      return phase;
    }) as ProjectPhase[];

    const updatedPlan: ProjectPlan = {
      ...plan,
      phases: updatedPhases,
      updatedAt: Date.now(),
    };

    planStorage.savePlan(updatedPlan);
    onUpdate?.(updatedPlan);
    toast.success('Tâche mise à jour');
  };

  const calculateProgress = () => {
    const allTasks = plan?.phases?.flatMap(p => p.tasks) || [];
    if (allTasks.length === 0) return 0;
    const completedTasks = allTasks.filter(t => t.status === 'completed').length;
    return Math.round((completedTasks / allTasks.length) * 100);
  };

  const getPhaseProgress = (phase: ProjectPhase) => {
    if (!phase?.tasks?.length) return 0;
    const completed = phase.tasks.filter(t => t.status === 'completed').length;
    return Math.round((completed / phase.tasks.length) * 100);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-red-500';
      case 'medium': return 'text-yellow-500';
      case 'low': return 'text-green-500';
      default: return 'text-gray-500';
    }
  };

  const getPriorityBadge = (priority: string) => {
    const colors = {
      high: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
      medium: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
      low: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    };
    return colors[priority as keyof typeof colors] || '';
  };

  const exportPlan = () => {
    const planText = `# ${plan.title}\n\n${plan.description || ''}\n\n${plan.phases.map(phase => 
      `## ${phase.title}\n${phase.description || ''}\n\n${phase.tasks.map(task => 
        `- [${task.status === 'completed' ? 'x' : ' '}] ${task.title}${task.description ? ` - ${task.description}` : ''}`
      ).join('\n')}`
    ).join('\n\n')}`;

    const blob = new Blob([planText], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${plan.title.replace(/\s+/g, '_')}.md`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Plan exporté avec succès');
  };

  const progress = calculateProgress();

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="space-y-2 flex-1">
              <CardTitle className="text-2xl">{plan.title}</CardTitle>
              {plan.description && (
                <CardDescription className="text-base">{plan.description}</CardDescription>
              )}
              <div className="flex flex-wrap gap-2">
                {plan.tags?.map(tag => (
                  <Badge key={tag} variant="secondary">{tag}</Badge>
                ))}
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={exportPlan}>
                <Download className="h-4 w-4 mr-2" />
                Exporter
              </Button>
              {onDelete && (
                <Button variant="outline" size="sm" onClick={onDelete}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Progression globale</span>
                <span className="text-sm text-muted-foreground">{progress}%</span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>

            {plan.deadline && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Calendar className="h-4 w-4" />
                <span>Échéance : {new Date(plan.deadline).toLocaleDateString('fr-FR')}</span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        {plan.phases.map((phase) => {
          const isExpanded = expandedPhases.has(phase.id);
          const phaseProgress = getPhaseProgress(phase);

          return (
            <Card key={phase.id}>
              <CardHeader className="cursor-pointer" onClick={() => togglePhase(phase.id)}>
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3 flex-1">
                    <Button variant="ghost" size="sm" className="h-6 w-6 p-0 mt-1">
                      {isExpanded ? (
                        <ChevronDown className="h-4 w-4" />
                      ) : (
                        <ChevronRight className="h-4 w-4" />
                      )}
                    </Button>
                    <div className="space-y-2 flex-1">
                      <CardTitle className="text-lg">{phase.title}</CardTitle>
                      {phase.description && (
                        <CardDescription>{phase.description}</CardDescription>
                      )}
                      <div className="flex items-center gap-4">
                        <div className="flex-1">
                          <Progress value={phaseProgress} className="h-1.5" />
                        </div>
                        <span className="text-xs text-muted-foreground whitespace-nowrap">
                          {phase.tasks.filter(t => t.status === 'completed').length}/{phase.tasks.length} tâches
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardHeader>

              {isExpanded && (
                <CardContent>
                  <div className="space-y-3">
                    {phase.tasks.map((task) => (
                      <div
                        key={task.id}
                        className={cn(
                          'flex items-start gap-3 p-3 rounded-lg border transition-colors',
                          task.status === 'completed' ? 'bg-muted/50' : 'hover:bg-accent'
                        )}
                      >
                        <Checkbox
                          checked={task.status === 'completed'}
                          onCheckedChange={() => toggleTaskStatus(phase.id, task.id)}
                          className="mt-1"
                        />
                        <div className="flex-1 space-y-1">
                          <div className="flex items-start justify-between gap-2">
                            <p
                              className={cn(
                                'font-medium',
                                task.status === 'completed' && 'line-through text-muted-foreground'
                              )}
                            >
                              {task.title}
                            </p>
                            <Badge className={getPriorityBadge(task.priority)} variant="secondary">
                              {task.priority === 'high'
                                ? 'Haute'
                                : task.priority === 'medium'
                                ? 'Moyenne'
                                : 'Basse'}
                            </Badge>
                          </div>
                          {task.description && (
                            <p className="text-sm text-muted-foreground">{task.description}</p>
                          )}
                          <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            {task.estimatedTime && (
                              <div className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                <span>{task.estimatedTime}</span>
                              </div>
                            )}
                            {task.dueDate && (
                              <div className="flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                <span>{new Date(task.dueDate).toLocaleDateString('fr-FR')}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}

