import { GoogleGenAI } from '@google/genai';

import { prisma } from './db';

let ai: GoogleGenAI | null = null;
let currentKey: string | null = null;

async function getClient(): Promise<GoogleGenAI> {
  const settings = await prisma.settings.findUnique({ where: { id: 'default' } });
  const apiKey = settings?.geminiApiKey || process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey === 'your-gemini-api-key-here') {
    throw new Error('GEMINI_API_KEY is not configured in Settings. Please add it via the Settings menu.');
  }

  if (!ai || currentKey !== apiKey) {
    ai = new GoogleGenAI({ apiKey });
    currentKey = apiKey;
  }
  return ai;
}

interface NudgeEmail {
  subject: string;
  body: string;
}

export async function generateNudgeEmail(
  jobDescription: string,
  resumeText: string,
  company: string,
  position: string,
  contactName?: string
): Promise<NudgeEmail> {
  const client = await getClient();

  const prompt = `You are a career advisor specializing in tech internships. Given the following job description and resume, generate a professional follow-up email that highlights SPECIFIC technical overlaps between the candidate's experience and the job requirements.

COMPANY: ${company}
POSITION: ${position}
${contactName ? `CONTACT: ${contactName}` : ''}

--- JOB DESCRIPTION ---
${jobDescription}

--- CANDIDATE RESUME ---
${resumeText}

--- INSTRUCTIONS ---
The email must:
1. Reference a specific skill, project, or methodology from the resume that DIRECTLY maps to a JD requirement
2. Be concise (under 150 words in the body)
3. Sound genuine and conversational, NOT templated
4. Include a clear call-to-action (e.g., "Would love to discuss..." or "Happy to share more about...")
5. NOT repeat the subject line content in the email body opening

Return ONLY valid JSON in this exact format (no markdown fencing):
{"subject": "...", "body": "..."}`;

  const response = await client.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
  });

  const text = response.text?.trim() || '';
  
  // Strip markdown code fences if present
  const cleaned = text.replace(/^```(?:json)?\n?/i, '').replace(/\n?```$/i, '').trim();

  try {
    const parsed = JSON.parse(cleaned) as NudgeEmail;
    return parsed;
  } catch {
    // Fallback: treat the whole response as email body
    return {
      subject: `Following up on ${position} application at ${company}`,
      body: text,
    };
  }
}
