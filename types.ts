
export interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
  relation: string;
}

export interface AudioRecording {
  id: string;
  timestamp: Date;
  duration: number; // in seconds
  blob: Blob;
  url: string;
}

export interface SafetyLog {
  id: string;
  timestamp: Date;
  type: 'SOS' | 'CHECK_IN' | 'VOICE_ALERT';
  location: { lat: number; lng: number };
  details: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'danger';
  timestamp: Date;
  isRead: boolean;
}

export enum SafetyStatus {
  SAFE = 'SAFE',
  CAUTION = 'CAUTION',
  DANGER = 'DANGER'
}
