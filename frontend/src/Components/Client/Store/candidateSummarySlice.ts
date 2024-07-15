import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { State } from "../b2bStore";


export interface Analytics {
  applied: number,
  reviewed: number,
  shortListed: number,
  rejected: number
}

export interface CandidateDetails {
  candidateId: string;
  name: string | null;
  email: string | null;
  contact: string | null;
  highestDegree: string | null;
  workExperience: number | null;
  topSkillExperience: number | null;
  status: string;
  resumeDetails: ResumeDetails;
}

export interface ResumeDetails {
  name: string;
  email: string;
  contact: string;
  university: string[];
  highestDegree: string;
  course: string[];
  yearsOfWorkExperience: number | null
  workExperience: WorkExperience[];
  topSkills: string[];
  certifications: string[];
}


export interface WorkExperience {
  company: string;
  dates: string;
  jobTitle: string;
  responsibilities: string[];
}

export interface ResumeScores {
  overall: number | null;
  relevanceToJD: number | null;
  education: number | null;
  workExperience: number | null;
  certifications: number | null;
}

export interface PreScreeningScores {
  overall: number | null;
  subjectMatterExpertise: number | null;
  primarySkillLevel: number | null;
  resumeAuthenticity: number | null;
  communication: number | null;
  conceptClarity: number | null;
}

export interface CodingScores {
  overall: number | null;
  problemSolving: number | null;
  coding: number | null;
  timeManagement: number | null;
  debugging: number | null;
  optimization: number | null;
  communication: number | null;
}

export interface EvaluationScores {
  overallScore: number | null;
  resumeScores: ResumeScores;
  preScreeningScores?: PreScreeningScores;
  codingScores?: CodingScores;
}

export interface ResumeFeedback {
  positives: string[];
  negatives: string[];
  overall: string;
  relevanceToJD: string;
  education: string;
  workExperience: string;
  certifications: string;
}

export interface PreScreeningFeedback {
  positives: string[];
  negatives: string[];
  overall: string;
  subjectMatterExpertise: string;
  primarySkillLevel: string;
  resumeAuthenticity: string;
  communication: string;
  conceptClarity: string;
}

export interface CodingFeedback {
  positives: string[];
  negatives: string[];
  overall: string;
  problemSolving: string;
  coding: string;
  timeManagement: string;
  debugging: string;
  optimization: string;
  communication: string;
}

export interface EvaluationFeedbacks {
  overallFeedback: string;
  resumeFeedback: ResumeFeedback;
  preScreeningFeedback: PreScreeningFeedback;
  codingFeedback: CodingFeedback;
}

export interface CandidateSummary {
  candidateDetails: CandidateDetails;
  evaluationScores: EvaluationScores;
  evaluationFeedbacks: EvaluationFeedbacks;
  isVisible: boolean;
  order: number;
}

export interface JobApplication extends State {
  jobId: string;
  selectedCandidateId: string;
  candidateSummaries: CandidateSummary[];
  analytics: Analytics
}

