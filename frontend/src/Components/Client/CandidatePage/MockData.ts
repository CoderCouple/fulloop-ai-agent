// export const CodingMetricsMock = [
//   { title: "Problem Solving", idealScore: 7, score: 7 },
//   { title: "Coding", idealScore: 7, score: 8 },
//   { title: "Debugging", idealScore: 6, score: 6 },
//   { title: "Optimization", idealScore: 7, score: 7 },
//   { title: "Communication", idealScore: 7, score: 4 },
//   { title: "Code Quality", idealScore: 7, score: 8 },
// ];

// src/mocks/mockPreScreenDetails.ts
export const mockPreScreenDetails =
    {
      result: {
          preScreenDetails: {
              evaluation: {
                  preScreeningScores: {
                      overall: 7.0,
                      subjectMatterExpertise: 8.0,
                      primarySkillLevel: 9.0,
                      resumeAuthenticity: 8.0,
                      communication: 9.0,
                      conceptClarity: 10.0
                  },
                  preScreeningFeedback: {
                      positives: [
                          "positive 1"
                      ],
                      negatives: [
                          "negative 1"
                      ],
                      overall: "",
                      subjectMatterExpertise: "",
                      primarySkillLevel: "",
                      resumeAuthenticity: "",
                      communication: "",
                      conceptClarity: ""
                  },
                  interviewerScores: {
                      overall: 7.5
                  },
                  interviewerFeedback: {
                      overall: "This is interviewer's overall feedback"
                  }
              },
              interview: [
                  {
                      questionId: "question_1",
                      question: "Question 1?",
                      questionSource: "JD",
                      questionTags: [
                          "Java",
                          "Android"
                      ],
                      significanceFactor: 0.8,
                      answer: "Answer 1.",
                      followUpQuestions: [
                          {
                              questionId: "question_follow_up_1",
                              question: "Question 1 Follow-up?",
                              answer: "Answer for Question 1 Follow-up"
                          },
                          {
                              questionId: "question_follow_up_2",
                              question: "Question 1 Follow-up 2?",
                              answer: "Answer for Question 1 Follow-up 2"
                          }
                      ]
                  }
              ]
          }
      },
      statusCode: 200 
}
