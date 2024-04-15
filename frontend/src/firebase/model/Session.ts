export interface Mode {
  name: string;
  time: string;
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
  modes: Mode []
  events: Event[];
}
