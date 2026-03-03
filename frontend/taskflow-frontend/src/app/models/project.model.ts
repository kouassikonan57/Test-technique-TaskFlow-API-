export interface Project {
  id: number;
  name: string;
  description: string;
  color: string;
  tasks_count?: number;
  created_at?: string;
  updated_at?: string;
}

export interface ProjectData {
  name: string;
  description?: string;
  color?: string;
}