const initialCandidateSummaryState: JobApplication = {
  stateName: "JobApplicationState",
  jobId: "job_1",
  selectedCandidateId: "user_2eqSTiMbspYFCPaXOVlZypErEgQ",
  candidateSummaries: [
    {
      candidateDetails: {
        candidateId: "user_2eqSTiMbspYFCPaXOVlZypErEgQ",
        name: "Payal Fofadiya",
        email: "fofadiyapayal@gmail.com",
        contact: "650-847-8211",
        highestDegree: "M.Sc",
        workExperience: 10,
        topSkillExperience: 8,
        status: "RESUME_REVIEWED",
        resumeDetails: {
          name: "Animesh Uttekar",
          email: "animeshuttekar98@gmail.com",
          contact: "+1 631-974-9665",
          university: [
            "Stony Brook University",
            "Savitribai Phule Pune University"
          ],
          highestDegree: "Masters of Science in Computer Engineering",
          course: [
            "Cloud Computing",
            "Machine Learning",
            "Network Security",
            "Computer Vision",
            "Data Structures and Algorithms",
            "System Programming and Operating System",
            "Artificial Intelligence"
          ],
          workExperience: [
            {
              company: "Accenture Solutions Pvt. Ltd.",
              dates: "Jan 2021 - Jan 2023",
              jobTitle: "Application Development Analyst",
              responsibilities: [
                "Designed, developed, and deployed 3 applications (A2A and B2B) in the Pharmaceutical domain using Angular v10, Node.js, Python, MYSQL, AWS S3, and AWS CloudFormation.",
                "Enhanced the Enterprise Datalake Services platform to optimize user experience and reduce latency for processing critical data.",
                "Built an Automated Abbreviation and Synopsis Generator, resulting in an impressive 85% reduction in manual abbreviation and synopsis preparation time.",
                "Conducted unit testing and regression testing on developed code to ensure high-quality and reliable applications.",
                "Followed the SDLC and agile methodology to ensure project efficiency and alignment with business goals."
              ]
            }
          ],
          topSkills: [
            "Python",
            "Java",
            "JavaScript",
            "TypeScript",
            "C#",
            "C++",
            "Kubernetes",
            "AWS CloudFormation",
            "Docker",
            "Postman",
            "TortoiseSVN",
            "Git",
            "Jira",
            "OpenCV",
            "Angular",
            "React.js",
            "Node.js",
            "React Native",
            "Android",
            "Bootstrap",
            "MYSQL",
            "Firebase",
            "MongoDB"
          ],
          certifications: [],
          yearsOfWorkExperience: 10
        }
      },
      evaluationScores: {
        overallScore: 8,
        resumeScores: {
          overall: 9,
          relevanceToJD: 9,
          education: 8,
          workExperience: 9,
          certifications: 7,
        },
        preScreeningScores: {
          overall: 7,
          subjectMatterExpertise: 8,
          primarySkillLevel: 7,
          resumeAuthenticity: 8,
          communication: 7,
          conceptClarity: 7,
        },
        codingScores: {
          overall: 8,
          problemSolving: 9,
          coding: 9,
          timeManagement: 8,
          debugging: 8,
          optimization: 8,
          communication: 8,
        },
      },
      evaluationFeedbacks: {
        overallFeedback: "Overall feedback",
        resumeFeedback: {
          positives: [
            "Extensive experience in leading engineering teams and delivering impactful mobile applications for high-profile companies like Uber, Snap, and Facebook.",
            "positive 2",
          ],
          negatives: [
            "No clear emphasis on specific Android development achievements and metrics, and some sections, such as the skills and tools, could be more concise to improve readability and focus on the most relevant experience for the Senior Android Engineer role.",
            "negative 2",
          ],
          overall:
            "The resume effectively highlights significant leadership roles and technical expertise in Android development, making it well-suited for a Senior Android Engineer position. However, it could be more concise and focused on specific Android achievements to enhance clarity and impact.",
          relevanceToJD: "",
          education: "",
          workExperience: "",
          certifications: "",
        },
        preScreeningFeedback: {
          positives: ["positive 1", "positive 2"],
          negatives: ["negative 1", "negative 2"],
          overall: "Pre-screening overall feedback will be displayed here",
          subjectMatterExpertise: "",
          primarySkillLevel: "",
          resumeAuthenticity: "",
          communication: "",
          conceptClarity: "",
        },
        codingFeedback: {
          positives: ["positive 1", "positive 2"],
          negatives: ["negative 1", "negative 2"],
          overall: "Coding overall feedback will be displayed here",
          problemSolving: "",
          coding: "",
          timeManagement: "",
          debugging: "",
          optimization: "",
          communication: "",
        },
      },
      isVisible: true,
      order: 0,
    },
    {
      candidateDetails: {
        candidateId: "candidate_2",
        name: "John Doe",
        email: "john@example.com",
        contact: "1234567890",
        highestDegree: "B.Sc",
        workExperience: 5,
        topSkillExperience: 6.4,
        status: "APPLIED",
        resumeDetails: {
          name: "Animesh Uttekar",
          email: "animeshuttekar98@gmail.com",
          contact: "+1 631-974-9665",
          university: [
            "Stony Brook University",
            "Savitribai Phule Pune University"
          ],
          highestDegree: "Masters of Science in Computer Engineering",
          course: [
            "Cloud Computing",
            "Machine Learning",
            "Network Security",
            "Computer Vision",
            "Data Structures and Algorithms",
            "System Programming and Operating System",
            "Artificial Intelligence"
          ],
          workExperience: [
            {
              company: "Accenture Solutions Pvt. Ltd.",
              dates: "Jan 2021 - Jan 2023",
              jobTitle: "Application Development Analyst",
              responsibilities: [
                "Designed, developed, and deployed 3 applications (A2A and B2B) in the Pharmaceutical domain using Angular v10, Node.js, Python, MYSQL, AWS S3, and AWS CloudFormation.",
                "Enhanced the Enterprise Datalake Services platform to optimize user experience and reduce latency for processing critical data.",
                "Built an Automated Abbreviation and Synopsis Generator, resulting in an impressive 85% reduction in manual abbreviation and synopsis preparation time.",
                "Conducted unit testing and regression testing on developed code to ensure high-quality and reliable applications.",
                "Followed the SDLC and agile methodology to ensure project efficiency and alignment with business goals."
              ]
            }
          ],
          topSkills: [
            "Python",
            "Java",
            "JavaScript",
            "TypeScript",
            "C#",
            "C++",
            "Kubernetes",
            "AWS CloudFormation",
            "Docker",
            "Postman",
            "TortoiseSVN",
            "Git",
            "Jira",
            "OpenCV",
            "Angular",
            "React.js",
            "Node.js",
            "React Native",
            "Android",
            "Bootstrap",
            "MYSQL",
            "Firebase",
            "MongoDB"
          ],
          certifications: [],
          yearsOfWorkExperience: 10
        }
      },
      evaluationScores: {
        overallScore: null,
        resumeScores: {
          overall: null,
          relevanceToJD: null,
          education: null,
          workExperience: null,
          certifications: null,
        },
        preScreeningScores: {
          overall: null,
          subjectMatterExpertise: null,
          primarySkillLevel: null,
          resumeAuthenticity: null,
          communication: null,
          conceptClarity: null,
        },
        codingScores: {
          overall: null,
          problemSolving: null,
          coding: null,
          timeManagement: null,
          debugging: null,
          optimization: null,
          communication: null,
        },
      },
      evaluationFeedbacks: {
        overallFeedback: "Overall feedback",
        resumeFeedback: {
          positives: ["positive 1", "positive 2"],
          negatives: ["negative 1", "negative 2"],
          overall: "",
          relevanceToJD: "",
          education: "",
          workExperience: "",
          certifications: "",
        },
        preScreeningFeedback: {
          positives: ["positive 1", "positive 2"],
          negatives: ["negative 1", "negative 2"],
          overall: "",
          subjectMatterExpertise: "",
          primarySkillLevel: "",
          resumeAuthenticity: "",
          communication: "",
          conceptClarity: "",
        },
        codingFeedback: {
          positives: ["positive 1", "positive 2"],
          negatives: ["negative 1", "negative 2"],
          overall: "",
          problemSolving: "",
          coding: "",
          timeManagement: "",
          debugging: "",
          optimization: "",
          communication: "",
        },
      },
      isVisible: true,
      order: 1,
    },
    {
      candidateDetails: {
        candidateId: "candidate_3",
        name: "Jane Smith",
        email: "jane.smith@example.com",
        contact: "0987654321",
        highestDegree: "M.Sc",
        workExperience: 3,
        topSkillExperience: 2,
        status: "RESUME_REVIEWED",
        resumeDetails: {
          name: "Animesh Uttekar",
          email: "animeshuttekar98@gmail.com",
          contact: "+1 631-974-9665",
          university: [
            "Stony Brook University",
            "Savitribai Phule Pune University"
          ],
          highestDegree: "Masters of Science in Computer Engineering",
          course: [
            "Cloud Computing",
            "Machine Learning",
            "Network Security",
            "Computer Vision",
            "Data Structures and Algorithms",
            "System Programming and Operating System",
            "Artificial Intelligence"
          ],
          workExperience: [
            {
              company: "Accenture Solutions Pvt. Ltd.",
              dates: "Jan 2021 - Jan 2023",
              jobTitle: "Application Development Analyst",
              responsibilities: [
                "Designed, developed, and deployed 3 applications (A2A and B2B) in the Pharmaceutical domain using Angular v10, Node.js, Python, MYSQL, AWS S3, and AWS CloudFormation.",
                "Enhanced the Enterprise Datalake Services platform to optimize user experience and reduce latency for processing critical data.",
                "Built an Automated Abbreviation and Synopsis Generator, resulting in an impressive 85% reduction in manual abbreviation and synopsis preparation time.",
                "Conducted unit testing and regression testing on developed code to ensure high-quality and reliable applications.",
                "Followed the SDLC and agile methodology to ensure project efficiency and alignment with business goals."
              ]
            }
          ],
          topSkills: [
            "Python",
            "Java",
            "JavaScript",
            "TypeScript",
            "C#",
            "C++",
            "Kubernetes",
            "AWS CloudFormation",
            "Docker",
            "Postman",
            "TortoiseSVN",
            "Git",
            "Jira",
            "OpenCV",
            "Angular",
            "React.js",
            "Node.js",
            "React Native",
            "Android",
            "Bootstrap",
            "MYSQL",
            "Firebase",
            "MongoDB"
          ],
          certifications: [],
          yearsOfWorkExperience: 10
        }
      },
      evaluationScores: {
        overallScore: null,
        resumeScores: {
          overall: null,
          relevanceToJD: null,
          education: null,
          workExperience: null,
          certifications: null,
        },
        preScreeningScores: {
          overall: null,
          subjectMatterExpertise: null,
          primarySkillLevel: null,
          resumeAuthenticity: null,
          communication: null,
          conceptClarity: null,
        },
        codingScores: {
          overall: null,
          problemSolving: null,
          coding: null,
          timeManagement: null,
          debugging: null,
          optimization: null,
          communication: null,
        },
      },
      evaluationFeedbacks: {
        overallFeedback: "Overall feedback",
        resumeFeedback: {
          positives: ["positive 1", "positive 2"],
          negatives: ["negative 1", "negative 2"],
          overall: "",
          relevanceToJD: "",
          education: "",
          workExperience: "",
          certifications: "",
        },
        preScreeningFeedback: {
          positives: ["positive 1", "positive 2"],
          negatives: ["negative 1", "negative 2"],
          overall: "",
          subjectMatterExpertise: "",
          primarySkillLevel: "",
          resumeAuthenticity: "",
          communication: "",
          conceptClarity: "",
        },
        codingFeedback: {
          positives: ["positive 1", "positive 2"],
          negatives: ["negative 1", "negative 2"],
          overall: "",
          problemSolving: "",
          coding: "",
          timeManagement: "",
          debugging: "",
          optimization: "",
          communication: "",
        },
      },
      isVisible: true,
      order: 2,
    },
    {
      candidateDetails: {
        candidateId: "candidate_4",
        name: "Alice Johnson",
        email: "alice.johnson@example.com",
        contact: "1122334455",
        highestDegree: "Ph.D",
        workExperience: 7,
        topSkillExperience: 5,
        status: "PRE_SCREEN_COMPLETED",
        resumeDetails: {
          name: "Animesh Uttekar",
          email: "animeshuttekar98@gmail.com",
          contact: "+1 631-974-9665",
          university: [
            "Stony Brook University",
            "Savitribai Phule Pune University"
          ],
          highestDegree: "Masters of Science in Computer Engineering",
          course: [
            "Cloud Computing",
            "Machine Learning",
            "Network Security",
            "Computer Vision",
            "Data Structures and Algorithms",
            "System Programming and Operating System",
            "Artificial Intelligence"
          ],
          workExperience: [
            {
              company: "Accenture Solutions Pvt. Ltd.",
              dates: "Jan 2021 - Jan 2023",
              jobTitle: "Application Development Analyst",
              responsibilities: [
                "Designed, developed, and deployed 3 applications (A2A and B2B) in the Pharmaceutical domain using Angular v10, Node.js, Python, MYSQL, AWS S3, and AWS CloudFormation.",
                "Enhanced the Enterprise Datalake Services platform to optimize user experience and reduce latency for processing critical data.",
                "Built an Automated Abbreviation and Synopsis Generator, resulting in an impressive 85% reduction in manual abbreviation and synopsis preparation time.",
                "Conducted unit testing and regression testing on developed code to ensure high-quality and reliable applications.",
                "Followed the SDLC and agile methodology to ensure project efficiency and alignment with business goals."
              ]
            }
          ],
          topSkills: [
            "Python",
            "Java",
            "JavaScript",
            "TypeScript",
            "C#",
            "C++",
            "Kubernetes",
            "AWS CloudFormation",
            "Docker",
            "Postman",
            "TortoiseSVN",
            "Git",
            "Jira",
            "OpenCV",
            "Angular",
            "React.js",
            "Node.js",
            "React Native",
            "Android",
            "Bootstrap",
            "MYSQL",
            "Firebase",
            "MongoDB"
          ],
          certifications: [],
          yearsOfWorkExperience: 10
        }
      },
      evaluationScores: {
        overallScore: null,
        resumeScores: {
          overall: null,
          relevanceToJD: null,
          education: null,
          workExperience: null,
          certifications: null,
        },
        preScreeningScores: {
          overall: null,
          subjectMatterExpertise: null,
          primarySkillLevel: null,
          resumeAuthenticity: null,
          communication: null,
          conceptClarity: null,
        },
        codingScores: {
          overall: null,
          problemSolving: null,
          coding: null,
          timeManagement: null,
          debugging: null,
          optimization: null,
          communication: null,
        },
      },
      evaluationFeedbacks: {
        overallFeedback: "Overall feedback",
        resumeFeedback: {
          positives: ["positive 1", "positive 2"],
          negatives: ["negative 1", "negative 2"],
          overall: "",
          relevanceToJD: "",
          education: "",
          workExperience: "",
          certifications: "",
        },
        preScreeningFeedback: {
          positives: ["positive 1", "positive 2"],
          negatives: ["negative 1", "negative 2"],
          overall: "",
          subjectMatterExpertise: "",
          primarySkillLevel: "",
          resumeAuthenticity: "",
          communication: "",
          conceptClarity: "",
        },
        codingFeedback: {
          positives: ["positive 1", "positive 2"],
          negatives: ["negative 1", "negative 2"],
          overall: "",
          problemSolving: "",
          coding: "",
          timeManagement: "",
          debugging: "",
          optimization: "",
          communication: "",
        },
      },
      isVisible: true,
      order: 3,
    },
    {
      candidateDetails: {
        candidateId: "candidate_5",
        name: "Robert Brown",
        email: "robert.brown@example.com",
        contact: "5566778899",
        highestDegree: "MBA",
        workExperience: 10,
        topSkillExperience: 8,
        status: "CODING_INTERVIEW_COMPLETED",
        resumeDetails: {
          name: "Animesh Uttekar",
          email: "animeshuttekar98@gmail.com",
          contact: "+1 631-974-9665",
          university: [
            "Stony Brook University",
            "Savitribai Phule Pune University"
          ],
          highestDegree: "Masters of Science in Computer Engineering",
          course: [
            "Cloud Computing",
            "Machine Learning",
            "Network Security",
            "Computer Vision",
            "Data Structures and Algorithms",
            "System Programming and Operating System",
            "Artificial Intelligence"
          ],
          workExperience: [
            {
              company: "Accenture Solutions Pvt. Ltd.",
              dates: "Jan 2021 - Jan 2023",
              jobTitle: "Application Development Analyst",
              responsibilities: [
                "Designed, developed, and deployed 3 applications (A2A and B2B) in the Pharmaceutical domain using Angular v10, Node.js, Python, MYSQL, AWS S3, and AWS CloudFormation.",
                "Enhanced the Enterprise Datalake Services platform to optimize user experience and reduce latency for processing critical data.",
                "Built an Automated Abbreviation and Synopsis Generator, resulting in an impressive 85% reduction in manual abbreviation and synopsis preparation time.",
                "Conducted unit testing and regression testing on developed code to ensure high-quality and reliable applications.",
                "Followed the SDLC and agile methodology to ensure project efficiency and alignment with business goals."
              ]
            }
          ],
          topSkills: [
            "Python",
            "Java",
            "JavaScript",
            "TypeScript",
            "C#",
            "C++",
            "Kubernetes",
            "AWS CloudFormation",
            "Docker",
            "Postman",
            "TortoiseSVN",
            "Git",
            "Jira",
            "OpenCV",
            "Angular",
            "React.js",
            "Node.js",
            "React Native",
            "Android",
            "Bootstrap",
            "MYSQL",
            "Firebase",
            "MongoDB"
          ],
          certifications: [],
          yearsOfWorkExperience: 10
        }
      },
      evaluationScores: {
        overallScore: null,
        resumeScores: {
          overall: null,
          relevanceToJD: null,
          education: null,
          workExperience: null,
          certifications: null,
        },
        preScreeningScores: {
          overall: null,
          subjectMatterExpertise: null,
          primarySkillLevel: null,
          resumeAuthenticity: null,
          communication: null,
          conceptClarity: null,
        },
        codingScores: {
          overall: null,
          problemSolving: null,
          coding: null,
          timeManagement: null,
          debugging: null,
          optimization: null,
          communication: null,
        },
      },
      evaluationFeedbacks: {
        overallFeedback: "Overall feedback",
        resumeFeedback: {
          positives: ["positive 1", "positive 2"],
          negatives: ["negative 1", "negative 2"],
          overall: "",
          relevanceToJD: "",
          education: "",
          workExperience: "",
          certifications: "",
        },
        preScreeningFeedback: {
          positives: ["positive 1", "positive 2"],
          negatives: ["negative 1", "negative 2"],
          overall: "",
          subjectMatterExpertise: "",
          primarySkillLevel: "",
          resumeAuthenticity: "",
          communication: "",
          conceptClarity: "",
        },
        codingFeedback: {
          positives: ["positive 1", "positive 2"],
          negatives: ["negative 1", "negative 2"],
          overall: "",
          problemSolving: "",
          coding: "",
          timeManagement: "",
          debugging: "",
          optimization: "",
          communication: "",
        },
      },
      isVisible: true,
      order: 4,
    },
    // Add more candidate summaries as needed...
  ],
  analytics: {
    applied: 0,
    reviewed: 5,
    shortListed: 0,
    rejected: 0
  }
};

