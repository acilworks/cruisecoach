import { NextRequest, NextResponse } from "next/server";
import { listeningWorkflow, startEvent, stopEvent } from "@/lib/listeningWorkflow";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const role = searchParams.get("role");
  const lessonIndexStr = searchParams.get("lessonIndex");

  if (!role || !lessonIndexStr) {
    return NextResponse.json({ error: "Role and lessonIndex are required" }, { status: 400 });
  }

  const lessonIndex = parseInt(lessonIndexStr, 10);
  if (isNaN(lessonIndex)) {
    return NextResponse.json({ error: "Invalid lessonIndex" }, { status: 400 });
  }

  try {
    const { sendEvent, stream } = listeningWorkflow.createContext();
    sendEvent(startEvent.with({ role, lessonIndex }));
    const results = await stream.until(stopEvent).toArray();
    const data = results[results.length - 1].data;
    
    return NextResponse.json(data, {
      headers: {
        "Cache-Control": "no-store, max-age=0, must-revalidate",
      },
    });
  } catch (error: any) {
    console.error("Listening workflow execution error:", error);
    return NextResponse.json({ error: error.message || "Failed to generate lesson" }, { status: 500 });
  }
}
