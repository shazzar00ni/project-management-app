
import { Project, Priority, Task, Column, Notification } from './types';

export const INITIAL_COLUMNS: Column[] = [
  { id: 'Backlog', title: 'Backlog', color: 'bg-zinc-500' },
  { id: 'Todo', title: 'Todo', color: 'bg-zinc-400' },
  { id: 'In Progress', title: 'In Progress', color: 'bg-indigo-500' },
  { id: 'Done', title: 'Done', color: 'bg-emerald-500' },
  { id: 'Canceled', title: 'Canceled', color: 'bg-red-500' },
];

export const INITIAL_PROJECTS: Project[] = [
  {
    id: 'p-1',
    name: 'Orbit App Development',
    description: 'Main engineering tasks for the Orbit project tracker.',
    icon: 'Rocket',
    color: 'bg-indigo-500'
  },
  {
    id: 'p-2',
    name: 'Marketing Campaign',
    description: 'Q4 Launch preparation and assets.',
    icon: 'Megaphone',
    color: 'bg-emerald-500'
  }
];

export const INITIAL_TASKS: Task[] = [
  {
    id: 't-1',
    projectId: 'p-1',
    title: 'Setup React Repository',
    description: 'Initialize the project using React 18 and TypeScript.',
    status: 'Done',
    priority: Priority.HIGH,
    createdAt: Date.now() - 10000000,
    tags: ['dev', 'setup'],
    subtasks: [
      { id: 's-1', title: 'Install dependencies', completed: true },
      { id: 's-2', title: 'Configure Tailwind', completed: true }
    ],
    attachments: [],
    links: []
  },
  {
    id: 't-2',
    projectId: 'p-1',
    title: 'Integrate Gemini API',
    description: 'Implement the service layer to talk to Google GenAI.',
    status: 'In Progress',
    priority: Priority.URGENT,
    createdAt: Date.now() - 5000000,
    tags: ['ai', 'backend'],
    subtasks: [
      { id: 's-3', title: 'Get API Key', completed: true },
      { id: 's-4', title: 'Implement generateProjectPlan', completed: true },
      { id: 's-5', title: 'Error handling', completed: false }
    ],
    attachments: [],
    links: []
  },
  {
    id: 't-3',
    projectId: 'p-1',
    title: 'Design Task Card Component',
    description: 'Create a reusable card component with Tailwind.',
    status: 'Todo',
    priority: Priority.MEDIUM,
    createdAt: Date.now(),
    tags: ['ui', 'design'],
    subtasks: [],
    attachments: [],
    links: []
  },
  {
    id: 't-4',
    projectId: 'p-2',
    title: 'Draft Blog Post',
    description: 'Write the announcement post for the new features.',
    status: 'Todo',
    priority: Priority.LOW,
    createdAt: Date.now(),
    tags: ['content'],
    subtasks: [],
    attachments: [],
    links: []
  }
];

export const MOCK_USERS = [
  'Alex',
  'Sam',
  'Jordan',
  'Taylor',
  'Casey',
  'Jamie',
  'Riley',
  'Me'
];

export const MOCK_NOTIFICATIONS: Notification[] = [
    {
        id: 'n-1',
        title: 'Welcome to Orbit',
        message: 'Get started by creating your first task or using the AI planner.',
        time: 'Just now',
        read: false,
        type: 'info'
    },
    {
        id: 'n-2',
        title: 'Project Created',
        message: 'Orbit App Development project has been successfully initialized.',
        time: '1 hour ago',
        read: true,
        type: 'success'
    },
    {
        id: 'n-3',
        title: 'Task Overdue',
        message: 'Draft Blog Post was due yesterday.',
        time: '2 hours ago',
        read: false,
        type: 'warning'
    }
];
