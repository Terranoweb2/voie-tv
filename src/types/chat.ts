
export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  isFavorite?: boolean;
  tags?: string[];
  attachedPlan?: ProjectPlan;
  isVoiceInput?: boolean;
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
  isFavorite?: boolean;
  tags?: string[];
  isArchived?: boolean;
  color?: string;
}

export interface PromptSuggestion {
  id: string;
  title: string;
  description: string;
  icon: string;
  prompt: string;
  category?: string;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: 'todo' | 'in-progress' | 'completed';
  priority: 'low' | 'medium' | 'high';
  dueDate?: string;
  estimatedTime?: string;
  assignee?: string;
  subtasks?: SubTask[];
  createdAt: number;
  completedAt?: number;
}

export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
}

export interface ProjectPhase {
  id: string;
  title: string;
  description?: string;
  tasks: Task[];
  startDate?: string;
  endDate?: string;
  status: 'not-started' | 'in-progress' | 'completed';
}

export interface ProjectPlan {
  id: string;
  title: string;
  description?: string;
  objective?: string;
  phases: ProjectPhase[];
  createdAt: number;
  updatedAt: number;
  deadline?: string;
  budget?: string;
  team?: string[];
  tags?: string[];
}
