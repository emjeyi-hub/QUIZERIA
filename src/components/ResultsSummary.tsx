"use client";

import React from "react";
import { motion } from "framer-motion";
import { Trophy, RefreshCcw, Download, Share2, CheckCircle2, XCircle } from "lucide-react";
import { Quiz, QuizResult } from "@/types/quiz";
import { cn } from "@/lib/utils";

interface ResultsSummaryProps {
  quiz: Quiz;
  result: any;
  onRestart: () => void;
}

export function ResultsSummary({ quiz, result, onRestart }: ResultsSummaryProps) {
  const total = result.totalQuestions || 1;
  const percentage = Math.round((result.score / total) * 100);

  return (
    <div className="w-full max-w-3xl mx-auto px-4 py-12">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center space-y-6 mb-12"
      >
        <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-primary/10 mb-4">
          <Trophy className="w-12 h-12 text-primary" />
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight">Quiz Completed!</h1>
        <p className="text-xl text-muted-foreground">
          You scored <span className="text-primary font-bold">{result.score}</span> out of{" "}
          <span className="font-bold">{result.totalQuestions}</span>
        </p>

        <div className="w-full max-w-sm mx-auto h-4 bg-muted rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-primary"
            initial={{ width: 0 }}
            animate={{ width: `${percentage}%` }}
            transition={{ duration: 1, ease: "easeOut" }}
          />
        </div>
        <p className="text-2xl font-bold">{percentage}%</p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-12">
        <button
          onClick={onRestart}
          className="flex items-center justify-center gap-2 p-4 bg-primary text-primary-foreground rounded-xl font-bold hover:scale-[1.02] transition-all shadow-lg"
        >
          <RefreshCcw className="w-5 h-5" />
          Try Another Quiz
        </button>
        <button className="flex items-center justify-center gap-2 p-4 bg-muted text-foreground rounded-xl font-bold hover:bg-muted/80 transition-all">
          <Download className="w-5 h-5" />
          Export as PDF
        </button>
      </div>

      <div className="space-y-6">
        <h2 className="text-2xl font-bold">Review Answers</h2>
        <div className="space-y-4">
          {quiz.questions.map((q, idx) => {
            const answer = result.answers.find((a: any) => a.questionId === q.id);
            const isCorrect = answer?.isCorrect;

            return (
              <div
                key={q.id}
                className={cn(
                  "p-6 rounded-2xl border-2 transition-all",
                  isCorrect ? "border-green-500/20 bg-green-50/30 dark:bg-green-500/5" : "border-red-500/20 bg-red-50/30 dark:bg-red-500/5"
                )}
              >
                <div className="flex items-start gap-4">
                  <div className="mt-1">
                    {isCorrect ? (
                      <CheckCircle2 className="w-5 h-5 text-green-500" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-500" />
                    )}
                  </div>
                  <div className="space-y-2">
                    <p className="font-bold text-lg">
                      {idx + 1}. {q.text}
                    </p>
                    <p className="text-sm">
                      <span className="font-semibold text-muted-foreground mr-2">Your answer:</span>
                      <span className={cn(isCorrect ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400")}>
                        {q.options[answer?.selectedAnswer as keyof typeof q.options]}
                      </span>
                    </p>
                    {!isCorrect && (
                      <p className="text-sm">
                        <span className="font-semibold text-muted-foreground mr-2">Correct answer:</span>
                        <span className="text-green-600 dark:text-green-400">
                          {q.options[q.correctAnswer]}
                        </span>
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
