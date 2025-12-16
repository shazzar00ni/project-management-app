
import React, { useState, useEffect } from 'react';
import { Layout, Sidebar, Search, Plus, Bell, Sparkles, BarChart2, List, Kanban, Settings } from 'lucide-react';
import { Project, Task, ViewMode, Column, Notification } from './types';
import { INITIAL_PROJECTS, INITIAL_TASKS, INITIAL_COLUMNS, MOCK_NOTIFICATIONS } from './constants';
import { Board } from './components/Board';
import { ListView } from './components/ListView';
import { StatsView } from './components/StatsView';
import { Button } from './components/UI';
import { AIModal } from './components/AIModal';
import { CreateTaskModal } from './components/CreateTaskModal';
import { TaskDetailModal } from './components/TaskDetailModal';
import { CustomizeBoardModal } from './components/CustomizeBoardModal';
import { NotificationsModal } from './components/NotificationsModal';
import { SettingsModal } from './components/SettingsModal';

const App: React.FC = () => {
  // --- State ---
  const [projects, setProjects] = useState<Project[]>(INITIAL_PROJECTS);
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [columns, setColumns] = useState<Column[]>(INITIAL_COLUMNS);
  const [activeProjectId, setActiveProjectId] = useState<string>(INITIAL_PROJECTS[0].id);
  const [viewMode, setViewMode] = useState<ViewMode>('board');
  const [isAIModalOpen, setIsAIModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Create Task Modal State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [createTaskInitialStatus, setCreateTaskInitialStatus] = useState<string>('Todo');

  // Task Details Modal State
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  // Board Customization Modal State
  const [isCustomizeModalOpen, setIsCustomizeModalOpen] = useState(false);

  // New Global Modals State
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>(MOCK_NOTIFICATIONS);

  // --- Persistence ---
  useEffect(() => {
    const storedTasks = localStorage.getItem('orbit_tasks');
    const storedProjects = localStorage.getItem('orbit_projects');
    const storedColumns = localStorage.getItem('orbit_columns');
    
    if (storedTasks) setTasks(JSON.parse(storedTasks));
    if (storedProjects) setProjects(JSON.parse(storedProjects));
    if (storedColumns) setColumns(JSON.parse(storedColumns));
  }, []);

  useEffect(() => {
    localStorage.setItem('orbit_tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('orbit_columns', JSON.stringify(columns));
  }, [columns]);
  
  useEffect(() => {
    localStorage.setItem('orbit_projects', JSON.stringify(projects));
  }, [projects]);

  // --- Derived State ---
  const activeProject = projects.find(p => p.id === activeProjectId);
  const projectTasks = tasks.filter(t => 
    t.projectId === activeProjectId && 
    (t.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
     t.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase())))
  );

  // --- Handlers ---
  const handleTaskUpdate = (updatedTask: Task) => {
    setTasks(prev => prev.map(t => t.id === updatedTask.id ? updatedTask : t));
    // If the updated task is currently selected, update the selected task state too
    if (selectedTask && selectedTask.id === updatedTask.id) {
        setSelectedTask(updatedTask);
    }
  };

  const handleTaskDelete = (taskId: string) => {
    setTasks(prev => prev.filter(t => t.id !== taskId));
    if (selectedTask?.id === taskId) setSelectedTask(null);
  };

  const handleTasksGenerated = (newTasks: Task[]) => {
    setTasks(prev => [...prev, ...newTasks]);
  };

  // Create Task Handlers
  const handleOpenCreateTask = (status?: string) => {
    // Default to the second column (usually Todo) if not specified, or the first one if that fails
    const initial = status || columns[1]?.title || columns[0]?.title || 'Todo';
    setCreateTaskInitialStatus(initial);
    setIsCreateModalOpen(true);
  };

  const handleCreateTaskSubmit = (taskData: Omit<Task, 'id' | 'createdAt' | 'projectId'>) => {
    const newTask: Task = {
        ...taskData,
        id: `t-${Math.random().toString(36).substr(2, 9)}`,
        projectId: activeProjectId,
        createdAt: Date.now(),
        assignee: 'Me', // Default assignee
        subtasks: [], // Initialize empty subtasks
        attachments: [],
        links: []
    };
    setTasks(prev => [...prev, newTask]);
    setIsCreateModalOpen(false);
  };

  const handleAddProject = () => {
    const name = window.prompt("Enter project name:");
    if (name) {
        const newProject: Project = {
            id: `p-${Math.random().toString(36).substr(2, 9)}`,
            name,
            description: 'New Project',
            icon: 'Folder',
            color: 'bg-zinc-500'
        };
        setProjects(prev => [...prev, newProject]);
        setActiveProjectId(newProject.id);
    }
  };

  const handleResetData = () => {
      localStorage.clear();
      window.location.reload();
  };

  // --- Render Helpers ---
  const renderView = () => {
    switch (viewMode) {
      case 'board':
        return (
          <Board 
            tasks={projectTasks}
            columns={columns}
            onTaskUpdate={handleTaskUpdate} 
            onTaskDelete={handleTaskDelete}
            onOpenCreateTask={handleOpenCreateTask}
            onTaskClick={setSelectedTask}
            onOpenSettings={() => setIsCustomizeModalOpen(true)}
          />
        );
      case 'list':
        return (
          <ListView 
            tasks={projectTasks}
            columns={columns}
            onTaskUpdate={handleTaskUpdate}
            onTaskClick={setSelectedTask} 
          />
        );
      case 'stats':
        return <StatsView tasks={projectTasks} columns={columns} />;
      default:
        return null;
    }
  };

  return (
    <div className="flex h-screen bg-background text-textMain font-sans overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 border-r border-border flex flex-col bg-surface/50">
        <div className="p-4 flex items-center gap-2 border-b border-border/50">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
            <Layout size={18} className="text-white" />
          </div>
          <span className="font-bold text-lg tracking-tight">Orbit</span>
        </div>
        
        <div className="flex-1 overflow-y-auto p-3 space-y-6">
          {/* Projects List */}
          <div>
            <div className="flex items-center justify-between px-2 mb-2">
              <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Projects</span>
              <button onClick={handleAddProject} className="text-zinc-500 cursor-pointer hover:text-zinc-300">
                <Plus size={14} />
              </button>
            </div>
            <div className="space-y-0.5">
              {projects.map(project => (
                <button
                  key={project.id}
                  onClick={() => setActiveProjectId(project.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-all ${
                    activeProjectId === project.id 
                      ? 'bg-zinc-800 text-zinc-100 shadow-sm border border-zinc-700/50' 
                      : 'text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-300'
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full ${project.color}`} />
                  {project.name}
                </button>
              ))}
            </div>
          </div>

          {/* Navigation Links */}
          <div>
            <div className="px-2 mb-2 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Workspace</div>
            <nav className="space-y-0.5">
              <button 
                onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                className={`w-full flex items-center gap-3 px-3 py-2 text-sm rounded-md transition-all ${isNotificationsOpen ? 'bg-zinc-800 text-zinc-200' : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'}`}
              >
                 <Bell size={16} /> Notifications
                 {notifications.filter(n => !n.read).length > 0 && (
                     <span className="ml-auto w-2 h-2 rounded-full bg-indigo-500"></span>
                 )}
              </button>
              <button 
                onClick={() => setIsSettingsOpen(true)}
                className="w-full flex items-center gap-3 px-3 py-2 text-sm text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50 rounded-md"
              >
                 <Settings size={16} /> Settings
              </button>
            </nav>
          </div>
        </div>

        {/* User Profile Stub */}
        <div className="p-4 border-t border-border/50">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500"></div>
            <div className="text-sm">
              <div className="font-medium text-zinc-200">Demo User</div>
              <div className="text-xs text-zinc-500">Pro Plan</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="h-16 border-b border-border bg-surface/30 backdrop-blur-md flex items-center justify-between px-6 sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <h1 className="font-semibold text-lg text-zinc-100">{activeProject?.name}</h1>
            <div className="h-4 w-px bg-zinc-700" />
            
            {/* View Toggles */}
            <div className="flex bg-zinc-800/50 p-0.5 rounded-lg border border-zinc-700/50">
              <button 
                onClick={() => setViewMode('board')}
                className={`p-1.5 rounded-md transition-all ${viewMode === 'board' ? 'bg-zinc-700 text-zinc-100 shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}
                title="Board View"
              >
                <Kanban size={16} />
              </button>
              <button 
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded-md transition-all ${viewMode === 'list' ? 'bg-zinc-700 text-zinc-100 shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}
                title="List View"
              >
                <List size={16} />
              </button>
              <button 
                onClick={() => setViewMode('stats')}
                className={`p-1.5 rounded-md transition-all ${viewMode === 'stats' ? 'bg-zinc-700 text-zinc-100 shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}
                title="Statistics"
              >
                <BarChart2 size={16} />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3">
             <div className="relative">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                <input 
                  type="text" 
                  placeholder="Filter tasks..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-zinc-900 border border-zinc-700 text-sm rounded-lg pl-9 pr-4 py-1.5 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 outline-none w-64 text-zinc-300 placeholder-zinc-600"
                />
             </div>
             
             <Button variant="secondary" icon={Sparkles} onClick={() => setIsAIModalOpen(true)}>
               AI Plan
             </Button>
             
             <Button variant="primary" icon={Plus} onClick={() => handleOpenCreateTask()}>
               New Issue
             </Button>
          </div>
        </header>

        {/* View Content */}
        <div className="flex-1 overflow-x-hidden overflow-y-auto p-6 bg-background relative">
          {renderView()}
          
          {/* Notifications Modal Positioned relative to Sidebar link is tricky, so using fixed positioning */}
          <NotificationsModal 
            isOpen={isNotificationsOpen} 
            onClose={() => setIsNotificationsOpen(false)}
            notifications={notifications}
          />
        </div>
      </main>

      {/* Modals */}
      {isAIModalOpen && (
        <AIModal 
          projectId={activeProjectId} 
          columns={columns}
          onClose={() => setIsAIModalOpen(false)} 
          onTasksGenerated={handleTasksGenerated} 
        />
      )}

      {isCreateModalOpen && (
        <CreateTaskModal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          onSubmit={handleCreateTaskSubmit}
          initialStatus={createTaskInitialStatus}
          columns={columns}
        />
      )}

      {selectedTask && (
        <TaskDetailModal
          task={selectedTask}
          allTasks={tasks} // Pass all tasks here
          columns={columns}
          onClose={() => setSelectedTask(null)}
          onUpdate={handleTaskUpdate}
          onDelete={handleTaskDelete}
          onSelectTask={setSelectedTask} // Allow navigation
        />
      )}

      {isCustomizeModalOpen && (
        <CustomizeBoardModal
          isOpen={isCustomizeModalOpen}
          onClose={() => setIsCustomizeModalOpen(false)}
          columns={columns}
          onUpdateColumns={setColumns}
        />
      )}

      {isSettingsOpen && (
        <SettingsModal
            isOpen={isSettingsOpen}
            onClose={() => setIsSettingsOpen(false)}
            onOpenBoardCustomization={() => {
                setIsSettingsOpen(false); // Close settings to show board modal
                setIsCustomizeModalOpen(true);
            }}
            onResetData={handleResetData}
            tasks={tasks}
        />
      )}
    </div>
  );
};

export default App;
