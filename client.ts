import { GoogleGenerativeAI } from "@google/generative-ai";

/**
 * Server-side only. This file must never be imported from a "use client"
 * component — it reads process.env.GEMINI_API_KEY directly.
 */

let cachedClient: GoogleGenerativeAI | null = null;

export function getGeminiClient(): GoogleGenerativeAI {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY is not set. Add it to .env.local (see .env.example)."
    );
  }

  if (!cachedClient) {
    cachedClient = new GoogleGenerativeAI(apiKey);
  }

  return cachedClient;
}

export function getGeminiModelName(): string {
  return process.env.GEMINI_MODEL || "gemini-1.5-flash";
}
