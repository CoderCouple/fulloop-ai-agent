export enum IconEnum {
  ICON1 = 1,
  ICON2 = 2,
  ICON3 = 3,
  ICON4 = 4,
  ICON5 = 5,
  ICON6 = 6,
}

export enum IconType {
  SVG = "svg",
  PNG = "png",
  HEROICON = "heroicon",
}

export interface OverallScores {
  overallScore: number | null;
  resumeOverall: number | null;
  preScreenOverall: number | null;
  codingOverall: number | null;
}

export interface PreScreeningScores {
  subjectMatterExpertise: number | null;
  primarySkillLevel: number | null;
  resumeAuthenticity: number | null;
  communication: number | null;
  conceptClarity: number | null;
  overall: number | null;
}

export interface ResumeScores {
  overall: number | null;
  relevanceToJD: number | null;
  education: number | null;
  workExperience: number | null;
  certifications: number | null;
  yearsOfExperience: number | null;
}

export interface CodingScores {
  problemSolving: number | null;
  coding: number | null;
  timeManagement: number | null;
  debugging: number | null;
  optimization: number | null;
  communication: number | null;
  overall: number | null;
}

export enum Tab {
  Overall = "Overall",
  Resume = "Resume",
  TechScreening = "Tech Screening",
  Coding = "Coding",
  Shortlisted = "Shortlisted",
  Rejected = "rejected",
}

  interface Company {
    id: string;
    name: string;
    logo: string;
  }

  export enum CompanyName {
    PREPTO = "Prepto",
    EBAY = "Ebay"
  }
  export enum CompanyID {
    PREPTO = "client_prepto",
    EBAY = "client_ebay"
  }
  
  export const companies: Company[] = [
    { id: CompanyID.PREPTO, name: CompanyName.PREPTO, logo: "/assets/fulloop_favicon.svg" },
    { id: CompanyID.EBAY, name: CompanyName.EBAY, logo: "/assets/ebay_icon.png"  },
   
  ];
export const GOD_MODE_JOB = "x_job";
export enum CandidateStatus {
  RESUME_REVIEWED = "RESUME_REVIEWED",
  PRE_SCREEN_REQUESTED = "PRE_SCREEN_REQUESTED",
  PRE_SCREEN_COMPLETED = "PRE_SCREEN_COMPLETED",
  CODING_INTERVIEW_REQUESTED = "CODING_INTERVIEW_REQUESTED",
  CODING_INTERVIEW_COMPLETED = "CODING_INTERVIEW_COMPLETED",
  HIRED = "HIRED",
  SHORTLISTED = "SHORTLISTED",
  REJECTED = "REJECTED",
  APPLIED = "APPLIED",
}

export const GOD_MODE_CLIENT_ID = "client_fulloop";
