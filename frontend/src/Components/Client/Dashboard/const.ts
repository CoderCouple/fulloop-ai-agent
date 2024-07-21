export enum IconEnum {
    ICON1 = 1,
    ICON2 = 2,
    ICON3 = 3,
    ICON4 = 4,
    ICON5 = 5,
    ICON6 = 6,
  }

  export enum IconType {
    SVG = 'svg',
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
