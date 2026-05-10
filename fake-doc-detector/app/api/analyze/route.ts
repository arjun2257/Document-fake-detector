import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;
    if (!file) return NextResponse.json({ error: "No file uploaded" }, { status: 400 });

    const buffer = await file.arrayBuffer();
    const base64File = Buffer.from(buffer).toString("base64");

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-pro" });

    const prompt = `
      Analyze this document for potential fraud. Provide a JSON response with the following:
      1. font_score (0-100): 0 if fonts are consistent, 100 if fonts look tampered/mismatched.
      2. grammar_score (0-100): 0 if perfect, 100 if suspicious errors.
      3. metadata_warning: Any digital artifacts or editing signs.
      4. final_percentage: Overall probability that this document is fake.
      5. reasoning: A short explanation of the findings.
      Return ONLY valid JSON.
    `;

    const result = await model.generateContent([
      prompt,
      { inlineData: { data: base64File, mimeType: file.type } },
    ]);

    const responseText = result.response.text();
    const cleanedJson = responseText.replace(/```json|
```/g, "");
    return NextResponse.json(JSON.parse(cleanedJson));

  } catch (error) {
    return NextResponse.json({ error: "Analysis failed" }, { status: 500 });
  }
}