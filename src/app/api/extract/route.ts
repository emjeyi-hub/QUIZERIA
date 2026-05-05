import { NextRequest, NextResponse } from "next/server";
// @ts-ignore
import pdf from "pdf-parse/lib/pdf-parse.js";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    
    // Use the stable 1.1.1 version syntax
    const data = await pdf(buffer);

    if (!data.text || data.text.trim().length === 0) {
      return NextResponse.json(
        { error: "This PDF appears to be empty or a scanned image. Please upload a text-based PDF." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      text: data.text,
      numpages: data.numpages,
    });
  } catch (error: any) {
    console.error("PDF Extraction Error:", error);
    return NextResponse.json(
      { error: `Extraction failed: ${error.message || "Unknown error"}` },
      { status: 500 }
    );
  }
}
