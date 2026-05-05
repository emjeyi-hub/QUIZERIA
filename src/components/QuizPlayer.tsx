"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, ArrowLeft, Trophy, CheckCircle2, XCircle } from "lucide-react";
import { Quiz, Question } from "@/types/quiz";
import { cn } from "@/lib/utils";

interface QuizPlayerProps {
  quiz: Quiz;
  onComplete: (results: any) => void;
  onExit: () => void;
}

export function QuizPlayer({ quiz, onComplete, onExit }: QuizPlayerProps) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [answers, setAnswers] = useState<{ questionId: string; selectedAnswer: string; isCorrect: boolean }[]>([]);
  const [showFeedback, setShowFeedback] = useState(false);

  const currentQuestion = quiz.questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / quiz.questions.length) * 100;

  const handleAnswerSelect = (key: string) => {
    if (showFeedback) return;
    setSelectedAnswer(key);
  };

  const handleNext = () => {
    const isCorrect = selectedAnswer === currentQuestion.correctAnswer;
    const newAnswers = [
      ...answers,
      {
        questionId: currentQuestion.id,
        selectedAnswer: selectedAnswer!,
        isCorrect,
      },
    ];

    setAnswers(newAnswers);
    setShowFeedback(true);

    // Wait a bit to show feedback before moving to next or finishing
    setTimeout(() => {
      if (currentQuestionIndex < quiz.questions.length - 1) {
        setCurrentQuestionIndex(currentQuestionIndex + 1);
        setSelectedAnswer(null);
        setShowFeedback(false);
      } else {
        const score = newAnswers.filter((a) => a.isCorrect).length;
        onComplete({
          score,
          totalQuestions: quiz.questions.length,
          answers: newAnswers,
        });
      }
    }, 1500);
  };

  return (
    <div className="w-full max-w-3xl mx-auto px-4">
      <div className="mb-8 flex items-center justify-between">
        <button
          onClick={onExit}
          className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Exit Quiz
        </button>
        <div className="flex items-center gap-4">
          <span className="text-sm font-medium text-muted-foreground">
            Question {currentQuestionIndex + 1} of {quiz.questions.length}
          </span>
        </div>
      </div>

      <div className="w-full h-2 bg-muted rounded-full mb-12 overflow-hidden">
        <motion.div
          className="h-full bg-primary"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.5 }}
        />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentQuestionIndex}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="space-y-8"
        >
          <h2 className="text-2xl md:text-3xl font-bold leading-tight">
            {currentQuestion.text}
          </h2>

          <div className="grid grid-cols-1 gap-4">
            {Object.entries(currentQuestion.options).map(([key, value]) => {
              const isSelected = selectedAnswer === key;
              const isCorrect = key === currentQuestion.correctAnswer;
              const isWrong = isSelected && !isCorrect;

              return (
                <button
                  key={key}
                  onClick={() => handleAnswerSelect(key)}
                  className={cn(
                    "relative flex items-center p-6 rounded-2xl border-2 transition-all duration-300 text-left group",
                    isSelected
                      ? showFeedback
                        ? isCorrect
                          ? "border-green-500 bg-green-50 dark:bg-green-500/10"
                          : "border-red-500 bg-red-50 dark:bg-red-500/10"
                        : "border-primary bg-primary/5"
                      : "border-muted hover:border-primary/50 hover:bg-muted/50",
                    showFeedback && isCorrect && !isSelected && "border-green-500/50 bg-green-50/50 dark:bg-green-500/5"
                  )}
                  disabled={showFeedback}
                >
                  <span
                    className={cn(
                      "w-10 h-10 rounded-full flex items-center justify-center font-bold mr-4 shrink-0 transition-colors",
                      isSelected
                        ? showFeedback
                          ? isCorrect
                            ? "bg-green-500 text-white"
                            : "bg-red-500 text-white"
                          : "bg-primary text-white"
                        : "bg-muted group-hover:bg-primary/20 group-hover:text-primary"
                    )}
                  >
                    {key}
                  </span>
                  <span className="text-lg font-medium">{value}</span>
                  
                  {showFeedback && (
                    <div className="ml-auto">
                      {isCorrect && <CheckCircle2 className="w-6 h-6 text-green-500" />}
                      {isWrong && <XCircle className="w-6 h-6 text-red-500" />}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex justify-end pt-8">
            <button
              onClick={handleNext}
              disabled={!selectedAnswer || showFeedback}
              className="flex items-center gap-2 px-8 py-4 bg-primary text-primary-foreground rounded-xl font-bold text-lg hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:scale-100 shadow-xl"
            >
              {currentQuestionIndex === quiz.questions.length - 1
                ? "Finish Quiz"
                : "Next Question"}
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
