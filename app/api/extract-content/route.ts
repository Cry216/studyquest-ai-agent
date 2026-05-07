import { NextResponse } from "next/server";
import { extractFileContent } from "@/lib/fileExtraction";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let formData: FormData;

  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Invalid upload request." },
      { status: 400 },
    );
  }

  const fileValue = formData.get("file");

  if (!(fileValue instanceof File)) {
    return NextResponse.json(
      { error: "A file is required." },
      { status: 400 },
    );
  }

  try {
    const arrayBuffer = await fileValue.arrayBuffer();
    const extracted = await extractFileContent({
      fileName: fileValue.name,
      mimeType: fileValue.type,
      bytes: new Uint8Array(arrayBuffer),
    });

    return NextResponse.json(extracted);
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Content extraction failed.",
      },
      { status: 400 },
    );
  }
}
