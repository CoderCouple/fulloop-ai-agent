// src/features/jobSlice.ts
import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { State } from "../b2bStore";

export interface Analytics {
  applied: number;
  shortlisted: number;
  rejected: number;
  resumeReviewed: number;
  preScreenRequested: number;
  preScreenCompleted: number;
  codingInterviewRequested: number;
  codingInterviewCompleted: number;
}

export interface JobLocation {
  city?: string;
  state?: string;
  country?: string;
}

export interface Salary {
  type?: string;
  minAmount?: number;
  maxAmount?: number;
  frequency?: string;
}

export interface JobDetails {
  jobId: string;
  clientId?: string;
  title: string;
  status: string;
  jobDescription: string;
  employmentType: string;
  requiredSkills: string[];
  additionalSkills?: string[];
  topSkillRequired?: string;
  workplaceType: string;
  role: string;
  workLevel: string;
  location: JobLocation;
  salary: Salary;
  applied: number;
  shortlisted: number;
  interviewed: number;
  rejected: number;
  yearsOfExperience: number;
  requirements: string[];
  createdAt?: string;
  statistics: Analytics;
}

export interface JobState extends State {
  jobDetails: JobDetails[];
  isGodModeOn: boolean;
}

const initialJobState: JobState = {
  stateName: "JobState",
  isGodModeOn: false,
  jobDetails: [
    {
      jobId: "job_1",
      title: "Senior iOS Engineer",
      status: "Published",
      jobDescription:
        "We are about to launch a brand-new engineering hub in Germany. Several new engineering teams within the area of payments will be created from scratch in our Dreilinden office close to Berlin. We are looking for a Senior Software Engineer - iOS (d/f/m) who will be part of one of these new teams and who can help us build exciting products for our financial services at eBay. You will be working on new experiences for millions of customers, such as supporting our sellers in understanding finances better and enabling seamless business operations. You will lead the development of new features for the eBay iOS application by developing system designs, helping to define the technical roadmap, steering the team on all technical aspects, and implementing code. You will report to a Manager of engineering, as well as work closely with the wider engineering team of the new engineering hub.",
      employmentType: "Full-Time",
      requiredSkills: [
        "iOS",
        "Swift",
        "SwiftUI",
        "Objective-C",
        "Jira",
        "Git",
        "X-Code",
      ],
      workplaceType: "Hybrid",
      role: "Full Stack",
      workLevel: "Mid-Senior level",
      location: {
        city: "Kleinmachnow",
        country: "Germany",
      },
      salary: {
        type: "EXACT",
        maxAmount: 120000,
        frequency: "Year",
      },
      applied: 0,
      shortlisted: 0,
      interviewed: 0,
      rejected: 0,
      yearsOfExperience: 7,
      createdAt: "2024-06-28 05:40:43",
      requirements: [
        "Understand requirements of new products and translate these requirements into a scalable software architecture.",
        "Implement features for the eBay iOS app.",
        "Assure delivery of high-quality software by setting up robust CI/CD pipelines, designing and writing tests, contributing to code reviews and code debugging, and by writing documentation.",
        "Own major features from design phase to coding, testing, deployment and support.",
        "Collaborate with cross-functional teams to define, design and deliver new features.",
        "Become a domain expert of the highly complex ecosystem of payments within eBay.",
      ],
      statistics: {
        applied: -1,
        resumeReviewed: -1,
        shortlisted: -1,
        rejected: -1,
        preScreenRequested: -1,
        preScreenCompleted: -1,
        codingInterviewRequested: -1,
        codingInterviewCompleted: -1,
      },
    },
    {
      jobId: "job_2",
      title: "iOS Engineer",
      status: "Published",
      jobDescription:
        "We are about to launch a brand-new engineering hub in Germany. Several new engineering teams within the area of payments will be created from scratch in our Dreilinden office close to Berlin. We are looking for a Software Engineer - iOS (d/f/m) who will be part of one of these new teams and who can help us build exciting products for our financial services at eBay. You will be working on new experiences for millions of customers, such as supporting our sellers in understanding finances better and enabling seamless business operations by developing new features for the eBay iOS application. You will report to a Manager of engineering, as well as work closely with the wider engineering team of the new engineering hub.",
      employmentType: "Full-Time",
      requiredSkills: [
        "iOS",
        "Swift",
        "SwiftUI",
        "Objective-C",
        "Jira",
        "Git",
        "X-Code",
      ],
      workplaceType: "Hybrid",
      role: "Full Stack",
      workLevel: "Associate level",
      location: {
        city: "Kleinmachnow",
        country: "Germany",
      },
      salary: {
        type: "EXACT",
        maxAmount: 120000,
        frequency: "Year",
      },
      applied: 0,
      shortlisted: 0,
      interviewed: 0,
      rejected: 0,
      yearsOfExperience: 2,
      createdAt: "2024-06-28 05:40:44",
      requirements: [
        "Bachelor’s Degree in Computer Science or similar technical degree, with 2 years of experience designing and developing iOS applications.",
        "Broad knowledge of design patterns and technologies used in designing iOS applications.",
        "Proficiency and hands-on experiences in iOS development using Swift / Objective-C, and SwiftUI.",
        "Working knowledge of tools such as Jira, Git, X-Code, debugging and profiling is required.",
        "Experience integrating with web services using HTTP / JSON / OpenAPI / TCP/IP, as well as knowledge about databases.",
        "eBay requires employees to be present in the Dreilinden office three days per week on average",
      ],
      statistics: {
        applied: -1,
        resumeReviewed: -1,
        shortlisted: -1,
        rejected: -1,
        preScreenRequested: -1,
        preScreenCompleted: -1,
        codingInterviewRequested: -1,
        codingInterviewCompleted: -1,
      },
    },
    {
      jobId: "job_3",
      title: "Android Engineer",
      status: "Published",
      jobDescription:
        "We are about to launch a brand-new engineering hub in Germany. Several new engineering teams within the area of payments will be created from scratch in our Dreilinden office close to Berlin. We are looking for a Software Engineer - Android (d/f/m) who will be part of one of these new teams and who can help us build exciting products for our financial services at eBay. You will be working on new experiences for millions of customers, such as supporting our sellers in understanding finances better and enabling seamless business operations by developing new features for the eBay Android application. You will report to a Manager of engineering, as well as work closely with the wider engineering team of the new engineering hub.",
      employmentType: "Full-Time",
      requiredSkills: [
        "Java",
        "Android",
        "Kotlin",
        "Jira",
        "Git",
        "Android Studio",
      ],
      workplaceType: "Hybrid",
      role: "Full Stack",
      workLevel: "Associate level",
      location: {
        city: "Kleinmachnow",
        country: "Germany",
      },
      salary: {
        type: "EXACT",
        maxAmount: 120000,
        frequency: "Year",
      },
      applied: 0,
      shortlisted: 0,
      interviewed: 0,
      rejected: 0,
      yearsOfExperience: 2,
      createdAt: "2024-06-28 05:40:46",
      requirements: [
        "Understand requirements of new products and translate these requirements into a scalable software architecture.",
        "Implement features for the eBay Android app.",
        "Assure delivery of high-quality software by setting up robust CI/CD pipelines, designing and writing tests, contributing to code reviews and code debugging, and by writing documentation.",
        "Own features from design phase to coding, testing, deployment and support.",
        "Collaborate with cross-functional teams to define, design and deliver new features.",
        "Become a domain expert of the highly complex ecosystem of payments within eBay.",
      ],
      statistics: {
        applied: -1,
        resumeReviewed: -1,
        shortlisted: -1,
        rejected: -1,
        preScreenRequested: -1,
        preScreenCompleted: -1,
        codingInterviewRequested: -1,
        codingInterviewCompleted: -1,
      },
    },
    {
      jobId: "job_4",
      title: "Senior Android Engineer",
      status: "Published",
      jobDescription:
        "We are about to launch a brand-new engineering hub in Germany. Several new engineering teams within the area of payments will be created from scratch in our Dreilinden office close to Berlin. We are looking for a Senior Software Engineer - Android (d/f/m) who will be part of one of these new teams and who can help us build exciting products for our financial services at eBay. You will be working on new experiences for millions of customers, such as supporting our sellers in understanding finances better and enabling seamless business operations. You will lead the development of new features for the eBay Android application by developing system designs, helping to define the technical roadmap, steering the team on all technical aspects, and implementing code. You will report to a Senior Manager of engineering, as well as work closely with the wider engineering team of the new engineering hub.",
      employmentType: "Full-Time",
      requiredSkills: [
        "Java",
        "Android",
        "Kotlin",
        "Jira",
        "Git",
        "Android Studio",
      ],
      workplaceType: "Hybrid",
      role: "Full Stack",
      workLevel: "Mid-Senior level",
      location: {
        city: "Kleinmachnow",
        country: "Germany",
      },
      salary: {
        type: "EXACT",
        maxAmount: 120000,
        frequency: "Year",
      },
      applied: 0,
      shortlisted: 0,
      interviewed: 0,
      rejected: 0,
      yearsOfExperience: 7,
      createdAt: "2024-06-28 05:40:47",
      requirements: [
        "Understand requirements of new products and translate these requirements into a scalable software architecture.",
        "Implement features for the eBay iOS app.",
        "Assure delivery of high-quality software by setting up robust CI/CD pipelines, designing and writing tests, contributing to code reviews and code debugging, and by writing documentation.",
        "Own major features from design phase to coding, testing, deployment and support.",
        "Collaborate with cross-functional teams to define, design and deliver new features.",
        "Become a domain expert of the highly complex ecosystem of payments within eBay.",
      ],
      statistics: {
        applied: -1,
        resumeReviewed: -1,
        shortlisted: -1,
        rejected: -1,
        preScreenRequested: -1,
        preScreenCompleted: -1,
        codingInterviewRequested: -1,
        codingInterviewCompleted: -1,
      },
    },
    {
      jobId: "job_5",
      title: "Senior Software Manager",
      status: "Published",
      jobDescription:
        "We are about to launch a brand-new engineering hub in Germany. Several new engineering teams within the area of payments will be created from scratch in our Dreilinden office close to Berlin. We are looking for a Senior Software Manager (d/f/m) who will lead one of these new teams and who can help us build exciting products for our financial services at eBay. You will be working on new payment experiences for millions of customers. The team’s aim is to design experiences for sellers that make understanding finances easier and enable seamless business operations. You will lead a front-end focused team of full-stack engineers developing modern Javascript front-end applications, new features for our native iOS/Android app, and Java based backend web applications. You will steer the team on both personal and technical aspects, define the technical roadmap, create system designs, and help your team members to grow and succeed in their careers. In this role, you will work closely with designers, product managers and other engineers to provide a magical experience and drive higher customer satisfaction. It’s a unique opportunity to be part of a new team based on a collaborative, transparent and highly technical team culture.",
      employmentType: "Full-Time",
      requiredSkills: [
        "JavaScript",
        "HTML",
        "CSS",
        "iOS",
        "Spring Boot",
        "Android",
        "Java",
        "NodeJs",
        "Typescript",
        "React",
        "Kotlin",
        "Java",
        "Swift",
      ],
      workplaceType: "Hybrid",
      role: "Full Stack",
      workLevel: "Mid-Senior level",
      location: {
        city: "Kleinmachnow",
        country: "Germany",
      },
      salary: {
        type: "EXACT",
        maxAmount: 120000,
        frequency: "Year",
      },
      applied: 0,
      shortlisted: 0,
      interviewed: 0,
      rejected: 0,
      yearsOfExperience: 10,
      createdAt: "2024-06-28 05:40:48",
      requirements: [
        "Understand requirements of new products and translate these requirements into a scalable software architecture.",
        "Implement features for the eBay iOS app.",
        "Assure delivery of high-quality software by setting up robust CI/CD pipelines, designing and writing tests, contributing to code reviews and code debugging, and by writing documentation.",
        "Own major features from design phase to coding, testing, deployment and support.",
        "Collaborate with cross-functional teams to define, design and deliver new features.",
        "Become a domain expert of the highly complex ecosystem of payments within eBay.",
      ],
      statistics: {
        applied: -1,
        resumeReviewed: -1,
        shortlisted: -1,
        rejected: -1,
        preScreenRequested: -1,
        preScreenCompleted: -1,
        codingInterviewRequested: -1,
        codingInterviewCompleted: -1,
      },
    },
    {
      jobId: "job_6",
      title: "Staff Fullstack Engineer",
      status: "Published",
      jobDescription:
        "We are about to launch a brand-new engineering hub in Germany. Several new engineering teams within the area of payments will be created from scratch in our Dreilinden office close to Berlin. We are looking for a Staff Software Engineer, Full Stack (d/f/m) who will be part of one of these new teams and who can help us build exciting products for our financial services at eBay. You will be working on new experiences for millions of customers, such as supporting our sellers in understanding finances better and enabling seamless business operations. You will lead the development of modern Java/Spring Boot web applications by developing system designs, helping to define the technical roadmap, steering the team on all technical aspects, and implementing code. You will report to a Senior Manager of engineering, as well as work closely with the wider engineering team of the new engineering hub. It’s a unique opportunity to be part of a new team based on a collaborative, transparent and highly technical team culture.",
      employmentType: "Full-Time",
      requiredSkills: [
        "HTML",
        "CSS",
        "NodeJS",
        "Java",
        "Spring Boot",
        "J2EE",
        "React",
        "TypeScript",
      ],
      workplaceType: "Hybrid",
      role: "Full Stack",
      workLevel: "Mid-Senior level",
      location: {
        city: "Kleinmachnow",
        country: "Germany",
      },
      salary: {
        type: "EXACT",
        maxAmount: 120000,
        frequency: "Year",
      },
      applied: 0,
      shortlisted: 0,
      interviewed: 0,
      rejected: 0,
      yearsOfExperience: 7,
      createdAt: "2024-06-28 05:40:49",
      requirements: [
        "Understand requirements of new products and translate these requirements into a scalable software architecture.",
        "Implement features for the eBay iOS app.",
        "Assure delivery of high-quality software by setting up robust CI/CD pipelines, designing and writing tests, contributing to code reviews and code debugging, and by writing documentation.",
        "Own major features from design phase to coding, testing, deployment and support.",
        "Collaborate with cross-functional teams to define, design and deliver new features.",
        "Become a domain expert of the highly complex ecosystem of payments within eBay.",
      ],
      statistics: {
        applied: -1,
        resumeReviewed: -1,
        shortlisted: -1,
        rejected: -1,
        preScreenRequested: -1,
        preScreenCompleted: -1,
        codingInterviewRequested: -1,
        codingInterviewCompleted: -1,
      },
    },
    {
      jobId: "job_7",
      title: "Senior Fullstack Engineer",
      status: "Published",
      jobDescription:
        "We are about to launch a brand-new engineering hub in Germany. Several new engineering teams within the area of payments will be created from scratch in our Dreilinden office close to Berlin. We are looking for a Staff Software Engineer, Full Stack (d/f/m) who will be part of one of these new teams and who can help us build exciting products for our financial services at eBay. You will be working on new experiences for millions of customers, such as supporting our sellers in understanding finances better and enabling seamless business operations. You will lead the development of modern Java/Spring Boot web applications by developing system designs, helping to define the technical roadmap, steering the team on all technical aspects, and implementing code. You will report to a Senior Manager of engineering, as well as work closely with the wider engineering team of the new engineering hub. It’s a unique opportunity to be part of a new team based on a collaborative, transparent and highly technical team culture.",
      employmentType: "Full-Time",
      requiredSkills: [
        "HTML",
        "CSS",
        "NodeJS",
        "Java",
        "Spring Boot",
        "J2EE",
        "React",
        "TypeScript",
      ],
      workplaceType: "Hybrid",
      role: "Full Stack",
      workLevel: "Mid-Senior level",
      location: {
        city: "Kleinmachnow",
        country: "Germany",
      },
      salary: {
        type: "EXACT",
        maxAmount: 120000,
        frequency: "Year",
      },
      applied: 0,
      shortlisted: 0,
      interviewed: 0,
      rejected: 0,
      yearsOfExperience: 5,
      createdAt: "2024-06-28 05:40:50",
      requirements: [
        "Understand requirements of new products and translate these requirements into a scalable software architecture.",
        "Implement features for the eBay iOS app.",
        "Assure delivery of high-quality software by setting up robust CI/CD pipelines, designing and writing tests, contributing to code reviews and code debugging, and by writing documentation.",
        "Own major features from design phase to coding, testing, deployment and support.",
        "Collaborate with cross-functional teams to define, design and deliver new features.",
        "Become a domain expert of the highly complex ecosystem of payments within eBay.",
      ],
      statistics: {
        applied: -1,
        resumeReviewed: -1,
        shortlisted: -1,
        rejected: -1,
        preScreenRequested: -1,
        preScreenCompleted: -1,
        codingInterviewRequested: -1,
        codingInterviewCompleted: -1,
      },
    },
  ],
};
const initialJobStateGodMode: JobState = {
  stateName: "JobState",
  isGodModeOn: true,
  jobDetails: [
    {
      jobId: "x_job",
      title: "Full Stack Engineer",
      status: "Published",
      jobDescription:
        "Fulloop is seeking a highly skilled and experienced Full Stack Engineer to join our innovative team in Santa Clara. As a Full Stack Engineer, you will be responsible for developing and maintaining scalable web applications and backend services that power our platform. This role requires a deep understanding of modern web technologies and the ability to work collaboratively in a fast-paced environment. You will work closely with cross-functional teams to deliver high-quality solutions that meet our business needs.",
      employmentType: "Full-Time",
      requiredSkills: [
        "HTML",
        "CSS",
        "JavaScript",
        "React",
        "NodeJS",
        "TypeScript",
        "Java",
        "Spring Boot",
        "PostgreSQL",
        "SQL",
        "Redux",
        "AWS Cloud",
      ],
      workplaceType: "Hybrid",
      role: "Full Stack",
      workLevel: "Mid-Senior level",
      location: {
        city: "Santa Clara",
        country: "USA",
      },
      salary: {
        type: "EXACT",
        maxAmount: 120000,
        frequency: "Year",
      },
      applied: 0,
      shortlisted: 0,
      interviewed: 0,
      rejected: 0,
      yearsOfExperience: 5,
      createdAt: "2024-06-29 05:40:47",
      requirements: [
        "Bachelor’s Degree in Computer Science or a related field.",
        "At least 5 years of professional experience in full-stack development.",
        "Proficiency in front-end technologies such as HTML, CSS, JavaScript, and React.",
        "Experience with back-end development using NodeJS, Java, and Spring Boot.",
        "Strong knowledge of TypeScript and its application in large-scale projects.",
        "Experience with relational databases, specifically PostgreSQL and SQL.",
        "Proficiency in state management libraries like Redux.",
        "Experience with cloud services, particularly AWS Cloud.",
        "Solid understanding of CI/CD pipelines, automated testing, and code reviews.",
        "Ability to write clean, maintainable, and testable code.",
        "Strong problem-solving skills and attention to detail.",
        "Excellent communication and collaboration skills.",
        "Ability to work in a fast-paced, agile development environment.",
        "Experience with Agile/Scrum methodologies is a plus.",
      ],
      statistics: {
        applied: -1,
        resumeReviewed: -1,
        shortlisted: -1,
        rejected: -1,
        preScreenRequested: -1,
        preScreenCompleted: -1,
        codingInterviewRequested: -1,
        codingInterviewCompleted: -1,
      },
    },
    {
      jobId: "fulloop_job_2",
      title: "Staff Full Stack Manager",
      status: "Published",
      jobDescription:
        "Fulloop is looking for a Staff Full Stack Manager to lead our team of full-stack engineers in Santa Clara. You will oversee the development of modern web applications, native mobile apps, and backend services. This role requires strong leadership skills and the ability to manage both technical and personal aspects of the team.",
      employmentType: "Full-Time",
      requiredSkills: [
        "JavaScript",
        "HTML",
        "CSS",
        "NodeJS",
        "React",
        "TypeScript",
        "Java",
        "Spring Boot",
      ],
      workplaceType: "Hybrid",
      role: "Full Stack",
      workLevel: "Mid-Senior level",
      location: {
        city: "Santa Clara",
        country: "USA",
      },
      salary: {
        type: "EXACT",
        maxAmount: 140000,
        frequency: "Year",
      },
      applied: 0,
      shortlisted: 0,
      interviewed: 0,
      rejected: 0,
      yearsOfExperience: 10,
      createdAt: "2024-06-29 05:40:48",
      requirements: [
        "Lead a team of full-stack engineers in developing web and mobile applications.",
        "Define technical roadmaps and system architectures.",
        "Collaborate with designers, product managers, and other engineers to deliver high-quality solutions.",
        "Ensure the team follows best practices in coding, testing, and deployment.",
        "Mentor team members and support their career growth.",
      ],
      statistics: {
        applied: -1,
        resumeReviewed: -1,
        shortlisted: -1,
        rejected: -1,
        preScreenRequested: -1,
        preScreenCompleted: -1,
        codingInterviewRequested: -1,
        codingInterviewCompleted: -1,
      },
    },
  ],
};

