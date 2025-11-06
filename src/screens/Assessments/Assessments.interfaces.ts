export interface Assessments {
  name: string;
  type: number;
  noOfQuestions: number;
  minQuestionsToAnswer: number;
  timeDuration: number;
  status: number;
  createdDate: string;
  updatedDate: string;
  createdBy: number;
  updatedBy: number;
  imagePath: string;
  clubId: number;
  clubName: string;
  assessmentQuizId: number;
}

export interface Question {
  assessmentQuizQuestionsId: number;
  assessmentQuizId: number;
  question: string;
}

export interface ParsedQuestion {
  question: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctAnswer: string;
  imagePath?: string;
}

export interface AssessmentSubmission {
  assessmnetQuizId: number;
  timeTakenToComplete: number;
  questionAnswerMap: {
    [questionId: number]: string | null;
  };
}

export interface Results {
  userAttemptsAqId: number;
  userId: number;
  assessmentQuizId: number;
  timeDurration: number;
  noOfCorrectAns: number;
  passOrFail: number;
  attemptDate: string;
  username: any;
  clubId: number;
  noOfQnsAnswerred: number;
}

export interface AssessmentInfoRowProps {
  icon: any;
  text: string;
}
