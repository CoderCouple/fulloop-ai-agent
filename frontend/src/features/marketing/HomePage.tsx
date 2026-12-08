import { lazy, Suspense } from "react";
import { useAuth } from "@/features/auth/AuthProvider";
import { Hero } from "./sections/Hero";
import { SocialProof } from "./sections/SocialProof";

const CodingRound = lazy(() => import("./sections/CodingRound").then((m) => ({ default: m.CodingRound })));
const SystemDesignRound = lazy(() => import("./sections/SystemDesignRound").then((m) => ({ default: m.SystemDesignRound })));
const ResumeRound = lazy(() => import("./sections/ResumeRound").then((m) => ({ default: m.ResumeRound })));
const MeetLoopers = lazy(() => import("./sections/MeetLoopers").then((m) => ({ default: m.MeetLoopers })));
const Results = lazy(() => import("./sections/Results").then((m) => ({ default: m.Results })));
const Testimonials = lazy(() => import("./sections/Testimonials").then((m) => ({ default: m.Testimonials })));
const SelfHostTeaser = lazy(() => import("./sections/Closing").then((m) => ({ default: m.SelfHostTeaser })));
const Faq = lazy(() => import("./sections/Closing").then((m) => ({ default: m.Faq })));
const FinalCta = lazy(() => import("./sections/Closing").then((m) => ({ default: m.FinalCta })));

const Placeholder = () => <div className="min-h-[60vh] border-t" aria-hidden />;

export default function HomePage() {
  const { user } = useAuth();
  const startHref = user ? "/app/new" : "/login?mode=signup";
  return (
    <div className="text-foreground">
      <Hero startHref={startHref} />
      <SocialProof />
      <Suspense fallback={<Placeholder />}>
        <MeetLoopers />
        <CodingRound />
        <SystemDesignRound />
        <ResumeRound />
        <Results />
        <Testimonials />
        <SelfHostTeaser />
        <Faq />
        <FinalCta startHref={startHref} />
      </Suspense>
    </div>
  );
}