export const jobSlice = createSlice({
  name: "job",
  initialState: initialJobState,
  reducers: {
    setJobDetails: (state, action: PayloadAction<JobDetails[]>) => {
      state.jobDetails = action.payload;
    },
    addJobAppliedCount(
      state,
      action: PayloadAction<{
        jobId: string;
        addCount: number;
      }>
    ) {
      const job = state.jobDetails.find(
        (job) => job.jobId === action.payload.jobId
      );
      if (job) {
        job.statistics.applied =
          job.statistics.applied + action.payload.addCount;
      }
    },
    updateJobDetails: (state, action: PayloadAction<JobDetails>) => {
      const index = state.jobDetails.findIndex(
        (job) => job.jobId === action.payload.jobId
      );
      if (index !== -1) {
        state.jobDetails[index] = action.payload;
      }
    },
    appendInternalToJobIds(state) {
      state.jobDetails = state.jobDetails.map((job) => {
        if (!job.jobId.startsWith("internal_")) {
          return { ...job, jobId: `internal_${job.jobId}` };
        }
        return job;
      });
    },
    setGodMode: (state, action: PayloadAction<boolean>) => {
      state.isGodModeOn = action.payload;
      state.jobDetails = action.payload
        ? initialJobStateGodMode.jobDetails
        : initialJobState.jobDetails;
    },
  },
});

export const {
  setJobDetails,
  updateJobDetails,
  appendInternalToJobIds,
  addJobAppliedCount,
  setGodMode,
} = jobSlice.actions;
export default jobSlice.reducer;
export { initialJobState };
