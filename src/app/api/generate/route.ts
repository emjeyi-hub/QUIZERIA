import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "Groq API Key is missing. Please add GROQ_API_KEY to your .env.local file." },
        { status: 500 }
      );
    }

    const { text, settings } = await req.json();

    if (!text || !settings) {
      return NextResponse.json({ error: "Missing text or settings" }, { status: 400 });
    }

    const url = "https://api.groq.com/openai/v1/chat/completions";

    const prompt = `
      You are an expert quiz generator. Create a multiple-choice quiz based STRICTLY on the following content:
      
      CONTENT:
      ${text.substring(0, 20000)}
      
      RULES:
      1. Questions: ${settings.numQuestions}
      2. Difficulty: ${settings.difficulty}
      3. Language: ${settings.language}
      4. STYLE: ${settings.style}
      5. Correct Answer Distribution: Ensure the correct answers are distributed evenly across A, B, C, and D.
      
      JSON STRUCTURE:
      {
        "title": "Quiz Title",
        "questions": [
          {
            "id": "q1",
            "text": "The question...",
            "options": {
              "A": "Option 1",
              "B": "Option 2",
              "C": "Option 3",
              "D": "Option 4"
            },
            "correctAnswer": "A",
            "explanation": "Brief explanation"
          }
        ]
      }
    `;

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          { role: "system", content: "You are a quiz generation assistant that outputs only valid JSON." },
          { role: "user", content: prompt }
        ],
        temperature: 0.7,
        response_format: { type: "json_object" }
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || `Groq API returned ${response.status}`);
    }

    const data = await response.json();
    let quizData = JSON.parse(data.choices[0].message.content);

    // ADVANCED SHUFFLING LOGIC
    if (quizData.questions && Array.isArray(quizData.questions)) {
      // 1. First, shuffle the order of the questions themselves
      quizData.questions = quizData.questions
        .map((q: any) => ({ q, sort: Math.random() }))
        .sort((a: any, b: any) => a.sort - b.sort)
        .map(({ q }: any) => {
          // 2. For each question, shuffle the options (A, B, C, D)
          const optionEntries = Object.entries(q.options);
          const correctText = q.options[q.correctAnswer];
          
          // Shuffle the option values
          const shuffledValues = optionEntries
            .map(([_, val]) => val)
            .sort(() => Math.random() - 0.5);
            
          // Re-assign to A, B, C, D
          const newOptions: any = {};
          let newCorrectAnswer = "A";
          
          ["A", "B", "C", "D"].forEach((letter, index) => {
            newOptions[letter] = shuffledValues[index];
            if (shuffledValues[index] === correctText) {
              newCorrectAnswer = letter;
            }
          });
          
          return {
            ...q,
            options: newOptions,
            correctAnswer: newCorrectAnswer
          };
        });
    }

    return NextResponse.json(quizData);
  } catch (error: any) {
    console.error("Quiz Generation Error:", error);
    return NextResponse.json(
      { error: `Generation failed: ${error.message}` },
      { status: 500 }
    );
  }
}
