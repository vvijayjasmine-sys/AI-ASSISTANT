import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  deleteDoc
} from 'firebase/firestore';
import { db, auth } from './firebase';

export interface FirestoreUserProfile {
  id: string | number;
  uid: string;
  name: string;
  email: string;
  avatar: string;
  bio: string;
  plan: string;
  created_at?: string;
  updated_at?: string;
}

export interface FirestoreTask {
  id: number | string;
  title: string;
  description?: string;
  status: 'todo' | 'in_progress' | 'done';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  category?: string;
  due_date?: string;
  estimated_minutes?: number;
  subtasks?: Array<{ id: number | string; title: string; completed: boolean }>;
  tags?: string[];
  created_at?: string;
  updated_at?: string;
}

export interface FirestoreEvent {
  id: number | string;
  title: string;
  start_time: string;
  end_time: string;
  description?: string;
  location?: string;
  attendees?: string | string[];
  category?: string;
  is_all_day?: boolean;
  color?: string;
  reminder_minutes?: number;
  created_at?: string;
}

export interface FirestoreConversation {
  id: number | string;
  title: string;
  model: string;
  agent: string;
  is_pinned?: boolean;
  messages?: Array<{
    id?: number | string;
    role: 'user' | 'assistant' | 'system';
    content: string;
    agent?: string;
    created_at: string;
  }>;
  created_at?: string;
  updated_at?: string;
}

export interface FirestoreMemory {
  id: number | string;
  content: string;
  category: 'preference' | 'project' | 'personal' | 'workflow' | 'fact';
  importance: number;
  created_at?: string;
}

export interface FirestoreActivity {
  id: number | string;
  action: string;
  entity_type: string;
  entity_title: string;
  timestamp: string;
  details?: string;
}

