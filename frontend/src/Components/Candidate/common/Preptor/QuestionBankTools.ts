export class Question {
    public name: string;
    public warmup: string[];
    public warmupAnswers: string[];
    public question: string;
    public starterCode: string;
    public example: string;
    public answer: string;
    public followup: string;
    public difficulty: string;
    public testcases: string;
    public testcaseAnswers: string;

    constructor (){
        this.name = "";
        this.warmup = [];
        this.warmupAnswers = [];
        this.question = "";
        this.starterCode = "";
        this.example = "";
        this.answer = "";
        this.followup = "";
        this.difficulty = "";
        this.testcases = "";
        this.testcaseAnswers = "";
    }
}

export class QuestionBank {
    questions: Question[];

    constructor (){
        this.questions = [];
    }

    getQuestion(): Question | null{
        if (this.questions.length === 0) {
            return null; // Return null if there are no questions
        }
        const randidx = Math.floor(Math.random() * this.questions.length);

        return this.questions[randidx];
    }
}

