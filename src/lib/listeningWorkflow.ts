import { createWorkflow, workflowEvent } from "@llamaindex/workflow-core";
import prisma from "@/lib/db";

// Define the data interfaces
export interface StartData {
  programId: string;
  lessonIndex: number;
}

export interface DialogueTurn {
  id: string;
  speaker: "Q" | "A";
  text: string;
  voice: string;
}

export interface DialogueData {
  programId: string;
  lessonIndex: number;
  questions: any[];
  turns: DialogueTurn[];
}

export interface AudioData {
  programId: string;
  lessonIndex: number;
  turns: (DialogueTurn & { audioUrl: string })[];
}

// Define the workflow events
export const startEvent = workflowEvent<StartData>();
export const dialogueGenerationEvent = workflowEvent<DialogueData>();
export const audioPreparationEvent = workflowEvent<AudioData>();
export const stopEvent = workflowEvent<AudioData>();

// Create the workflow
export const listeningWorkflow = createWorkflow();

// Step 1: Load questions and create the dialogue script
listeningWorkflow.handle([startEvent], async (context, event) => {
  const { programId, lessonIndex } = event.data;

  // 1. Fetch questions for this program ID
  const questions = await prisma.question.findMany({
    where: { trainingProgramId: programId },
    orderBy: { createdAt: "asc" }
  });

  if (questions.length === 0) {
    throw new Error(`No questions found for program ID ${programId}`);
  }

  // 2. Fetch program name to determine lesson count and custom handling
  const program = await prisma.trainingProgram.findUnique({
    where: { id: programId }
  });
  const programName = program?.name || "";

  // 3. Select the questions for the current lesson
  // Cook Helper has 3 lessons, others have 2 lessons
  const totalLessons = programName === "Cook Helper" ? 3 : 2;
  const totalQuestions = questions.length;
  
  // Calculate questions per lesson
  const questionsPerLesson = Math.ceil(totalQuestions / totalLessons);
  const start = lessonIndex * questionsPerLesson;
  const end = Math.min(start + questionsPerLesson, totalQuestions);
  const lessonQuestions = questions.slice(start, end);

  // 4. Create the dialogue turns with natural transitions
  const turns: DialogueTurn[] = [];
  
  // Intro Q & A
  turns.push({
    id: "intro-q",
    speaker: "Q",
    text: `Good day. Thank you for joining us today for this ${programName} interview practice session. Let's begin.`,
    voice: "Joanna" // Female voice (Interviewer)
  });
  
  turns.push({
    id: "intro-a",
    speaker: "A",
    text: "Thank you for the opportunity. I am ready.",
    voice: "Brian" // Male voice (Applicant)
  });

  // Q&A loop
  lessonQuestions.forEach((q, index) => {
    let qText = q.questionText;
    // Format question with a leading lowercase letter if it's appended to a transition
    if (index === 0) {
      qText = `First, ${qText.charAt(0).toLowerCase() + qText.slice(1)}`;
    } else if (index === lessonQuestions.length - 1) {
      qText = `Finally, ${qText.charAt(0).toLowerCase() + qText.slice(1)}`;
    } else {
      qText = `Moving on to the next question. ${qText}`;
    }

    turns.push({
      id: `q-${q.id}`,
      speaker: "Q",
      text: qText,
      voice: "Joanna"
    });

    turns.push({
      id: `a-${q.id}`,
      speaker: "A",
      text: q.sampleAnswer,
      voice: "Brian"
    });
  });

  // Outro Q & A
  turns.push({
    id: "outro-q",
    speaker: "Q",
    text: "Excellent. That concludes our listening session for today. Keep practicing and good luck with your recruitment.",
    voice: "Joanna"
  });

  turns.push({
    id: "outro-a",
    speaker: "A",
    text: "Thank you very much. Have a great day.",
    voice: "Brian"
  });

  return dialogueGenerationEvent.with({
    programId,
    lessonIndex,
    questions: lessonQuestions,
    turns
  });
});

// Step 2: Prepare the audio URLs (pointing to our internal proxy)
listeningWorkflow.handle([dialogueGenerationEvent], async (context, event) => {
  const { programId, lessonIndex, turns } = event.data;

  // Map each turn to its TTS audio URL (using our local proxy)
  const turnsWithAudio = turns.map((turn) => {
    const encodedText = encodeURIComponent(turn.text);
    const audioUrl = `/api/listening/tts?voice=${turn.voice}&text=${encodedText}`;
    return {
      ...turn,
      audioUrl
    };
  });

  return audioPreparationEvent.with({
    programId,
    lessonIndex,
    turns: turnsWithAudio
  });
});

// Step 3: Finish and return the result
listeningWorkflow.handle([audioPreparationEvent], async (context, event) => {
  return stopEvent.with(event.data);
});