export const candidateSummarySlice = createSlice({
  name: "candidateSummary",
  initialState: initialCandidateSummaryState,
  reducers: {
    updateCandidateStatus: (
      state,
      action: PayloadAction<{ candidateId: string; status: string }>
    ) => {
      const { candidateId, status } = action.payload;
      const candidate = state.candidateSummaries.find(
        (candidate) => candidate.candidateDetails.candidateId === candidateId
      );
      if (candidate) {
        switch(candidate.candidateDetails.status) {
          case "APPLIED": {
            state.analytics.applied = state.analytics.applied - 1;
            break;
          }
          case "RESUME_REVIEWED": {
            state.analytics.reviewed = state.analytics.reviewed - 1;
            break;
          }
          case "SHORTLISTED": {
            state.analytics.shortListed = state.analytics.shortListed - 1;
            break;
          }
          case "REJECTED": {
            state.analytics.rejected = state.analytics.rejected - 1;
            break;
          }
        }
        switch(status) {
          case "APPLIED": {
            state.analytics.applied = state.analytics.applied + 1;
            break;
          }
          case "RESUME_REVIEWED": {
            state.analytics.reviewed = state.analytics.reviewed + 1;
            break;
          }
          case "SHORTLISTED": {
            state.analytics.shortListed = state.analytics.shortListed + 1;
            break;
          }
          case "REJECTED": {
            state.analytics.rejected = state.analytics.rejected + 1;
            break;
          }
        }
        candidate.candidateDetails.status = status;
      }
    },
    setCandidateSummaries: (
      state,
      action: PayloadAction<CandidateSummary[]>
    ) => {
      state.candidateSummaries = action.payload.map((candidate, index) => ({
        ...candidate,
        isVisible: candidate.candidateDetails.name !== null && Object.values(candidate.evaluationScores.resumeScores).some(score => score !== null),
        order: index,
      }));

      const analytics = {
        applied: 0,
        reviewed: 0,
        shortListed: 0,
        rejected: 0
      }

      state.candidateSummaries.forEach( (candidate) => {
        switch(candidate.candidateDetails.status) {
          case "APPLIED": {
            analytics.applied = analytics.applied + 1;
            break;
          }
          case "RESUME_REVIEWED": {
            analytics.reviewed = analytics.reviewed + 1;
            break;
          }
          case "SHORTLISTED": {
            analytics.shortListed = analytics.shortListed + 1;
            break;
          }
          case "REJECTED": {
            analytics.rejected = analytics.rejected + 1;
            break;
          }
        }
      })
      state.analytics = analytics
    },
    updateCandidateDetails: (
      state,
      action: PayloadAction<{
        candidateId: string;
        details: Partial<CandidateDetails>;
      }>
    ) => {
      const { candidateId, details } = action.payload;
      const candidate = state.candidateSummaries.find(
        (c) => c.candidateDetails.candidateId === candidateId
      );
      if (candidate) {
        candidate.candidateDetails = {
          ...candidate.candidateDetails,
          ...details,
        };
      }
    },
    updateEvaluationScores: (
      state,
      action: PayloadAction<{
        candidateId: string;
        scores: Partial<EvaluationScores>;
      }>
    ) => {
      const { candidateId, scores } = action.payload;
      const candidate = state.candidateSummaries.find(
        (c) => c.candidateDetails.candidateId === candidateId
      );
      if (candidate) {
        candidate.evaluationScores = {
          ...candidate.evaluationScores,
          ...scores,
        };
      }
    },
    updateEvaluationFeedbacks: (
      state,
      action: PayloadAction<{
        candidateId: string;
        feedbacks: Partial<EvaluationFeedbacks>;
      }>
    ) => {
      const { candidateId, feedbacks } = action.payload;
      const candidate = state.candidateSummaries.find(
        (c) => c.candidateDetails.candidateId === candidateId
      );
      if (candidate) {
        candidate.evaluationFeedbacks = {
          ...candidate.evaluationFeedbacks,
          ...feedbacks,
        };
      }
    },
    setJobId: (state, action: PayloadAction<string>) => {
      state.jobId = action.payload;
    },
    setSelectedCandidateId: (state, action: PayloadAction<string>) => {
      state.selectedCandidateId = action.payload;
    },

    setCandidateVisibility: (state, action: PayloadAction<{ candidateId: string; isVisible: boolean }>) => {
      const { candidateId, isVisible } = action.payload;
      const candidate = state.candidateSummaries.find(c => c.candidateDetails.candidateId === candidateId);
      if (candidate) {
        candidate.isVisible = isVisible;
      }
    },
    setCandidateOrder: (state, action: PayloadAction<{ candidateId: string; order: number }>) => {
      const { candidateId, order } = action.payload;
      const candidate = state.candidateSummaries.find(c => c.candidateDetails.candidateId === candidateId);
      if (candidate) {
        candidate.order = order;
      }
    },
  },
});

export const {
  setCandidateSummaries,
  setJobId,
  updateCandidateStatus,
  setSelectedCandidateId,
  setCandidateVisibility,
  setCandidateOrder,
} = candidateSummarySlice.actions;
export default candidateSummarySlice.reducer;
export {initialCandidateSummaryState };
