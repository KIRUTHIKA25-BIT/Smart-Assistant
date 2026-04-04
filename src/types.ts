export enum Priority {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High'
}

export enum Status {
  PENDING = 'Pending',
  COMPLETED = 'Completed'
}

export interface Subject {
  id: string;
  name: string;
  color: string;
}

export interface Task {
  id: string;
  title: string;
  subjectId: string;
  deadline: string;
  priority: Priority;
  status: Status;
}

export interface User {
  name: string;
  email: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface SmartReminder {
  id: string;
  title: string;
  message: string;
  type: 'urgent' | 'suggestion' | 'motivation';
}
