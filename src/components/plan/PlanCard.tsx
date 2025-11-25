
'use client';

import { ProjectPlan } from '@/types/chat';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { 
  Calendar, 
  CheckCircle2, 
  Clock, 
  ListChecks,
  Trash2,
  Eye
} from 'lucide-react';

interface PlanCardProps {
  plan: ProjectPlan;
  onView: () => void;
  onDelete: () => void;
}

export function PlanCard({ plan, onView, onDelete }: PlanCardProps) {
  const calculateProgress = () => {
    const allTasks = plan.phases.flatMap(p => p.tasks);
    if (allTasks.length === 0) return 0;
    const completedTasks = allTasks.filter(t => t.status === 'completed').length;
    return Math.round((completedTasks / allTasks.length) * 100);
  };

  const getPlanStats = () => {
    const totalTasks = plan.phases.reduce((sum, p) => sum + p.tasks.length, 0);
    const completedTasks = plan.phases.reduce((sum, p) => 
      sum + p.tasks.filter(t => t.status === 'completed').length, 0
    );
    const inProgressTasks = plan.phases.reduce((sum, p) => 
      sum + p.tasks.filter(t => t.status === 'in-progress').length, 0
    );

    return { totalTasks, completedTasks, inProgressTasks };
  };

  const progress = calculateProgress();
  const stats = getPlanStats();

  return (
    <Card className="hover:shadow-lg transition-shadow">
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
          <div className="flex gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={onView}
              className="h-8 w-8 p-0"
            >
              <Eye className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }}
              className="h-8 w-8 p-0"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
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
          <Progress value={progress} className="h-2" />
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
}
