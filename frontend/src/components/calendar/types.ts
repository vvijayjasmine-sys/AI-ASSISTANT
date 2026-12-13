export type ViewMode = 'month' | 'week' | 'day' | 'agenda';

export interface CalendarEvent {
  id: string | number;
  title: string;
  description?: string;
  start_time: string; // ISO String (e.g. 2026-08-21T14:00:00)
  end_time: string;   // ISO String (e.g. 2026-08-21T15:00:00)
  is_all_day?: boolean;
  all_day?: boolean;
  color?: string;
  location?: string;
  attendees?: string | string[];
  category?: string;
  reminder_minutes?: number;
  recurrence?: string;
  created_at?: string;
  ai_agenda?: string;
  meeting_url?: string;
}

export interface FreeSlot {
  date: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  label: string;
}

export interface CalendarCategory {
  id: string;
  name: string;
  color: string;
  bgLight: string;
  iconName: string;
}

export const CATEGORIES: Record<string, CalendarCategory> = {
  work: {
    id: 'work',
    name: 'Work & Projects',
    color: '#7C3AED',
    bgLight: 'rgba(124, 58, 237, 0.12)',
    iconName: 'Briefcase'
  },
  meeting: {
    id: 'meeting',
    name: 'Team Meetings',
    color: '#3B82F6',
    bgLight: 'rgba(59, 130, 246, 0.12)',
    iconName: 'Users'
  },
  standup: {
    id: 'standup',
    name: 'Daily Standup',
    color: '#10B981',
    bgLight: 'rgba(16, 185, 129, 0.12)',
    iconName: 'Activity'
  },
  review: {
    id: 'review',
    name: 'Design & Code Review',
    color: '#EC4899',
    bgLight: 'rgba(236, 72, 153, 0.12)',
    iconName: 'Sparkles'
  },
  urgent: {
    id: 'urgent',
    name: 'Urgent / Priority',
    color: '#EF4444',
    bgLight: 'rgba(239, 68, 68, 0.12)',
    iconName: 'AlertCircle'
  },
  personal: {
    id: 'personal',
    name: 'Personal & Health',
    color: '#F59E0B',
    bgLight: 'rgba(245, 158, 11, 0.12)',
    iconName: 'Smile'
  },
  focus: {
    id: 'focus',
    name: 'Deep Focus Block',
    color: '#06B6D4',
    bgLight: 'rgba(6, 182, 212, 0.12)',
    iconName: 'Clock'
  }
};

export const COLOR_PALETTE = [
  '#7C3AED', // Enterprise Purple
  '#3B82F6', // Tech Blue
  '#06B6D4', // Cyan
  '#10B981', // Emerald
  '#F59E0B', // Amber
  '#EC4899', // Pink
  '#8B5CF6', // Violet
  '#EF4444'  // Rose
];
