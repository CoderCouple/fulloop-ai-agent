import { Code2, FileText, GraduationCap, MessagesSquare, Network, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/** Borrowed brand assets (preptor-react-frontend/public/assets). */
export const assets = {
  logo: "/assets/fulloop_favicon.svg", // purple Fulloop mark (logo.svg embeds the old red Prepto mark)
  logoFull: "/assets/fulloop_final_logo.png",
  footerLogo: "/assets/final_footer_logo.png",
  avatar: "/assets/canidatePfp.jpg",
  icons: {
    coding: "/assets/Icons/LaptopIcon.png",
    system_design: "/assets/Icons/SystemDesignIcon.png",
    resume_jd: "/assets/Icons/DocIcon.png",
    conversation: "/assets/Icons/ConversationIcon.png",
  },
  screenshots: {
    coding: "/assets/LandingPage/CodingInterviewScreenshot.png",
    tech: "/assets/LandingPage/TechScreeningScreenshot.png",
    evaluation: "/assets/LandingPage/CandidateEvaluationScreenshot.png",
    dashboard: "/assets/Dashboard.png",
  },
  metrics: {
    bugs: "/assets/feedback/parameter_cards/bugs.svg",
    complexity: "/assets/feedback/parameter_cards/complexity.svg",
    difficulty: "/assets/feedback/parameter_cards/difficulty.svg",
    efficiency: "/assets/feedback/parameter_cards/efficiency.svg",
    tier: "/assets/feedback/parameter_cards/tier.svg",
    time: "/assets/feedback/parameter_cards/time.svg",
  },
} as const;

export interface Persona {
  key: string;
  name: string;
  role: string;
  /** Interview-type label shown on the marketing pages instead of the persona name. */
  title: string;
  round: string;
  skills: [string, string, string];
  blurb: string;
  icon: string;
}

/**
 * One AI interviewer per round, plus the Practice-mode coach. Shown by interview type (title + icon).
 * The keys and names stay internal: the server uses the key to pick each interviewer's voice.
 */
export const personas = {
  chip: {
    key: "chip",
    name: "Chip",
    title: "Coding interviewer",
    role: "Coding interviewer",
    round: "Coding",
    skills: ["MAANG-level questions", "Algorithm optimization", "Problem solving"],
    blurb: "Runs a real coding round: clarify, approach, code, test and optimize, with follow-ups on complexity and edge cases.",
    icon: "/assets/Icons/LaptopIcon.png",
  },
  cherry: {
    key: "cherry",
    name: "Cherry",
    title: "System design interviewer",
    role: "System design interviewer",
    round: "System design",
    skills: ["System architecture", "Scalability", "Distributed systems"],
    blurb: "Takes you from requirements and estimates to architecture, then pushes on bottlenecks, failures and trade-offs.",
    icon: "/assets/Icons/SystemDesignIcon.png",
  },
  olive: {
    key: "olive",
    name: "Olive",
    title: "Tech screen interviewer",
    role: "Tech screen interviewer",
    round: "Resume & JD",
    skills: ["Subject-matter expertise", "Resume authenticity", "Communication"],
    blurb: "Screens you like a hiring panel would: deep questions on your own projects and the skills the job description asks for.",
    icon: "/assets/Icons/ConversationIcon.png",
  },
  poppy: {
    key: "poppy",
    name: "Poppy",
    title: "Resume reviewer",
    role: "Resume reviewer",
    round: "Resume review",
    skills: ["Job relevance", "Skills relevance", "Work experience"],
    blurb: "Reviews your resume against the role and scores relevance, skills and experience before your screening round.",
    icon: "/assets/Icons/DocIcon.png",
  },
  berry: {
    key: "berry",
    name: "Berry",
    title: "Practice coach",
    role: "Coach",
    round: "Practice mode",
    skills: ["Live feedback", "Gaps to cover", "Next-step tips"],
    blurb: "In Practice mode, the coach helps you after every answer with what you covered, what you missed and one tip to improve.",
    icon: "/assets/LandingPage/ProductModeIcon.png",
  },
} as const satisfies Record<string, Persona>;
export type PersonaKey = keyof typeof personas;

export const interviewerFor = (interviewType: string): (typeof personas)[PersonaKey] =>
  personas[interviewType === "system_design" ? "cherry" : interviewType === "resume_jd" ? "olive" : "chip"];
export const coachPersona = personas.berry;
export const resumeReviewPersona = personas.poppy;

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 font-semibold", className)}>
      <img src={assets.logo} alt="" className="size-7" width={28} height={28} />
      <span className="text-[17px] tracking-tight">
        Full<span className="text-brand">oop</span>
        <span className="ml-1 text-muted-foreground font-medium">Interview</span>
      </span>
    </span>
  );
}


const TYPE_ICONS: Record<PersonaKey, LucideIcon> = {
  chip: Code2,
  cherry: Network,
  olive: MessagesSquare,
  poppy: FileText,
  berry: GraduationCap,
};

/** Interview-type icon in a brand circle (stands in for the interviewer everywhere). */
export function TypeIcon({ type, className }: { type: PersonaKey; className?: string }) {
  const Icon = TYPE_ICONS[type];
  return (
    <span aria-hidden className={cn("flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand", className)}>
      <Icon className="size-[55%]" />
    </span>
  );
}
