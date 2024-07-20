// src/features/jobSlice.ts
import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { State } from "../b2bStore";

export interface Analytics {
  applied: number;
  reviewed: number;
  shortListed: number;
  rejected: number;
}

export interface JobDetails {
  id: string;
  jobTitle: string;
  status: string;
  jobSummary: string;
  employmentType: string;
  requiredSkills: string[];
  workplaceType: string;
  role: string;
  workLevel: string;
  location: string;
  salary: number;
  frequency: string;
  applied: number;
  shortlisted: number;
  interviewed: number;
  rejected: number;
  yearsOfExperience: number;
  postTime: number;
  requirements: string[];
  analytics: Analytics;
}

export interface JobState extends State {
  jobDetails: JobDetails[];
}

const initialJobState: JobState = {
  stateName: "JobState",
  jobDetails: [
    {
      id: "job_1",
      jobTitle: "Senior iOS Engineer",
      status: "Published",
      jobSummary:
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
      location: "Kleinmachnow, Germany",
      salary: 120000,
      frequency: "Year",
      applied: 0,
      shortlisted: 0,
      interviewed: 0,
      rejected: 0,
      yearsOfExperience: 7,
      postTime: 4,
      requirements: [
        "Understand requirements of new products and translate these requirements into a scalable software architecture.",
        "Implement features for the eBay iOS app.",
        "Assure delivery of high-quality software by setting up robust CI/CD pipelines, designing and writing tests, contributing to code reviews and code debugging, and by writing documentation.",
        "Own major features from design phase to coding, testing, deployment and support.",
        "Collaborate with cross-functional teams to define, design and deliver new features.",
        "Become a domain expert of the highly complex ecosystem of payments within eBay.",
      ],
      analytics: {
        applied: -1,
        reviewed: -1,
        shortListed: -1,
        rejected: -1,
      },
    },
    {
      id: "job_2",
      jobTitle: "iOS Engineer",
      status: "Published",
      jobSummary:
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
      location: "Kleinmachnow, Germany",
      salary: 120000,
      frequency: "Year",
      applied: 0,
      shortlisted: 0,
      interviewed: 0,
      rejected: 0,
      yearsOfExperience: 2,
      postTime: 4,
      requirements: [
        "Bachelor’s Degree in Computer Science or similar technical degree, with 2 years of experience designing and developing iOS applications.",
        "Broad knowledge of design patterns and technologies used in designing iOS applications.",
        "Proficiency and hands-on experiences in iOS development using Swift / Objective-C, and SwiftUI.",
        "Working knowledge of tools such as Jira, Git, X-Code, debugging and profiling is required.",
        "Experience integrating with web services using HTTP / JSON / OpenAPI / TCP/IP, as well as knowledge about databases.",
        "eBay requires employees to be present in the Dreilinden office three days per week on average",
      ],
      analytics: {
        applied: -1,
        reviewed: -1,
        shortListed: -1,
        rejected: -1,
      },
    },
    {
      id: "job_3",
      jobTitle: "Android Engineer",
      status: "Published",
      jobSummary:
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
      location: "Kleinmachnow, Germany",
      salary: 130000,
      frequency: "Year",
      applied: 0,
      shortlisted: 0,
      interviewed: 0,
      rejected: 0,
      yearsOfExperience: 2,
      postTime: 4,
      requirements: [
        "Understand requirements of new products and translate these requirements into a scalable software architecture.",
        "Implement features for the eBay Android app.",
        "Assure delivery of high-quality software by setting up robust CI/CD pipelines, designing and writing tests, contributing to code reviews and code debugging, and by writing documentation.",
        "Own features from design phase to coding, testing, deployment and support.",
        "Collaborate with cross-functional teams to define, design and deliver new features.",
        "Become a domain expert of the highly complex ecosystem of payments within eBay.",
      ],
      analytics: {
        applied: -1,
        reviewed: -1,
        shortListed: -1,
        rejected: -1,
      },
    },
    {
      id: "job_4",
      jobTitle: "Senior Android Engineer",
      status: "Published",
      jobSummary:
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
      location: "Kleinmachnow, Germany",
      salary: 120000,
      frequency: "Year",
      applied: 0,
      shortlisted: 0,
      interviewed: 0,
      rejected: 0,
      yearsOfExperience: 7,
      postTime: 4,
      requirements: [
        "Understand requirements of new products and translate these requirements into a scalable software architecture.",
        "Implement features for the eBay iOS app.",
        "Assure delivery of high-quality software by setting up robust CI/CD pipelines, designing and writing tests, contributing to code reviews and code debugging, and by writing documentation.",
        "Own major features from design phase to coding, testing, deployment and support.",
        "Collaborate with cross-functional teams to define, design and deliver new features.",
        "Become a domain expert of the highly complex ecosystem of payments within eBay.",
      ],
      analytics: {
        applied: -1,
        reviewed: -1,
        shortListed: -1,
        rejected: -1,
      },
    },
    {
      id: "job_5",
      jobTitle: "Senior Software Manager",
      status: "Published",
      jobSummary:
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
      location: "Kleinmachnow, Germany",
      salary: 120000,
      frequency: "Year",
      applied: 0,
      shortlisted: 0,
      interviewed: 0,
      rejected: 0,
      yearsOfExperience: 10,
      postTime: 4,
      requirements: [
        "Understand requirements of new products and translate these requirements into a scalable software architecture.",
        "Implement features for the eBay iOS app.",
        "Assure delivery of high-quality software by setting up robust CI/CD pipelines, designing and writing tests, contributing to code reviews and code debugging, and by writing documentation.",
        "Own major features from design phase to coding, testing, deployment and support.",
        "Collaborate with cross-functional teams to define, design and deliver new features.",
        "Become a domain expert of the highly complex ecosystem of payments within eBay.",
      ],
      analytics: {
        applied: -1,
        reviewed: -1,
        shortListed: -1,
        rejected: -1,
      },
    },
    {
      id: "job_6",
      jobTitle: "Staff Fullstack Engineer",
      status: "Published",
      jobSummary:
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
      location: "Kleinmachnow, Germany",
      salary: 120000,
      frequency: "Year",
      applied: 0,
      shortlisted: 0,
      interviewed: 0,
      rejected: 0,
      yearsOfExperience: 7,
      postTime: 4,
      requirements: [
        "Understand requirements of new products and translate these requirements into a scalable software architecture.",
        "Implement features for the eBay iOS app.",
        "Assure delivery of high-quality software by setting up robust CI/CD pipelines, designing and writing tests, contributing to code reviews and code debugging, and by writing documentation.",
        "Own major features from design phase to coding, testing, deployment and support.",
        "Collaborate with cross-functional teams to define, design and deliver new features.",
        "Become a domain expert of the highly complex ecosystem of payments within eBay.",
      ],
      analytics: {
        applied: -1,
        reviewed: -1,
        shortListed: -1,
        rejected: -1,
      },
    },
    {
      id: "job_7",
      jobTitle: "Senior Fullstack Engineer",
      status: "Published",
      jobSummary:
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
      location: "Kleinmachnow, Germany",
      salary: 120000,
      frequency: "Year",
      applied: 0,
      shortlisted: 0,
      interviewed: 0,
      rejected: 0,
      yearsOfExperience: 5,
      postTime: 4,
      requirements: [
        "Understand requirements of new products and translate these requirements into a scalable software architecture.",
        "Implement features for the eBay iOS app.",
        "Assure delivery of high-quality software by setting up robust CI/CD pipelines, designing and writing tests, contributing to code reviews and code debugging, and by writing documentation.",
        "Own major features from design phase to coding, testing, deployment and support.",
        "Collaborate with cross-functional teams to define, design and deliver new features.",
        "Become a domain expert of the highly complex ecosystem of payments within eBay.",
      ],
      analytics: {
        applied: -1,
        reviewed: -1,
        shortListed: -1,
        rejected: -1,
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
    setAnalytics: (
      state,
      action: PayloadAction<{ jobId: string; analytics: Analytics }>
    ) => {
      const job = state.jobDetails.find(
        (job) => job.id === action.payload.jobId
      );
      if (job) {
        job.analytics = action.payload.analytics;
      }
    },
    addJobAppliedCount(state, action: PayloadAction<{
      jobId: string,
      addCount: number
    }>) {
      const job = state.jobDetails.find(
        (job) => job.id === action.payload.jobId
      );
      if (job) {
        job.analytics.applied = job.analytics.applied +  action.payload.addCount;
      }

    },
    updateJobDetails: (state, action: PayloadAction<JobDetails>) => {
      const index = state.jobDetails.findIndex(
        (job) => job.id === action.payload.id
      );
      if (index !== -1) {
        state.jobDetails[index] = action.payload;
      }
    },
    appendInternalToJobIds(state) {
      state.jobDetails = state.jobDetails.map(job => {
        if (!job.id.startsWith('internal_')) {
          return { ...job, id: `internal_${job.id}` };
        }
        return job;
      });
    },
  },
});

export const {
  setJobDetails,
  setAnalytics,
  updateJobDetails,
  appendInternalToJobIds,
  addJobAppliedCount
} = jobSlice.actions;
export default jobSlice.reducer;
export { initialJobState };
