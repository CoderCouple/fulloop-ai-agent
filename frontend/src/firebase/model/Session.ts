export interface Mode {
  isStarted: boolean;
  time: number;
}

export interface Event {
  name: string;
  type: string;
  details: string;
  timestamp: string;
}

export interface Session {
  sessionId: string;
  userId: string;
  sessionStartTime: Date | string;
  sessionEndTime: Date | string;
  modes: {
    problemUnderstanding: Mode;
    problemSolving: Mode;
    coding: Mode;
    debugging: Mode;
    evaluating: Mode;
  };
  events: Event[];
}
