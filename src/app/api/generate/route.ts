import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "Groq API Key is missing. Please get one for free at console.groq.com and add GROQ_API_KEY to your .env.local file." },
        { status: 500 }
      );
    }

    const { text, settings } = await req.json();

    if (!text || !settings) {
      return NextResponse.json({ error: "Missing text or settings" }, { status: 400 });
    }

    // Using Groq API (OpenAI-compatible)
    const url = "https://api.groq.com/openai/v1/chat/completions";

    const prompt = `
      You are an expert quiz generator. Create a multiple-choice quiz based STRICTLY on the following content:
      
      CONTENT:
      ${text.substring(0, 20000)}
      
      RULES:
      1. Questions: ${settings.numQuestions}
      2. Difficulty: ${settings.difficulty}
      3. Language: ${settings.language}
      4. Each question MUST have exactly four answer choices (A, B, C, D).
      5. Answer choices must be terms/concepts only (max 3 words).
      6. Return ONLY a valid JSON object.
      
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
        model: "llama-3.3-70b-versatile", // Latest Llama 3.3 model
        messages: [
          { role: "system", content: "You are a quiz generation assistant that outputs only valid JSON." },
          { role: "user", content: prompt }
        ],
        temperature: 0.5,
        response_format: { type: "json_object" }
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || `Groq API returned ${response.status}`);
    }

    const data = await response.json();
    let quizData = JSON.parse(data.choices[0].message.content);

    // Force non-chronological order by shuffling the questions array in code
    if (quizData.questions && Array.isArray(quizData.questions)) {
      quizData.questions = quizData.questions
        .map((value: any) => ({ value, sort: Math.random() }))
        .sort((a: any, b: any) => a.sort - b.sort)
        .map(({ value }: any) => value);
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
