import { useState, useEffect, useCallback } from 'react';
import { Subject, Task, User, Status, Priority, ChatMessage } from './types';

export const useApi = () => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('sapa_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchSubjects = useCallback(async (userId: string) => {
    const res = await fetch(`/api/subjects?userId=${userId}`);
    const data = await res.json();
    setSubjects(data);
  }, []);

  const fetchTasks = useCallback(async (userId: string) => {
    const res = await fetch(`/api/tasks?userId=${userId}`);
    const data = await res.json();
    setTasks(data);
  }, []);

  useEffect(() => {
    if (user && (user as any).id) {
      fetchSubjects((user as any).id);
      fetchTasks((user as any).id);
    }
  }, [user, fetchSubjects, fetchTasks]);

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      if (res.ok) {
        const userData = await res.json();
        setUser(userData);
        localStorage.setItem('sapa_user', JSON.stringify(userData));
        return { success: true };
      }
      return { success: false, error: 'Invalid credentials' };
    } finally {
      setLoading(false);
    }
  };

  const register = async (name: string, email: string, password: string) => {
    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password })
      });
      if (res.ok) {
        const userData = await res.json();
        setUser(userData);
        localStorage.setItem('sapa_user', JSON.stringify(userData));
        return { success: true };
      }
      return { success: false, error: 'Email already exists' };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('sapa_user');
    setSubjects([]);
    setTasks([]);
  };

  const addSubject = async (name: string, color: string) => {
    if (!user || !(user as any).id) return;
    const id = crypto.randomUUID();
    const userId = (user as any).id;
    await fetch('/api/subjects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, userId, name, color })
    });
    fetchSubjects(userId);
  };

  const deleteSubject = async (id: string) => {
    if (!user || !(user as any).id) return;
    const userId = (user as any).id;
    await fetch(`/api/subjects/${id}?userId=${userId}`, { method: 'DELETE' });
    fetchSubjects(userId);
    fetchTasks(userId);
  };

  const addTask = async (task: Omit<Task, 'id'>) => {
    if (!user || !(user as any).id) return;
    const id = crypto.randomUUID();
    const userId = (user as any).id;
    await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...task, id, userId })
    });
    fetchTasks(userId);
  };

  const toggleTaskStatus = async (id: string) => {
    if (!user || !(user as any).id) return;
    const userId = (user as any).id;
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    const newStatus = task.status === Status.COMPLETED ? Status.PENDING : Status.COMPLETED;
    await fetch(`/api/tasks/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus, userId })
    });
    fetchTasks(userId);
  };

  const deleteTask = async (id: string) => {
    if (!user || !(user as any).id) return;
    const userId = (user as any).id;
    await fetch(`/api/tasks/${id}?userId=${userId}`, { method: 'DELETE' });
    fetchTasks(userId);
  };

  const chatWithAssistant = async (message: string, history: ChatMessage[]) => {
    const res = await fetch('/api/ai/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, history })
    });
    if (!res.ok) throw new Error('Failed to get response');
    const data = await res.json();
    return data.text;
  };

  const breakdownTask = async (title: string, deadline: string, priority: Priority, subjectId: string) => {
    if (!user || !(user as any).id) return;
    const userId = (user as any).id;
    const res = await fetch('/api/ai/breakdown', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, deadline })
    });
    if (!res.ok) throw new Error('Failed to breakdown task');
    const subtasks = await res.json();

    for (const subtask of subtasks) {
      await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: crypto.randomUUID(),
          userId,
          subjectId,
          title: subtask.title,
          deadline: subtask.deadline || deadline,
          priority,
          status: Status.PENDING
        })
      });
    }
    fetchTasks(userId);
  };

  const generateSmartReminders = async (pendingTasks: Task[]) => {
    if (!user || !(user as any).id) return [];
    try {
      const res = await fetch('/api/ai/reminders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tasks: pendingTasks })
      });
      if (!res.ok) throw new Error('Failed to generate reminders');
      const hints = await res.json();
      return hints;
    } catch (e) {
      console.error(e);
      return [];
    }
  };

  return {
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
  };
};
