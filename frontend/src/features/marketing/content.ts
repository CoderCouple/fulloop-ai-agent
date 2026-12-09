/**
 * Editable marketing facts. Historical figures come from the original Prepto candidate site
 * (preptor-react-frontend/src/Components/LandingPage); live numbers come from GET /api/v1/stats.
 * Keep everything here truthful: add a company to `customerCompanies` only with permission.
 */

export interface HistoricalStat {
  key: "users" | "interviews" | "engagement";
  value: number;
  suffix: string;
  label: string;
  note: string;
}

export const historicalStats: HistoricalStat[] = [
  { key: "users", value: 1000, suffix: "+", label: "candidates practiced", note: "On Prepto, Fulloop's original practice app" },
  { key: "interviews", value: 2000, suffix: "+", label: "interviews conducted", note: "Across Fulloop & Prepto" },
  { key: "engagement", value: 10, suffix: "+ min", label: "average session", note: "Time candidates spend per interview" },
];

/** Universities of candidates quoted in testimonials. */
export const candidateSchools = ["USC", "NYU", "Purdue", "UIUC", "CSULB", "UIS"];

/** Companies that use Fulloop. Rendered as a "Used by teams at" strip only when non-empty. */
export const customerCompanies: string[] = [];

export interface Testimonial {
  name: string;
  school: string;
  quote: string;
}

/** From the original Prepto landing page (rebranded to Fulloop). */
export const testimonials: Testimonial[] = [
  {
    name: "Abhi Bachu",
    school: "California State University, Long Beach",
    quote:
      "The most innovative platform I've used while preparing for coding interviews. The AI interviewer converts my voice to text seamlessly, so the conversation feels natural.",
  },
  {
    name: "Varsha Raj",
    school: "Purdue University",
    quote: "I thoroughly enjoyed it and found it insightful. Pi was knowledgeable, and it felt like a real brainstorming conversation.",
  },
  {
    name: "Zhuolun Li",
    school: "New York University",
    quote:
      "It tests your abilities more comprehensively, and when I made mistakes it gave clear guidance instead of just an error like other online assessments.",
  },
  {
    name: "Disha Shetiya",
    school: "University of Illinois Springfield",
    quote:
      "A stimulating interview. The dynamic questions pushed me to think critically and apply what I knew about data structures and algorithms.",
  },
  {
    name: "Yash Jhaveri",
    school: "University of Southern California",
    quote: "Real-time feedback on my logical approach helped me see what to improve before the real thing.",
  },
  {
    name: "Harsh Thakkar",
    school: "University of Southern California",
    quote: "The AI asked for clarifications on my approach, which made it feel like a real interview. The platform was easy to use.",
  },
];

export const links = {
  linkedin: "https://linkedin.com/company/fulloop",
  x: "https://x.com/fulloopAI",
  slack: "https://join.slack.com/t/fulloop/shared_invite/zt-2egy3lmmb-X19PDmkNv_mPpuBLjHrJDA",
  email: "support@fulloop.ai",
  github: "https://github.com/CoderCouple/fulloop-ai-agent",
  contributing: "https://github.com/CoderCouple/fulloop-ai-agent/blob/main/CONTRIBUTING.md",
};
