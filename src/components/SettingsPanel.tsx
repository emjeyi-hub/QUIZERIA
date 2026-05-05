"use client";

import React from "react";
import { motion } from "framer-motion";
import { Settings2, BookOpen, BrainCircuit, Globe2 } from "lucide-react";
import { QuizSettings, Difficulty, QuestionStyle } from "@/types/quiz";
import { cn } from "@/lib/utils";

interface SettingsPanelProps {
  settings: QuizSettings;
  onSettingsChange: (settings: QuizSettings) => void;
  onGenerate: () => void;
  isGenerating: boolean;
}

export function SettingsPanel({
  settings,
  onSettingsChange,
  onGenerate,
  isGenerating,
}: SettingsPanelProps) {
  const difficulties: Difficulty[] = ["Easy", "Medium", "Hard"];
  const styles: { value: QuestionStyle; label: string }[] = [
    { value: "definitions", label: "Definitions" },
    { value: "concept-based", label: "Concepts" },
    { value: "mixed", label: "Mixed" },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-2xl mx-auto space-y-8 p-8 glass rounded-2xl subtle-shadow"
    >
      <div className="flex items-center gap-3 mb-6">
        <Settings2 className="w-6 h-6 text-primary" />
        <h2 className="text-2xl font-bold">Quiz Settings</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Number of Questions */}
        <div className="space-y-3">
          <label className="text-sm font-medium flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-primary" />
            Number of Questions
          </label>
          <input
            type="number"
            min={1}
            max={20}
            value={settings.numQuestions}
            onChange={(e) =>
              onSettingsChange({ ...settings, numQuestions: parseInt(e.target.value) })
            }
            className="w-full px-4 py-3 bg-muted/50 border border-border rounded-xl focus:ring-2 focus:ring-primary outline-none transition-all"
          />
        </div>

        {/* Difficulty */}
        <div className="space-y-3">
          <label className="text-sm font-medium flex items-center gap-2">
            <BrainCircuit className="w-4 h-4 text-primary" />
            Difficulty Level
          </label>
          <div className="flex gap-2">
            {difficulties.map((d) => (
              <button
                key={d}
                onClick={() => onSettingsChange({ ...settings, difficulty: d })}
                className={cn(
                  "flex-1 py-2 rounded-lg text-sm font-medium transition-all",
                  settings.difficulty === d
                    ? "bg-primary text-primary-foreground shadow-lg"
                    : "bg-muted/50 hover:bg-muted text-muted-foreground"
                )}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        {/* Question Style */}
        <div className="space-y-3">
          <label className="text-sm font-medium flex items-center gap-2">
            <Settings2 className="w-4 h-4 text-primary" />
            Question Style
          </label>
          <div className="grid grid-cols-3 gap-2">
            {styles.map((s) => (
              <button
                key={s.value}
                onClick={() => onSettingsChange({ ...settings, style: s.value })}
                className={cn(
                  "py-2 rounded-lg text-xs font-medium transition-all",
                  settings.style === s.value
                    ? "bg-primary text-primary-foreground shadow-lg"
                    : "bg-muted/50 hover:bg-muted text-muted-foreground"
                )}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* Language */}
        <div className="space-y-3">
          <label className="text-sm font-medium flex items-center gap-2">
            <Globe2 className="w-4 h-4 text-primary" />
            Language
          </label>
          <select
            value={settings.language}
            onChange={(e) =>
              onSettingsChange({ ...settings, language: e.target.value })
            }
            className="w-full px-4 py-3 bg-muted/50 border border-border rounded-xl focus:ring-2 focus:ring-primary outline-none transition-all appearance-none cursor-pointer"
          >
            <option value="English">English</option>
            <option value="Spanish">Spanish</option>
            <option value="French">French</option>
            <option value="German">German</option>
          </select>
        </div>
      </div>

      <button
        onClick={onGenerate}
        disabled={isGenerating}
        className="w-full py-4 bg-primary text-primary-foreground rounded-xl font-bold text-lg hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:scale-100 premium-gradient shadow-xl"
      >
        {isGenerating ? "Generating Quiz..." : "Start Generation"}
      </button>
    </motion.div>
  );
}