class FirestoreService {
  private getCurrentUid(): string {
    if (auth.currentUser) {
      return auth.currentUser.uid;
    }
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('perassist_firebase_uid');
      if (stored) return stored;
    }
    return 'user_default';
  }

  private getLocalCache<T>(key: string): T[] {
    if (typeof window === 'undefined') return [];
    try {
      const data = localStorage.getItem(`chatvj_cache_${this.getCurrentUid()}_${key}`);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  private setLocalCache<T>(key: string, items: T[]): void {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(`chatvj_cache_${this.getCurrentUid()}_${key}`, JSON.stringify(items));
    } catch {}
  }

  // --- USER PROFILE ---
  async syncUserProfile(profile: Partial<FirestoreUserProfile> & { uid: string }): Promise<FirestoreUserProfile> {
    const now = new Date().toISOString();
    const fullUser: FirestoreUserProfile = {
      id: profile.uid,
      uid: profile.uid,
      name: profile.name || 'ChatVJ Explorer',
      email: profile.email || '',
      avatar: profile.avatar || '/chatvj-avatar.png',
      bio: profile.bio || 'AI SaaS Architect & Productivity Enthusiast',
      plan: profile.plan || 'Pro Plan',
      created_at: now,
      updated_at: now
    };

    if (typeof window !== 'undefined') {
      localStorage.setItem(`chatvj_user_${profile.uid}`, JSON.stringify(fullUser));
    }

    try {
      const userRef = doc(db, 'users', profile.uid);
      await setDoc(userRef, fullUser, { merge: true });
    } catch {
      // Graceful fallback to local cache
    }

    return fullUser;
  }

  async getUserProfile(uid?: string): Promise<FirestoreUserProfile | null> {
    const targetUid = uid || this.getCurrentUid();

    // Check local cache first
    if (typeof window !== 'undefined') {
      const cached = localStorage.getItem(`chatvj_user_${targetUid}`);
      if (cached) {
        try {
          return JSON.parse(cached);
        } catch {}
      }
    }

    try {
      const userRef = doc(db, 'users', targetUid);
      const snapshot = await getDoc(userRef);
      if (snapshot.exists()) {
        const data = snapshot.data() as FirestoreUserProfile;
        if (typeof window !== 'undefined') {
          localStorage.setItem(`chatvj_user_${targetUid}`, JSON.stringify(data));
        }
        return data;
      }
    } catch {
      // Graceful fallback
    }

    return null;
  }

  // --- TASKS ---
  async getTasks(uid?: string): Promise<FirestoreTask[]> {
    const targetUid = uid || this.getCurrentUid();

    try {
      const tasksRef = collection(db, 'users', targetUid, 'tasks');
      const snapshot = await getDocs(tasksRef);
      const tasks: FirestoreTask[] = [];
      snapshot.forEach(docSnap => {
        tasks.push({ ...(docSnap.data() as FirestoreTask), id: docSnap.id });
      });
      if (tasks.length > 0) {
        this.setLocalCache('tasks', tasks);
        return tasks.sort((a, b) => (b.created_at || '').localeCompare(a.created_at || ''));
      }
    } catch {
      // Fallback
    }

    return this.getLocalCache<FirestoreTask>('tasks');
  }

  async saveTask(task: Partial<FirestoreTask>, uid?: string): Promise<FirestoreTask> {
    const targetUid = uid || this.getCurrentUid();
    const taskId = String(task.id || Date.now());
    const now = new Date().toISOString();

    const fullTask: FirestoreTask = {
      id: taskId,
      title: task.title || 'Untitled Task',
      description: task.description || '',
      status: task.status || 'todo',
      priority: task.priority || 'medium',
      category: task.category || 'General',
      due_date: task.due_date || '',
      estimated_minutes: task.estimated_minutes || 30,
      subtasks: task.subtasks || [],
      tags: task.tags || [],
      created_at: task.created_at || now,
      updated_at: now
    };

    // Update local cache
    const current = this.getLocalCache<FirestoreTask>('tasks');
    const filtered = current.filter(t => String(t.id) !== taskId);
    this.setLocalCache('tasks', [fullTask, ...filtered]);

    try {
      const taskRef = doc(db, 'users', targetUid, 'tasks', taskId);
      await setDoc(taskRef, fullTask, { merge: true });
    } catch {
      // Fallback
    }

    return fullTask;
  }

  async updateTask(taskId: string | number, updates: Partial<FirestoreTask>, uid?: string): Promise<FirestoreTask | null> {
    const targetUid = uid || this.getCurrentUid();
    const idStr = String(taskId);
    const now = new Date().toISOString();

    const current = this.getLocalCache<FirestoreTask>('tasks');
    let updatedTask: FirestoreTask | null = null;

    const newTasks = current.map(t => {
      if (String(t.id) === idStr) {
        updatedTask = { ...t, ...updates, updated_at: now };
        return updatedTask;
      }
      return t;
    });

    if (updatedTask) {
      this.setLocalCache('tasks', newTasks);
    }

    try {
      const taskRef = doc(db, 'users', targetUid, 'tasks', idStr);
      await setDoc(taskRef, { ...updates, updated_at: now }, { merge: true });
    } catch {
      // Fallback
    }

    return updatedTask;
  }

  async deleteTask(taskId: string | number, uid?: string): Promise<boolean> {
    const targetUid = uid || this.getCurrentUid();
    const idStr = String(taskId);

    const current = this.getLocalCache<FirestoreTask>('tasks');
    this.setLocalCache('tasks', current.filter(t => String(t.id) !== idStr));

    try {
      const taskRef = doc(db, 'users', targetUid, 'tasks', idStr);
      await deleteDoc(taskRef);
    } catch {
      // Fallback
    }
    return true;
  }

  // --- CALENDAR EVENTS ---
  async getEvents(uid?: string): Promise<FirestoreEvent[]> {
    const targetUid = uid || this.getCurrentUid();

    try {
      const eventsRef = collection(db, 'users', targetUid, 'events');
      const snapshot = await getDocs(eventsRef);
      const events: FirestoreEvent[] = [];
      snapshot.forEach(docSnap => {
        events.push({ ...(docSnap.data() as FirestoreEvent), id: docSnap.id });
      });
      if (events.length > 0) {
        this.setLocalCache('events', events);
        return events.sort((a, b) => a.start_time.localeCompare(b.start_time));
      }
    } catch {
      // Fallback
    }

    return this.getLocalCache<FirestoreEvent>('events');
  }

  async saveEvent(event: Partial<FirestoreEvent>, uid?: string): Promise<FirestoreEvent> {
    const targetUid = uid || this.getCurrentUid();
    const eventId = String(event.id || Date.now());
    const now = new Date().toISOString();

    const fullEvent: FirestoreEvent = {
      id: eventId,
      title: event.title || 'Untitled Event',
      start_time: event.start_time || now,
      end_time: event.end_time || new Date(Date.now() + 3600000).toISOString(),
      description: event.description || '',
      location: event.location || 'ChatVJ Virtual Room',
      attendees: event.attendees || '',
      category: event.category || 'work',
      is_all_day: event.is_all_day || false,
      color: event.color || '#3B82F6',
      reminder_minutes: event.reminder_minutes || 15,
      created_at: event.created_at || now
    };

    const current = this.getLocalCache<FirestoreEvent>('events');
    const filtered = current.filter(e => String(e.id) !== eventId);
    this.setLocalCache('events', [fullEvent, ...filtered]);

    try {
      const eventRef = doc(db, 'users', targetUid, 'events', eventId);
      await setDoc(eventRef, fullEvent, { merge: true });
    } catch {
      // Fallback
    }

    return fullEvent;
  }

  async updateEvent(eventId: string | number, updates: Partial<FirestoreEvent>, uid?: string): Promise<FirestoreEvent | null> {
    const targetUid = uid || this.getCurrentUid();
    const idStr = String(eventId);

    const current = this.getLocalCache<FirestoreEvent>('events');
    let updatedEvent: FirestoreEvent | null = null;

    const newEvents = current.map(e => {
      if (String(e.id) === idStr) {
        updatedEvent = { ...e, ...updates };
        return updatedEvent;
      }
      return e;
    });

    if (updatedEvent) {
      this.setLocalCache('events', newEvents);
    }

    try {
      const eventRef = doc(db, 'users', targetUid, 'events', idStr);
      await setDoc(eventRef, updates, { merge: true });
    } catch {
      // Fallback
    }

    return updatedEvent;
  }

  async deleteEvent(eventId: string | number, uid?: string): Promise<boolean> {
    const targetUid = uid || this.getCurrentUid();
    const idStr = String(eventId);

    const current = this.getLocalCache<FirestoreEvent>('events');
    this.setLocalCache('events', current.filter(e => String(e.id) !== idStr));

    try {
      const eventRef = doc(db, 'users', targetUid, 'events', idStr);
      await deleteDoc(eventRef);
    } catch {
      // Fallback
    }
    return true;
  }

  // --- CONVERSATIONS & CHAT ---
  async getConversations(uid?: string): Promise<FirestoreConversation[]> {
    const targetUid = uid || this.getCurrentUid();

    try {
      const convRef = collection(db, 'users', targetUid, 'conversations');
      const snapshot = await getDocs(convRef);
      const list: FirestoreConversation[] = [];
      snapshot.forEach(docSnap => {
        list.push({ ...(docSnap.data() as FirestoreConversation), id: docSnap.id });
      });
      if (list.length > 0) {
        this.setLocalCache('conversations', list);
        return list.sort((a, b) => (b.updated_at || b.created_at || '').localeCompare(a.updated_at || a.created_at || ''));
      }
    } catch {
      // Fallback
    }

    return this.getLocalCache<FirestoreConversation>('conversations');
  }

  async getConversation(convId: string | number, uid?: string): Promise<FirestoreConversation | null> {
    const targetUid = uid || this.getCurrentUid();
    const idStr = String(convId);

    const localList = this.getLocalCache<FirestoreConversation>('conversations');
    const localFound = localList.find(c => String(c.id) === idStr);
    if (localFound) return localFound;

    try {
      const convRef = doc(db, 'users', targetUid, 'conversations', idStr);
      const snap = await getDoc(convRef);
      if (snap.exists()) {
        return { ...(snap.data() as FirestoreConversation), id: snap.id };
      }
    } catch {
      // Fallback
    }

    return null;
  }

  async saveConversation(conv: Partial<FirestoreConversation>, uid?: string): Promise<FirestoreConversation> {
    const targetUid = uid || this.getCurrentUid();
    const convId = String(conv.id || Date.now());
    const now = new Date().toISOString();

    const fullConv: FirestoreConversation = {
      id: convId,
      title: conv.title || 'New Chat Thread',
      model: conv.model || 'gemini-1.5-flash',
      agent: conv.agent || 'orchestrator',
      is_pinned: conv.is_pinned || false,
      messages: conv.messages || [],
      created_at: conv.created_at || now,
      updated_at: now
    };

    const current = this.getLocalCache<FirestoreConversation>('conversations');
    const filtered = current.filter(c => String(c.id) !== convId);
    this.setLocalCache('conversations', [fullConv, ...filtered]);

    try {
      const convRef = doc(db, 'users', targetUid, 'conversations', convId);
      await setDoc(convRef, fullConv, { merge: true });
    } catch {
      // Fallback
    }

    return fullConv;
  }

  async appendMessageToConversation(
    convId: string | number,
    message: { role: 'user' | 'assistant' | 'system'; content: string; agent?: string },
    uid?: string
  ): Promise<FirestoreConversation> {
    const targetUid = uid || this.getCurrentUid();
    const idStr = String(convId);
    const now = new Date().toISOString();

    const msgObj = {
      id: Date.now(),
      ...message,
      created_at: now
    };

    const current = this.getLocalCache<FirestoreConversation>('conversations');
    let targetConv = current.find(c => String(c.id) === idStr);

    if (targetConv) {
      targetConv = {
        ...targetConv,
        messages: [...(targetConv.messages || []), msgObj],
        updated_at: now
      };
      const filtered = current.filter(c => String(c.id) !== idStr);
      this.setLocalCache('conversations', [targetConv, ...filtered]);
    } else {
      targetConv = {
        id: idStr,
        title: message.content.slice(0, 30) + '...',
        model: 'gemini-1.5-flash',
        agent: message.agent || 'orchestrator',
        messages: [msgObj],
        created_at: now,
        updated_at: now
      };
      this.setLocalCache('conversations', [targetConv, ...current]);
    }

    try {
      const convRef = doc(db, 'users', targetUid, 'conversations', idStr);
      await setDoc(convRef, targetConv, { merge: true });
    } catch {
      // Fallback
    }

    return targetConv;
  }

  async deleteConversation(convId: string | number, uid?: string): Promise<boolean> {
    const targetUid = uid || this.getCurrentUid();
    const idStr = String(convId);

    const current = this.getLocalCache<FirestoreConversation>('conversations');
    this.setLocalCache('conversations', current.filter(c => String(c.id) !== idStr));

    try {
      const convRef = doc(db, 'users', targetUid, 'conversations', idStr);
      await deleteDoc(convRef);
    } catch {
      // Fallback
    }
    return true;
  }

  // --- MEMORIES ---
  async getMemories(uid?: string): Promise<FirestoreMemory[]> {
    const targetUid = uid || this.getCurrentUid();

    try {
      const memRef = collection(db, 'users', targetUid, 'memories');
      const snapshot = await getDocs(memRef);
      const list: FirestoreMemory[] = [];
      snapshot.forEach(docSnap => {
        list.push({ ...(docSnap.data() as FirestoreMemory), id: docSnap.id });
      });
      if (list.length > 0) {
        this.setLocalCache('memories', list);
        return list.sort((a, b) => (b.created_at || '').localeCompare(a.created_at || ''));
      }
    } catch {
      // Fallback
    }

    return this.getLocalCache<FirestoreMemory>('memories');
  }

  async saveMemory(mem: Partial<FirestoreMemory>, uid?: string): Promise<FirestoreMemory> {
    const targetUid = uid || this.getCurrentUid();
    const memId = String(mem.id || Date.now());
    const now = new Date().toISOString();

    const fullMem: FirestoreMemory = {
      id: memId,
      content: mem.content || '',
      category: mem.category || 'preference',
      importance: mem.importance || 3,
      created_at: mem.created_at || now
    };

    const current = this.getLocalCache<FirestoreMemory>('memories');
    const filtered = current.filter(m => String(m.id) !== memId);
    this.setLocalCache('memories', [fullMem, ...filtered]);

    try {
      const memRef = doc(db, 'users', targetUid, 'memories', memId);
      await setDoc(memRef, fullMem, { merge: true });
    } catch {
      // Fallback
    }

    return fullMem;
  }

  async deleteMemory(memId: string | number, uid?: string): Promise<boolean> {
    const targetUid = uid || this.getCurrentUid();
    const idStr = String(memId);

    const current = this.getLocalCache<FirestoreMemory>('memories');
    this.setLocalCache('memories', current.filter(m => String(m.id) !== idStr));

    try {
      const memRef = doc(db, 'users', targetUid, 'memories', idStr);
      await deleteDoc(memRef);
    } catch {
      // Fallback
    }
    return true;
  }

  // --- GAME SCORES & STATS ---
  async saveGameScore(gameType: string, score: number, details?: any, uid?: string) {
    const targetUid = uid || this.getCurrentUid();
    const now = new Date().toISOString();

    const statsKey = `chatvj_game_stats_${targetUid}`;
    let currentStats: any = { total_games: 0, total_points: 0, high_scores: {} };
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem(statsKey);
        if (stored) currentStats = JSON.parse(stored);
      } catch {}
    }

    const newTotalGames = (currentStats.total_games || 0) + 1;
    const newTotalPoints = (currentStats.total_points || 0) + score;
    const highScores = currentStats.high_scores || {};
    if (!highScores[gameType] || score > highScores[gameType]) {
      highScores[gameType] = score;
    }

    const updatedStats = {
      total_games: newTotalGames,
      total_points: newTotalPoints,
      high_scores: highScores,
      last_played: now
    };

    if (typeof window !== 'undefined') {
      localStorage.setItem(statsKey, JSON.stringify(updatedStats));
    }

    try {
      const scoreId = `${gameType}_${Date.now()}`;
      const scoreRef = doc(db, 'users', targetUid, 'game_scores', scoreId);
      await setDoc(scoreRef, { game_type: gameType, score, details: details || {}, played_at: now });

      const statsRef = doc(db, 'users', targetUid, 'meta', 'game_stats');
      await setDoc(statsRef, updatedStats, { merge: true });
    } catch {
      // Fallback
    }

    return updatedStats;
  }

  async getGameStats(uid?: string) {
    const targetUid = uid || this.getCurrentUid();
    const statsKey = `chatvj_game_stats_${targetUid}`;
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem(statsKey);
        if (stored) return JSON.parse(stored);
      } catch {}
    }

    try {
      const statsRef = doc(db, 'users', targetUid, 'meta', 'game_stats');
      const statsSnap = await getDoc(statsRef);
      if (statsSnap.exists()) {
        return statsSnap.data();
      }
    } catch {}

    return { total_games: 0, total_points: 0, high_scores: {} };
  }

  // --- ACTIVITIES LOG ---
  async logActivity(action: string, entityType: string, entityTitle: string, details?: string, uid?: string) {
    const targetUid = uid || this.getCurrentUid();
    const actId = String(Date.now());

    const activity: FirestoreActivity = {
      id: actId,
      action,
      entity_type: entityType,
      entity_title: entityTitle,
      timestamp: new Date().toISOString(),
      details: details || ''
    };

    const current = this.getLocalCache<FirestoreActivity>('activities');
    this.setLocalCache('activities', [activity, ...current.slice(0, 49)]);

    try {
      const actRef = doc(db, 'users', targetUid, 'activities', actId);
      await setDoc(actRef, activity);
    } catch {}

    return activity;
  }

  async getActivities(uid?: string): Promise<FirestoreActivity[]> {
    const targetUid = uid || this.getCurrentUid();

    try {
      const actRef = collection(db, 'users', targetUid, 'activities');
      const snapshot = await getDocs(actRef);
      const list: FirestoreActivity[] = [];
      snapshot.forEach(docSnap => {
        list.push({ ...(docSnap.data() as FirestoreActivity), id: docSnap.id });
      });
      if (list.length > 0) {
        this.setLocalCache('activities', list);
        return list.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
      }
    } catch {}

    return this.getLocalCache<FirestoreActivity>('activities');
  }
}

export const firestoreService = new FirestoreService();
