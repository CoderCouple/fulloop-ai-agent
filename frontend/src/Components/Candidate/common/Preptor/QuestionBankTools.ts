import { Question, QUESTIONS } from "./QuestionBank";

export class QuestionBank {
    questions: Question[];
    currQuestion: Question|null;

    constructor (){
        this.questions = QUESTIONS;
        this.currQuestion = null;
    }

    getQuestion(): Question {
        if(this.currQuestion != null ) {
            return this.currQuestion;
        }
        const randidx = Math.floor(Math.random() * this.questions.length);

        return this.questions[randidx];
    }

    setSelectedQuestion(q: Question) {
        this.currQuestion = q;
    }

    getQuestionString(question: Question): String {
        return `
        Question: 
        ${question}

        Example: 
        ${question.example}`;
    }

    getOtherInfo(question: Question): String {
        return `testcases: 
            ${question.testcases}
            answers to testcases: 
            ${question.testcaseAnswers}
            followup question: 
            ${question.followup}`;
    }
}
