export enum AppState {
  IDLE = 'IDLE',
  SCHEDULED = 'SCHEDULED',
  WARMUP = 'WARMUP', // The 1-minute voice guidance phase
  BREATHING = 'BREATHING', // The rest of the hour
  PAUSED = 'PAUSED',
  COMPLETED = 'COMPLETED'
}

export enum BreathPhase {
  INHALE = 'INHALE',
  EXHALE = 'EXHALE',
  HOLD = 'HOLD' // Not used in this specific request, but good for extensibility
}

export interface BreathConfig {
  inhaleDuration: number;
  exhaleDuration: number;
  totalDurationMinutes: number;
}