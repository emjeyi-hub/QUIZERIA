export type Difficulty = "Easy" | "Medium" | "Hard";
export type QuestionStyle = "definitions" | "concept-based" | "mixed";

export interface QuizSettings {
  numQuestions: number;
  difficulty: Difficulty;
  style: QuestionStyle;
  language: string;
}

export interface Question {
  id: string;
  text: string;
  options: {
    A: string;
    B: string;
    C: string;
    D: string;
  };
  correctAnswer: "A" | "B" | "C" | "D";
  explanation?: string;
}

export interface Quiz {
  title: string;
  questions: Question[];
  metadata: {
    generatedAt: string;
    sourceFile: string;
    settings: QuizSettings;
  };
}

export interface QuizResult {
  quizId: string;
  score: number;
  totalQuestions: number;
  answers: {
    questionId: string;
    selectedAnswer: string;
    isCorrect: boolean;
  }[];
  completedAt: string;
}
