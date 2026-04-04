import React, { useState, useMemo } from 'react';
import { 
  LayoutDashboard, 
  BookOpen, 
  CheckSquare, 
  BarChart3, 
  LogOut, 
  Plus, 
  Trash2, 
  AlertCircle,
  CheckCircle2,
  Clock,
  ChevronRight,
  User as UserIcon,
  Mail,
  Lock,
  Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useApi } from './useApi';
import { Priority, Status, Task, Subject, ChatMessage, SmartReminder } from './types';

type Page = 'dashboard' | 'subjects' | 'tasks' | 'progress' | 'assistant';

export default function App() {
  const { 
    user, 
    subjects, 
    tasks, 
    loading,
    login, 
    register,
    logout, 
    addSubject, 
    deleteSubject, 
    addTask, 
    toggleTaskStatus, 
    deleteTask,
    chatWithAssistant,
    breakdownTask,
    generateSmartReminders
  } = useApi();

  const [currentPage, setCurrentPage] = useState<Page>('dashboard');
  const [isRegistering, setIsRegistering] = useState(false);
  const [error, setError] = useState('');

  // Auth Forms
  const [authData, setAuthData] = useState({ name: '', email: '', password: '', confirmPassword: '' });

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-background">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card w-full max-w-md"
        >
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mx-auto mb-4">
              <BookOpen size={32} />
            </div>
            <h1 className="text-2xl font-bold">Smart Academic</h1>
            <p className="text-slate-500">Planning Assistant</p>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-xl flex items-center gap-2">
              <AlertCircle size={16} />
              {error}
            </div>
          )}

          <form className="space-y-4" onSubmit={async (e) => {
            e.preventDefault();
            setError('');
            if (isRegistering) {
              if (authData.password !== authData.confirmPassword) {
                setError("Passwords don't match");
                return;
              }
              const res = await register(authData.name, authData.email, authData.password);
              if (!res.success) setError(res.error || 'Registration failed');
            } else {
              const res = await login(authData.email, authData.password);
              if (!res.success) setError(res.error || 'Login failed');
            }
          }}>
            {isRegistering && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                <div className="relative">
                  <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input 
                    type="text" 
                    required 
                    className="input-field pl-10" 
                    placeholder="John Doe"
                    value={authData.name}
                    onChange={e => setAuthData({...authData, name: e.target.value})}
                  />
                </div>
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  type="email" 
                  required 
                  className="input-field pl-10" 
                  placeholder="student@university.edu"
                  value={authData.email}
                  onChange={e => setAuthData({...authData, email: e.target.value})}
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  type="password" 
                  required 
                  className="input-field pl-10" 
                  placeholder="••••••••"
                  value={authData.password}
                  onChange={e => setAuthData({...authData, password: e.target.value})}
                />
              </div>
            </div>
            {isRegistering && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Confirm Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input 
                    type="password" 
                    required 
                    className="input-field pl-10" 
                    placeholder="••••••••"
                    value={authData.confirmPassword}
                    onChange={e => setAuthData({...authData, confirmPassword: e.target.value})}
                  />
                </div>
              </div>
            )}
            <button type="submit" disabled={loading} className="btn-primary w-full py-3 mt-2">
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                isRegistering ? 'Create Account' : 'Sign In'
              )}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-slate-500">
            {isRegistering ? (
              <p>Already have an account? <button onClick={() => setIsRegistering(false)} className="text-primary font-semibold hover:underline">Sign In</button></p>
            ) : (
              <p>Don't have an account? <button onClick={() => setIsRegistering(true)} className="text-primary font-semibold hover:underline">Register</button></p>
            )}
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-background">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col fixed h-full">
        <div className="p-6 flex items-center gap-3">
          <div className="w-10 h-10 bg-primary text-white rounded-xl flex items-center justify-center">
            <BookOpen size={24} />
          </div>
          <span className="font-bold text-lg leading-tight">Smart<br/>Academic</span>
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-4">
          <NavItem 
            active={currentPage === 'dashboard'} 
            onClick={() => setCurrentPage('dashboard')} 
            icon={<LayoutDashboard size={20} />} 
            label="Dashboard" 
          />
          <NavItem 
            active={currentPage === 'subjects'} 
            onClick={() => setCurrentPage('subjects')} 
            icon={<BookOpen size={20} />} 
            label="Subjects" 
          />
          <NavItem 
            active={currentPage === 'tasks'} 
            onClick={() => setCurrentPage('tasks')} 
            icon={<CheckSquare size={20} />} 
            label="Tasks" 
          />
          <NavItem 
            active={currentPage === 'progress'} 
            onClick={() => setCurrentPage('progress')} 
            icon={<BarChart3 size={20} />} 
            label="Progress" 
          />
          <NavItem 
            active={currentPage === 'assistant'} 
            onClick={() => setCurrentPage('assistant')} 
            icon={<Sparkles size={20} />} 
            label="AI Assistant" 
          />
        </nav>

        <div className="p-4 border-t border-slate-100">
          <button 
            onClick={logout}
            className="flex items-center gap-3 w-full px-4 py-3 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
          >
            <LogOut size={20} />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-64 p-8">
        <AnimatePresence mode="wait">
          {currentPage === 'dashboard' && (
            <motion.div 
              key="dashboard"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <DashboardPage 
                user={user} 
                subjects={subjects} 
                tasks={tasks} 
                onToggleTask={toggleTaskStatus}
                onGenerateReminders={generateSmartReminders}
              />
            </motion.div>
          )}
          {currentPage === 'subjects' && (
            <motion.div 
              key="subjects"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <SubjectsPage 
                subjects={subjects} 
                onAdd={addSubject} 
                onDelete={deleteSubject} 
              />
            </motion.div>
          )}
          {currentPage === 'tasks' && (
            <motion.div 
              key="tasks"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <TasksPage 
                tasks={tasks} 
                subjects={subjects} 
                onAdd={addTask} 
                onToggle={toggleTaskStatus} 
                onDelete={deleteTask} 
                onBreakdown={breakdownTask}
              />
            </motion.div>
          )}
          {currentPage === 'progress' && (
            <motion.div 
              key="progress"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <ProgressPage 
                tasks={tasks} 
              />
            </motion.div>
          )}
          {currentPage === 'assistant' && (
            <motion.div 
              key="assistant"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="h-full"
            >
              <AIAssistantPage onChat={chatWithAssistant} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

function NavItem({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl transition-all ${
        active 
          ? 'bg-primary text-white shadow-lg shadow-primary/20' 
          : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
      }`}
    >
      {icon}
      <span className="font-medium">{label}</span>
    </button>
  );
}

// --- Pages ---

function DashboardPage({ user, subjects, tasks, onToggleTask, onGenerateReminders }: { user: any, subjects: Subject[], tasks: Task[], onToggleTask: (id: string) => void, onGenerateReminders: (tasks: Task[]) => Promise<SmartReminder[]> }) {
  const pendingTasks = tasks.filter(t => t.status === Status.PENDING);
  const completedTasks = tasks.filter(t => t.status === Status.COMPLETED);
  
  const [reminders, setReminders] = React.useState<SmartReminder[]>([]);
  const [isGenerating, setIsGenerating] = React.useState(false);

  
  const upcomingDeadlines = useMemo(() => {
    return [...pendingTasks]
      .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())
      .slice(0, 5);
  }, [pendingTasks]);

  const progress = tasks.length > 0 ? (completedTasks.length / tasks.length) * 100 : 0;

  const alerts = useMemo(() => {
    const now = new Date();
    const urgent = pendingTasks.filter(t => {
      const deadline = new Date(t.deadline);
      const diff = deadline.getTime() - now.getTime();
      return diff > 0 && diff < 2 * 24 * 60 * 60 * 1000; // within 2 days
    });
    return urgent;
  }, [pendingTasks]);

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-bold text-slate-900">Welcome back, {user.name}!</h1>
        <p className="text-slate-500 mt-1">Here's what's happening with your studies today.</p>
      </header>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <SummaryCard 
          icon={<BookOpen className="text-blue-600" />} 
          label="Total Subjects" 
          value={subjects.length} 
          color="bg-blue-50" 
        />
        <SummaryCard 
          icon={<Clock className="text-amber-600" />} 
          label="Pending Tasks" 
          value={pendingTasks.length} 
          color="bg-amber-50" 
        />
        <SummaryCard 
          icon={<CheckCircle2 className="text-emerald-600" />} 
          label="Completed Tasks" 
          value={completedTasks.length} 
          color="bg-emerald-50" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-8">
          {/* AI Reminders Section */}
          <section className="card border-l-4 border-l-primary">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Sparkles className="text-primary" size={20} />
                <h2 className="font-bold text-lg">AI Smart Reminders</h2>
              </div>
              <button 
                onClick={async () => {
                  setIsGenerating(true);
                  const hints = await onGenerateReminders(pendingTasks);
                  setReminders(hints);
                  setIsGenerating(false);
                }}
                disabled={isGenerating || pendingTasks.length === 0}
                className="text-sm px-3 py-1 bg-primary/10 text-primary font-bold hover:bg-primary/20 rounded-lg transition-all disabled:opacity-50"
              >
                {isGenerating ? 'Generating...' : '✨ Generate Insights'}
              </button>
            </div>
            
            {reminders.length > 0 ? (
              <div className="space-y-3">
                {reminders.map(r => (
                  <div key={r.id} className={`p-4 rounded-xl border ${r.type === 'urgent' ? 'bg-red-50 border-red-100 text-red-800' : r.type === 'motivation' ? 'bg-emerald-50 border-emerald-100 text-emerald-800' : 'bg-blue-50 border-blue-100 text-blue-800'}`}>
                    <h3 className="font-bold text-sm mb-1 flex items-center gap-2">
                      {r.type === 'urgent' && <AlertCircle size={16} />}
                      {r.title}
                    </h3>
                    <p className="text-sm">{r.message}</p>
                  </div>
                ))}
              </div>
            ) : alerts.length > 0 ? (
              <div className="space-y-3">
                <p className="text-slate-500 text-sm italic mb-2">Click generate for AI insights, or see your immediate alerts below:</p>
                {alerts.map(alert => (
                  <div key={alert.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl text-slate-700 text-sm border border-slate-100">
                    <span className="font-medium">Due soon: {alert.title}</span>
                    <span>{new Date(alert.deadline).toLocaleDateString()}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-slate-500 text-sm italic">No urgent deadlines. Keep up the good work!</p>
            )}
          </section>

          {/* Progress Bar */}
          <section className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-lg text-slate-900">Overall Progress</h2>
              <span className="text-primary font-bold">{Math.round(progress)}%</span>
            </div>
            <div className="w-full h-4 bg-slate-100 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                className="h-full bg-primary"
              />
            </div>
            <p className="text-slate-500 text-sm mt-4">
              You have completed {completedTasks.length} out of {tasks.length} total tasks.
            </p>
          </section>
        </div>

        {/* Right Column - Upcoming Deadlines */}
        <section className="card h-fit">
          <h2 className="font-bold text-lg text-slate-900 mb-6">Upcoming Deadlines</h2>
          <div className="space-y-4">
            {upcomingDeadlines.length > 0 ? (
              upcomingDeadlines.map(task => (
                <div key={task.id} className="flex items-start gap-3 group">
                  <div className={`mt-1 w-2 h-2 rounded-full flex-shrink-0 ${
                    task.priority === Priority.HIGH ? 'bg-red-500' : 
                    task.priority === Priority.MEDIUM ? 'bg-amber-500' : 'bg-blue-500'
                  }`} />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm text-slate-900 truncate">{task.title}</p>
                    <p className="text-xs text-slate-500">{new Date(task.deadline).toLocaleDateString()}</p>
                  </div>
                  <button 
                    onClick={() => onToggleTask(task.id)}
                    className="opacity-0 group-hover:opacity-100 p-1 hover:bg-slate-100 rounded-lg transition-all"
                  >
                    <CheckCircle2 size={16} className="text-slate-400 hover:text-emerald-500" />
                  </button>
                </div>
              ))
            ) : (
              <p className="text-slate-500 text-sm italic">No upcoming tasks.</p>
            )}
          </div>
          {tasks.length > 0 && (
            <button className="w-full mt-6 py-2 text-sm font-medium text-primary hover:bg-primary/5 rounded-xl transition-all">
              View All Tasks
            </button>
          )}
        </section>
      </div>
    </div>
  );
}

function SummaryCard({ icon, label, value, color }: { icon: React.ReactNode, label: string, value: number, color: string }) {
  return (
    <div className="card flex items-center gap-4">
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${color}`}>
        {icon}
      </div>
      <div>
        <p className="text-slate-500 text-sm font-medium">{label}</p>
        <p className="text-2xl font-bold text-slate-900">{value}</p>
      </div>
    </div>
  );
}

function SubjectsPage({ subjects, onAdd, onDelete }: { subjects: Subject[], onAdd: (name: string, color: string) => void, onDelete: (id: string) => void }) {
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState('');
  const [newColor, setNewColor] = useState('#4F46E5');

  const colors = ['#4F46E5', '#EF4444', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899', '#06B6D4'];

  return (
    <div className="space-y-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Subjects</h1>
          <p className="text-slate-500 mt-1">Manage your academic courses and subjects.</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="btn-primary">
          <Plus size={20} />
          Add Subject
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {subjects.map(subject => (
          <div key={subject.id} className="card group hover:border-primary/30 transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${subject.color}15`, color: subject.color }}>
                <BookOpen size={20} />
              </div>
              <button 
                onClick={() => onDelete(subject.id)}
                className="opacity-0 group-hover:opacity-100 p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
              >
                <Trash2 size={18} />
              </button>
            </div>
            <h3 className="font-bold text-lg text-slate-900">{subject.name}</h3>
            <div className="mt-4 flex items-center gap-2">
              <span className="w-3 h-3 rounded-full" style={{ backgroundColor: subject.color }} />
              <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Active Course</span>
            </div>
          </div>
        ))}
        {subjects.length === 0 && !showAdd && (
          <div className="col-span-full py-20 text-center">
            <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
              <BookOpen size={40} />
            </div>
            <h3 className="text-lg font-bold text-slate-900">No subjects yet</h3>
            <p className="text-slate-500 max-w-xs mx-auto mt-2">Add your first subject to start organizing your academic tasks.</p>
            <button onClick={() => setShowAdd(true)} className="btn-primary mx-auto mt-6">
              Add Your First Subject
            </button>
          </div>
        )}
      </div>

      {/* Add Modal */}
      <AnimatePresence>
        {showAdd && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="card w-full max-w-md"
            >
              <h2 className="text-xl font-bold mb-6">Add New Subject</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Subject Name</label>
                  <input 
                    type="text" 
                    className="input-field" 
                    placeholder="e.g. Advanced Mathematics"
                    value={newName}
                    onChange={e => setNewName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Theme Color</label>
                  <div className="flex flex-wrap gap-3">
                    {colors.map(color => (
                      <button 
                        key={color}
                        onClick={() => setNewColor(color)}
                        className={`w-8 h-8 rounded-full transition-all ${newColor === color ? 'ring-2 ring-offset-2 ring-primary scale-110' : 'hover:scale-110'}`}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>
              </div>
              <div className="flex gap-3 mt-8">
                <button onClick={() => setShowAdd(false)} className="flex-1 py-2 text-slate-600 font-medium hover:bg-slate-50 rounded-xl transition-all">
                  Cancel
                </button>
                <button 
                  onClick={() => {
                    if (newName) {
                      onAdd(newName, newColor);
                      setNewName('');
                      setShowAdd(false);
                    }
                  }}
                  className="flex-1 btn-primary"
                >
                  Add Subject
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function TasksPage({ tasks, subjects, onAdd, onToggle, onDelete, onBreakdown }: { tasks: Task[], subjects: Subject[], onAdd: (t: any) => void, onToggle: (id: string) => void, onDelete: (id: string) => void, onBreakdown?: (title: string, deadline: string, priority: Priority, subjectId: string) => Promise<void> }) {
  const [showAdd, setShowAdd] = useState(false);
  const [useAI, setUseAI] = useState(false);
  const [isBreakingDown, setIsBreakingDown] = useState(false);
  const [newTask, setNewTask] = useState({
    title: '',
    subjectId: '',
    deadline: '',
    priority: Priority.MEDIUM,
    status: Status.PENDING
  });

  const getSubjectName = (id: string) => subjects.find(s => s.id === id)?.name || 'Unknown';
  const getSubjectColor = (id: string) => subjects.find(s => s.id === id)?.color || '#94a3b8';

  return (
    <div className="space-y-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Tasks & Assignments</h1>
          <p className="text-slate-500 mt-1">Keep track of your academic responsibilities.</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="btn-primary">
          <Plus size={20} />
          New Task
        </button>
      </header>

      <div className="space-y-4">
        {tasks.length > 0 ? (
          tasks.map(task => (
            <div key={task.id} className="card flex items-center gap-4 group py-4">
              <button 
                onClick={() => onToggle(task.id)}
                className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${
                  task.status === Status.COMPLETED 
                    ? 'bg-emerald-500 border-emerald-500 text-white' 
                    : 'border-slate-200 text-transparent hover:border-primary'
                }`}
              >
                <CheckCircle2 size={16} />
              </button>
              
              <div className="flex-1 min-w-0">
                <h3 className={`font-bold text-slate-900 truncate ${task.status === Status.COMPLETED ? 'line-through text-slate-400' : ''}`}>
                  {task.title}
                </h3>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ backgroundColor: `${getSubjectColor(task.subjectId)}15`, color: getSubjectColor(task.subjectId) }}>
                    {getSubjectName(task.subjectId)}
                  </span>
                  <span className="text-xs text-slate-400 flex items-center gap-1">
                    <Clock size={12} />
                    {new Date(task.deadline).toLocaleDateString()}
                  </span>
                  <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${
                    task.priority === Priority.HIGH ? 'bg-red-50 text-red-600' : 
                    task.priority === Priority.MEDIUM ? 'bg-amber-50 text-amber-600' : 'bg-blue-50 text-blue-600'
                  }`}>
                    {task.priority}
                  </span>
                </div>
              </div>

              <button 
                onClick={() => onDelete(task.id)}
                className="opacity-0 group-hover:opacity-100 p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
              >
                <Trash2 size={18} />
              </button>
            </div>
          ))
        ) : (
          <div className="py-20 text-center card">
            <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
              <CheckSquare size={40} />
            </div>
            <h3 className="text-lg font-bold text-slate-900">No tasks yet</h3>
            <p className="text-slate-500 max-w-xs mx-auto mt-2">Ready to be productive? Add your first assignment or study task.</p>
            <button onClick={() => setShowAdd(true)} className="btn-primary mx-auto mt-6">
              Add Your First Task
            </button>
          </div>
        )}
      </div>

      {/* Add Modal */}
      <AnimatePresence>
        {showAdd && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="card w-full max-w-md"
            >
              <h2 className="text-xl font-bold mb-6">New Task</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Task Title</label>
                  <input 
                    type="text" 
                    className="input-field" 
                    placeholder="e.g. Complete Lab Report"
                    value={newTask.title}
                    onChange={e => setNewTask({...newTask, title: e.target.value})}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Subject</label>
                    <select 
                      className="input-field"
                      value={newTask.subjectId}
                      onChange={e => setNewTask({...newTask, subjectId: e.target.value})}
                    >
                      <option value="">Select Subject</option>
                      {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Deadline</label>
                    <input 
                      type="date" 
                      className="input-field"
                      value={newTask.deadline}
                      onChange={e => setNewTask({...newTask, deadline: e.target.value})}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Priority</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[Priority.LOW, Priority.MEDIUM, Priority.HIGH].map(p => (
                      <button 
                        key={p}
                        onClick={() => setNewTask({...newTask, priority: p})}
                        className={`py-2 rounded-xl text-xs font-bold transition-all ${
                          newTask.priority === p 
                            ? 'bg-primary text-white' 
                            : 'bg-slate-50 text-slate-500 hover:bg-slate-100'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <div className="flex items-center mt-4">
                <label className="flex items-center gap-2 cursor-pointer select-none text-sm font-medium text-slate-700">
                  <input 
                    type="checkbox" 
                    className="rounded border-slate-300 text-primary focus:ring-primary h-4 w-4"
                    checked={useAI}
                    onChange={(e) => setUseAI(e.target.checked)}
                  />
                  <Sparkles size={16} className="text-primary" />
                  Auto breakdown with AI
                </label>
              </div>
              <div className="flex gap-3 mt-8">
                <button onClick={() => setShowAdd(false)} className="flex-1 py-2 text-slate-600 font-medium hover:bg-slate-50 rounded-xl transition-all" disabled={isBreakingDown}>
                  Cancel
                </button>
                <button 
                  onClick={async () => {
                    if (newTask.title && newTask.subjectId && newTask.deadline) {
                      if (useAI && onBreakdown) {
                        setIsBreakingDown(true);
                        try {
                          await onBreakdown(newTask.title, newTask.deadline, newTask.priority, newTask.subjectId);
                        } finally {
                          setIsBreakingDown(false);
                        }
                      } else {
                        onAdd(newTask);
                      }
                      setNewTask({ title: '', subjectId: '', deadline: '', priority: Priority.MEDIUM, status: Status.PENDING });
                      setShowAdd(false);
                      setUseAI(false);
                    }
                  }}
                  disabled={isBreakingDown}
                  className="flex-1 btn-primary flex items-center justify-center gap-2"
                >
                  {isBreakingDown ? (
                    <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Breaking Down...</>
                  ) : (
                    'Create Task'
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ProgressPage({ tasks }: { tasks: Task[] }) {
  const completed = tasks.filter(t => t.status === Status.COMPLETED).length;
  const pending = tasks.filter(t => t.status === Status.PENDING).length;
  const total = tasks.length;
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

  const priorityStats = {
    high: tasks.filter(t => t.priority === Priority.HIGH && t.status === Status.COMPLETED).length,
    highTotal: tasks.filter(t => t.priority === Priority.HIGH).length,
    medium: tasks.filter(t => t.priority === Priority.MEDIUM && t.status === Status.COMPLETED).length,
    mediumTotal: tasks.filter(t => t.priority === Priority.MEDIUM).length,
    low: tasks.filter(t => t.priority === Priority.LOW && t.status === Status.COMPLETED).length,
    lowTotal: tasks.filter(t => t.priority === Priority.LOW).length,
  };

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-bold text-slate-900">Your Progress</h1>
        <p className="text-slate-500 mt-1">Visualize your academic productivity and achievements.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Main Stats */}
        <div className="card flex flex-col items-center justify-center py-12">
          <div className="relative w-48 h-48 mb-8">
            <svg className="w-full h-full transform -rotate-90">
              <circle 
                cx="96" cy="96" r="80" 
                className="stroke-slate-100 fill-none" 
                strokeWidth="16" 
              />
              <motion.circle 
                cx="96" cy="96" r="80" 
                className="stroke-primary fill-none" 
                strokeWidth="16" 
                strokeDasharray={502.6}
                initial={{ strokeDashoffset: 502.6 }}
                animate={{ strokeDashoffset: 502.6 - (502.6 * percentage) / 100 }}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-4xl font-black text-slate-900">{percentage}%</span>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Completed</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-12 w-full max-w-xs">
            <div className="text-center">
              <p className="text-3xl font-bold text-emerald-500">{completed}</p>
              <p className="text-xs font-bold text-slate-400 uppercase">Done</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-amber-500">{pending}</p>
              <p className="text-xs font-bold text-slate-400 uppercase">Pending</p>
            </div>
          </div>
        </div>

        {/* Detailed Breakdown */}
        <div className="space-y-6">
          <section className="card">
            <h3 className="font-bold text-slate-900 mb-6">Completion by Priority</h3>
            <div className="space-y-6">
              <ProgressBar 
                label="High Priority" 
                current={priorityStats.high} 
                total={priorityStats.highTotal} 
                color="bg-red-500" 
              />
              <ProgressBar 
                label="Medium Priority" 
                current={priorityStats.medium} 
                total={priorityStats.mediumTotal} 
                color="bg-amber-500" 
              />
              <ProgressBar 
                label="Low Priority" 
                current={priorityStats.low} 
                total={priorityStats.lowTotal} 
                color="bg-blue-500" 
              />
            </div>
          </section>

          <section className="card bg-primary text-white">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
                <BarChart3 size={24} />
              </div>
              <div>
                <h3 className="font-bold text-lg">Productivity Tip</h3>
                <p className="text-white/80 text-sm mt-1">
                  Try to tackle high-priority tasks during your peak energy hours for maximum efficiency.
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function ProgressBar({ label, current, total, color }: { label: string, current: number, total: number, color: string }) {
  const percent = total > 0 ? (current / total) * 100 : 0;
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-sm">
        <span className="font-medium text-slate-700">{label}</span>
        <span className="text-slate-500">{current} / {total}</span>
      </div>
      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${percent}%` }}
          className={`h-full ${color}`}
        />
      </div>
    </div>
  );
}

function AIAssistantPage({ onChat }: { onChat: (msg: string, history: ChatMessage[]) => Promise<string> }) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'model', text: 'Hi there! I am your AI Study Assistant. What can I help you with today?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg: ChatMessage = { role: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const respText = await onChat(input, messages);
      setMessages(prev => [...prev, { role: 'model', text: respText }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'model', text: 'Sorry, I encountered an error. Please try again.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] space-y-4">
      <header>
        <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-2">
          <Sparkles className="text-primary" size={28} /> AI Assistant
        </h1>
        <p className="text-slate-500 mt-1">Ask questions, test your knowledge, or get study tips.</p>
      </header>

      <div className="flex-1 card flex flex-col overflow-hidden bg-slate-50 border border-slate-200">
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[75%] rounded-2xl p-4 ${
                msg.role === 'user' 
                  ? 'bg-primary text-white rounded-br-none' 
                  : 'bg-white border border-slate-200 text-slate-800 rounded-bl-none shadow-sm'
              }`}>
                {msg.text.split('\n').map((line, i) => (
                  <p key={i} className="min-h-[1rem]">{line}</p>
                ))}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="bg-white border border-slate-200 text-slate-800 rounded-2xl rounded-bl-none p-4 shadow-sm flex items-center gap-2">
                <div className="w-2 h-2 bg-slate-300 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-2 h-2 bg-slate-300 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-2 h-2 bg-slate-300 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          )}
        </div>

        <div className="p-4 bg-white border-t border-slate-100">
          <form onSubmit={sendMessage} className="flex items-center gap-2 relative">
            <input 
              type="text" 
              className="input-field pr-24"
              placeholder="Ask the assistant anything..."
              value={input}
              onChange={e => setInput(e.target.value)}
              disabled={loading}
            />
            <button 
              type="submit" 
              disabled={loading || !input.trim()}
              className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-1.5 bg-primary text-white rounded-lg font-medium text-sm disabled:opacity-50 transition-all hover:bg-primary/90"
            >
              Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
