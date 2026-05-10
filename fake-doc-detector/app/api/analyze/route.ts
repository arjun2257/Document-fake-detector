import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

// Ensure your API Key is set in Vercel Environment Variables
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const buffer = await file.arrayBuffer();
    const base64File = Buffer.from(buffer).toString("base64");

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-pro" });

    const prompt = `
      Perform a forensic analysis on this document. Check for:
      1. Font consistency (mismatched weights or styles).
      2. Grammar and linguistic errors typical of fraud.
      3. Digital tampering artifacts.
      
      Return ONLY a JSON object with:
      {
        "font_score": 0-100,
        "grammar_score": 0-100,
        "final_percentage": 0-100,
        "reasoning": "string explanation"
      }
    `;

    const result = await model.generateContent([
      prompt,
      { inlineData: { data: base64File, mimeType: file.type } },
    ]);

    const response = await result.response;
    const text = response.text();
    
    // Clean code blocks and parse JSON safely
    const cleanedJson = text.replace(/```json|```/g, "").trim();
    const data = JSON.parse(cleanedJson);

    return NextResponse.json(data);
  } catch (error) {
    console.error("Analysis Error:", error);
    return NextResponse.json({ error: "Analysis failed" }, { status: 500 });
  }
}
