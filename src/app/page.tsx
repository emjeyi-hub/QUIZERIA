"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { UploadZone } from "@/components/UploadZone";
import { SettingsPanel } from "@/components/SettingsPanel";
import { QuizPlayer } from "@/components/QuizPlayer";
import { ResultsSummary } from "@/components/ResultsSummary";
import { Quiz, QuizSettings, QuizResult } from "@/types/quiz";
import { BookOpenCheck, Brain, Sparkles } from "lucide-react";

export default function Home() {
  const [step, setStep] = useState<"upload" | "settings" | "quiz" | "results">("upload");
  const [extractedText, setExtractedText] = useState("");
  const [fileName, setFileName] = useState("");
  const [settings, setSettings] = useState<QuizSettings>({
    numQuestions: 5,
    difficulty: "Medium",
    style: "mixed",
    language: "English",
  });
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [result, setResult] = useState<any>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleUploadSuccess = (text: string, name: string) => {
    setExtractedText(text);
    setFileName(name);
    setStep("settings");
    setError(null);
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    setError(null);
    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: extractedText, settings, fileName }),
      });

      const data = await response.json();
      if (data.error) {
        setError(data.error);
      } else {
        setQuiz(data);
        setStep("quiz");
      }
    } catch (err) {
      setError("Failed to generate quiz. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleQuizComplete = (quizResult: any) => {
    setResult(quizResult);
    setStep("results");
  };

  const reset = () => {
    setStep("upload");
    setExtractedText("");
    setQuiz(null);
    setResult(null);
    setError(null);
  };

  return (
    <main className="min-h-screen bg-background flex flex-col items-center justify-center py-12 px-4 relative overflow-hidden">
      {/* Decorative Elements */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden -z-10">
        <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-500/5 rounded-full blur-[120px]" />
      </div>

      <div className="w-full max-w-6xl">
        {/* Header */}
        <div className="text-center mb-12">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-center gap-3 mb-4"
          >
            <div className="p-3 bg-primary rounded-2xl shadow-lg shadow-primary/20">
              <Brain className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-black tracking-tight">Quizeria</h1>
          </motion.div>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-lg text-muted-foreground max-w-xl mx-auto"
          >
            Transform your study materials into intelligent, personalized quizzes in seconds.
          </motion.p>
        </div>

        <AnimatePresence mode="wait">
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mb-8 p-4 bg-destructive/10 border border-destructive/20 text-destructive rounded-xl text-center flex items-center justify-center gap-2 max-w-2xl mx-auto"
            >
              <Sparkles className="w-4 h-4" />
              {error}
            </motion.div>
          )}

          {step === "upload" && (
            <motion.div
              key="upload"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <UploadZone
                onUploadSuccess={handleUploadSuccess}
                onUploadError={setError}
              />
            </motion.div>
          )}

          {step === "settings" && (
            <motion.div
              key="settings"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <SettingsPanel
                settings={settings}
                onSettingsChange={setSettings}
                onGenerate={handleGenerate}
                isGenerating={isGenerating}
              />
            </motion.div>
          )}

          {step === "quiz" && quiz && (
            <motion.div
              key="quiz"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <QuizPlayer
                quiz={quiz}
                onComplete={handleQuizComplete}
                onExit={reset}
              />
            </motion.div>
          )}

          {step === "results" && quiz && result && (
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <ResultsSummary
                quiz={quiz}
                result={result}
                onRestart={reset}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer info */}
      {step === "upload" && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl w-full text-center"
        >
          <div className="space-y-2">
            <div className="text-primary font-bold">1. Upload</div>
            <p className="text-sm text-muted-foreground">Drop your PDF notes or handouts</p>
          </div>
          <div className="space-y-2">
            <div className="text-primary font-bold">2. Configure</div>
            <p className="text-sm text-muted-foreground">Set difficulty and question count</p>
          </div>
          <div className="space-y-2">
            <div className="text-primary font-bold">3. Master</div>
            <p className="text-sm text-muted-foreground">Test your knowledge instantly</p>
          </div>
        </motion.div>
      )}
    </main>
  );
}
