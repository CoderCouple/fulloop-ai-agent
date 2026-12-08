// OctoDraw diagram-as-code starters for system design rounds (syntax from the user's
// octodraw-playground examples; open-source icons only).

export interface DiagramTemplate {
  id: string;
  label: string;
  description: string;
  source: string;
}

/** Default skeleton shown in a fresh code board. */
export const STARTER_SOURCE = `title My design
direction right

// Edit the code: the diagram on the right updates as you type.
// Nodes: Name [icon: server]   Groups: Name { ... }   Edges: A > B: label
Client [icon: user]
API gateway [icon: shield, color: purple]

Backend [color: blue] {
  App service [icon: server]
  Worker [icon: cpu]
}

Cache [icon: redis, color: red]
Database [icon: postgres, shape: cylinder]
Queue [icon: kafka, color: orange]

Client > API gateway: HTTPS
API gateway > App service
App service <> Cache: read-through
App service > Database
App service --> Queue: events
Queue > Worker
`;

export const DIAGRAM_TEMPLATES: DiagramTemplate[] = [
  {
    id: "starter",
    label: "Blank skeleton",
    description: "Client, gateway, service, cache, database and queue",
    source: STARTER_SOURCE,
  },
  {
    id: "url-shortener",
    label: "URL shortener",
    description: "Read-heavy service with cache and key generation",
    source: `title URL shortener
direction right

User [icon: user]
Load balancer [icon: layers]

Service [color: blue] {
  Write API [icon: server, description: POST /links]
  Read API [icon: server, description: GET /:code]
  Key generator [icon: key]
}

Cache [icon: redis, color: red, description: hot codes]
Links DB [icon: database, shape: cylinder, description: code -> URL]
Analytics queue [icon: kafka, color: orange]

User > Load balancer
Load balancer > Write API, Read API
Write API > Key generator: next code
Write API > Links DB
Read API <> Cache: lookup
Read API > Links DB: on miss
Read API --> Analytics queue: click events
`,
  },
  {
    id: "chat",
    label: "Chat system",
    description: "WebSocket gateway, fan-out and message storage",
    source: `title Chat system
direction right

Sender [icon: mobile]
Receiver [icon: mobile]

Realtime [color: purple] {
  WebSocket gateway [icon: globe]
  Presence service [icon: bell]
}

Messaging [color: blue] {
  Message service [icon: server]
  Fan-out worker [icon: cpu]
}

Messages DB [icon: database, shape: cylinder]
Event bus [icon: kafka, color: orange]
Push notifications [icon: send]

Sender > WebSocket gateway: send
WebSocket gateway > Message service
Message service > Messages DB: persist
Message service --> Event bus: MessageSent
Event bus > Fan-out worker
Fan-out worker > WebSocket gateway: deliver
WebSocket gateway > Receiver
Fan-out worker > Push notifications: offline users
Presence service <> WebSocket gateway
`,
  },
  {
    id: "news-feed",
    label: "News feed",
    description: "Post writes, fan-out on write and a feed cache",
    source: `title News feed
direction down

User [icon: user]
API [icon: server, color: purple]

Write path [color: blue] {
  Post service [icon: server]
  Fan-out service [icon: cpu]
}

Read path [color: green] {
  Feed service [icon: list]
  Feed cache [icon: redis, color: red]
}

Posts DB [icon: database, shape: cylinder]
Social graph [icon: users]
Media storage [icon: image]

User > API
API > Post service: create post
Post service > Posts DB
Post service > Media storage: uploads
Post service --> Fan-out service: PostCreated
Fan-out service > Social graph: followers
Fan-out service > Feed cache: push to feeds
API > Feed service: get feed
Feed service <> Feed cache
`,
  },
];

export const templateById = (id: string) => DIAGRAM_TEMPLATES.find((t) => t.id === id);
