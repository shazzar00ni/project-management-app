import { Project, Status, Priority, Task } from './types';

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
    status: Status.DONE,
    priority: Priority.HIGH,
    createdAt: Date.now() - 10000000,
    tags: ['dev', 'setup'],
    subtasks: [
      { id: 's-1', title: 'Install dependencies', completed: true },
      { id: 's-2', title: 'Configure Tailwind', completed: true }
    ],
    attachments: []
  },
  {
    id: 't-2',
    projectId: 'p-1',
    title: 'Integrate Gemini API',
    description: 'Implement the service layer to talk to Google GenAI.',
    status: Status.IN_PROGRESS,
    priority: Priority.URGENT,
    createdAt: Date.now() - 5000000,
    tags: ['ai', 'backend'],
    subtasks: [
      { id: 's-3', title: 'Get API Key', completed: true },
      { id: 's-4', title: 'Implement generateProjectPlan', completed: true },
      { id: 's-5', title: 'Error handling', completed: false }
    ],
    attachments: []
  },
  {
    id: 't-3',
    projectId: 'p-1',
    title: 'Design Task Card Component',
    description: 'Create a reusable card component with Tailwind.',
    status: Status.TODO,
    priority: Priority.MEDIUM,
    createdAt: Date.now(),
    tags: ['ui', 'design'],
    subtasks: [],
    attachments: []
  },
  {
    id: 't-4',
    projectId: 'p-2',
    title: 'Draft Blog Post',
    description: 'Write the announcement post for the new features.',
    status: Status.TODO,
    priority: Priority.LOW,
    createdAt: Date.now(),
    tags: ['content'],
    subtasks: [],
    attachments: []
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