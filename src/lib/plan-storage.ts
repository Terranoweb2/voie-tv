
import { ProjectPlan } from '@/types/chat';

const PLANS_STORAGE_KEY = 'voie_tv_project_plans';

export const planStorage = {
  getAllPlans(): ProjectPlan[] {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem(PLANS_STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  },

  getPlan(id: string): ProjectPlan | null {
    const plans = this.getAllPlans();
    return plans.find(p => p.id === id) || null;
  },

  savePlan(plan: ProjectPlan): void {
    const plans = this.getAllPlans();
    const index = plans.findIndex(p => p.id === plan.id);
    
    if (index >= 0) {
      plans[index] = plan;
    } else {
      plans.unshift(plan);
    }
    
    localStorage.setItem(PLANS_STORAGE_KEY, JSON.stringify(plans));
  },

  deletePlan(id: string): void {
    const plans = this.getAllPlans();
    const filtered = plans.filter(p => p.id !== id);
    localStorage.setItem(PLANS_STORAGE_KEY, JSON.stringify(filtered));
  },

  updatePlan(id: string, updates: Partial<ProjectPlan>): void {
    const plan = this.getPlan(id);
    if (!plan) return;
    
    const updatedPlan = { ...plan, ...updates, updatedAt: Date.now() };
    this.savePlan(updatedPlan);
  },

  createPlan(title: string, description?: string): ProjectPlan {
    const plan: ProjectPlan = {
      id: `plan_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      title,
      description,
      phases: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
      tags: [],
    };
    
    this.savePlan(plan);
    return plan;
  },
};
