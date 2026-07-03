export interface EvaluationResult {
  grammarScore: number;
  vocabularyScore: number;
  fluencyScore: number;
  relevanceScore: number;
  confidenceScore: number;
  feedback: string;
  suggestedAnswer: string;
  overallScore: number;
  mistakes: string[];
  isMock?: boolean;
}

export async function evaluateAnswer(
  role: string,
  questionText: string,
  sampleAnswer: string,
  keywords: string,
  userTranscript: string
): Promise<EvaluationResult> {
  const model = process.env.OLLAMA_MODEL || "llama3.2";
  const url = process.env.OLLAMA_URL || "http://127.0.0.1:11434/api/chat";

  // Handle empty or extremely short answers before calling the LLM
  if (!userTranscript || userTranscript.trim().length < 5) {
    return {
      grammarScore: 0,
      vocabularyScore: 0,
      fluencyScore: 0,
      relevanceScore: 0,
      confidenceScore: 0,
      feedback: "No answer was recorded. Please turn on your microphone and speak your answer clearly to receive an evaluation.",
      suggestedAnswer: sampleAnswer,
      overallScore: 0,
      mistakes: ["No spoken response detected."],
    };
  }

  const prompt = `You are an expert Cruise Ship Galley Interview Coach.
Evaluate the candidate's spoken response for the following interview question:

Position/Role: ${role}
Question: ${questionText}
Sample/Standard Answer: "${sampleAnswer}"
Target Keywords to include: ${keywords}

Candidate's Spoken Answer: "${userTranscript}"

Analyze the spoken answer based on these criteria:
1. Grammar: Check for tense errors, subject-verb agreement, and structural issues.
2. Vocabulary: Evaluate if they use appropriate kitchen/galley and professional terms (e.g. sanitizing, USPH, safety, waste segregation).
3. Fluency: Assess the logical flow and clarity of speech.
4. Relevance: Check if they actually answered the question asked.
5. Confidence: Infer confidence based on sentence structure and word selection.

You MUST return a JSON object with exactly the following schema. Return ONLY the raw JSON. Do not write any markdown code blocks, do not write 'Here is your JSON', and do not include extra commentary.

{
  "grammarScore": <number 0 to 100>,
  "vocabularyScore": <number 0 to 100>,
  "fluencyScore": <number 0 to 100>,
  "relevanceScore": <number 0 to 100>,
  "confidenceScore": <number 0 to 100>,
  "feedback": "<detailed constructive feedback in English, highlighting what they did well and specific ways to improve, referencing cruise line standards>",
  "suggestedAnswer": "<an improved, professional, ship-appropriate version of their answer integrating the target keywords>",
  "overallScore": <number 0 to 100, which is the average of the 5 criteria>,
  "mistakes": [<list of specific grammatical, vocabulary, or professional errors as strings, e.g. "Used 'is' instead of 'are'", "Missed keyword 'sanitize' when discussing prep tables". If none, return empty array>]
}`;

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: model,
        messages: [
          {
            role: "user",
            content: prompt,
          },
        ],
        stream: false,
        format: "json",
      }),
      // Set a short timeout (e.g. 15 seconds) so it doesn't hang forever
      signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) {
      throw new Error(`Ollama returned status: ${response.status}`);
    }

    const data = await response.json();
    const content = data.message?.content;
    
    if (!content) {
      throw new Error("No content received from Ollama response.");
    }

    const parsed = JSON.parse(content.trim()) as EvaluationResult;
    return {
      ...parsed,
      isMock: false,
    };
  } catch (error) {
    console.warn("Failed to connect to local Ollama. Returning mock evaluation feedback.", error);
    
    // Generate a smart mock evaluation based on keyword matching to make the app fully usable offline!
    const lowerTranscript = userTranscript.toLowerCase();
    const keywordList = keywords.split(",").map((k) => k.trim().toLowerCase());
    const matchedKeywords = keywordList.filter((k) => lowerTranscript.includes(k));
    const keywordCoverage = keywordList.length > 0 ? matchedKeywords.length / keywordList.length : 1;

    const relevanceScore = Math.round(50 + keywordCoverage * 40);
    const vocabularyScore = Math.round(45 + keywordCoverage * 45);
    const grammarScore = 75; // Neutral default
    const fluencyScore = 70; // Neutral default
    const confidenceScore = 65; // Neutral default
    const overallScore = Math.round((relevanceScore + vocabularyScore + grammarScore + fluencyScore + confidenceScore) / 5);

    const missedKeywords = keywordList.filter((k) => !lowerTranscript.includes(k));
    const mistakes: string[] = [];
    if (missedKeywords.length > 0) {
      mistakes.push(`Did not mention key professional terms: ${missedKeywords.join(", ")}`);
    }

    return {
      grammarScore,
      vocabularyScore,
      fluencyScore,
      relevanceScore,
      confidenceScore,
      feedback: `(Ollama offline) Your response shows a basic understanding of the question. You matched ${matchedKeywords.length} out of ${keywordList.length} target keywords. To improve, try to incorporate more professional cruise terms.`,
      suggestedAnswer: sampleAnswer,
      overallScore,
      mistakes,
      isMock: true,
    };
  }
}
