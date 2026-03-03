import { User } from './user.model';

export type TaskStatus = 'à faire' | 'en cours' | 'terminé';
export type TaskPriority = 'basse' | 'moyenne' | 'haute';

export interface Task {
  id: number;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  project_id: number;
  users?: User[];
  users_count?: number;
  created_at?: string;
  updated_at?: string;
}

export interface TaskData {
  title: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  project_id: number;
  users?: number[];
}