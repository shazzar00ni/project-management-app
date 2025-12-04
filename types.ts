export enum Status {
  BACKLOG = 'Backlog',
  TODO = 'Todo',
  IN_PROGRESS = 'In Progress',
  DONE = 'Done',
  CANCELED = 'Canceled'
}

export enum Priority {
  NO_PRIORITY = 'No Priority',
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High',
  URGENT = 'Urgent'
}

export interface Attachment {
  id: string;
  name: string;
  type: string;
  url: string;
  size: number;
  uploadedAt: number;
}

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
  notes?: string;
  attachments?: Attachment[];
  priority?: Priority;
}

export interface Task {
  id: string;
  projectId: string;
  title: string;
  description: string;
  status: Status;
  priority: Priority;
  createdAt: number;
  dueDate?: number;
  assignee?: string; 
  tags: string[];
  subtasks: Subtask[];
  attachments: Attachment[];
}

export interface Project {
  id: string;
  name: string;
  description: string;
  icon: string; 
  color: string; 
}

export type ViewMode = 'board' | 'list' | 'stats';