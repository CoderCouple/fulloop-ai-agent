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
  loopers: {
    chip: "/assets/Loopers/LooperChip.png",
    berry: "/assets/Loopers/LooperBerry.png",
    cherry: "/assets/Loopers/LooperCherry.png",
    olive: "/assets/Loopers/LooperOlive.png",
    poppy: "/assets/Loopers/LooperPoppy.png",
  },
  screenshots: {
    coding: "/assets/LandingPage/CodingInterviewScreenshot.png",
    tech: "/assets/LandingPage/TechScreeningScreenshot.png",
    resume: "/assets/LandingPage/ResumeReviewScreenshot.png",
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

export type LooperName = keyof typeof assets.loopers;

export interface Persona {
  key: string;
  name: string;
  role: string;
  round: string;
  skills: [string, string, string];
  blurb: string;
  icon: string;
  src: string;
}

/**
 * The Loopers: Fulloop's AI interviewer personas (from the Fulloop landing page). One per round,
 * plus Berry as the Practice-mode coach. Images are 512px copies of /assets/Loopers.
 */
export const personas = {
  chip: {
    key: "chip",
    name: "Chip",
    role: "Coding interview Looper",
    round: "Coding",
    skills: ["MAANG-level questions", "Algorithm optimization", "Problem solving"],
    blurb: "Runs a real coding round: clarify, approach, code, test and optimize, with follow-ups on complexity and edge cases.",
    icon: "/assets/Icons/LaptopIcon.png",
    src: "/assets/marketing/loopers/chip.png",
  },
  cherry: {
    key: "cherry",
    name: "Cherry",
    role: "System design Looper",
    round: "System design",
    skills: ["System architecture", "Scalability", "Distributed systems"],
    blurb: "Takes you from requirements and estimates to architecture, then pushes on bottlenecks, failures and trade-offs.",
    icon: "/assets/Icons/SystemDesignIcon.png",
    src: "/assets/marketing/loopers/cherry.png",
  },
  olive: {
    key: "olive",
    name: "Olive",
    role: "Tech screening Looper",
    round: "Resume & JD",
    skills: ["Subject-matter expertise", "Resume authenticity", "Communication"],
    blurb: "Screens you like a hiring panel would: deep questions on your own projects and the skills the job description asks for.",
    icon: "/assets/Icons/ConversationIcon.png",
    src: "/assets/marketing/loopers/olive.png",
  },
  poppy: {
    key: "poppy",
    name: "Poppy",
    role: "Resume review Looper",
    round: "Resume review",
    skills: ["Job relevance", "Skills relevance", "Work experience"],
    blurb: "Reviews your resume against the role and scores relevance, skills and experience before your screening round.",
    icon: "/assets/Icons/DocIcon.png",
    src: "/assets/marketing/loopers/poppy.png",
  },
  berry: {
    key: "berry",
    name: "Berry",
    role: "Coach",
    round: "Practice mode",
    skills: ["Live feedback", "Gaps to cover", "Next-step tips"],
    blurb: "In Practice mode, Berry coaches you after every answer with what you covered, what you missed and one tip to improve.",
    icon: "/assets/LandingPage/ProductModeIcon.png",
    src: "/assets/marketing/loopers/berry.png",
  },
} as const satisfies Record<string, Persona>;
export type PersonaKey = keyof typeof personas;

export const interviewerFor = (interviewType: string): Persona =>
  personas[interviewType === "system_design" ? "cherry" : interviewType === "resume_jd" ? "olive" : "chip"];
export const coachPersona: Persona = personas.berry;
export const resumeReviewPersona: Persona = personas.poppy;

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

export function Looper({ name, className, alt = "" }: { name: LooperName; className?: string; alt?: string }) {
  return <img src={assets.loopers[name]} alt={alt} className={cn("select-none object-contain", className)} loading="lazy" />;
}
