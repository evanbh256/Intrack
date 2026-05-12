import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { generateNudgeEmail } from '@/lib/gemini';

export async function POST(request: Request) {
  try {
    const { applicationId } = await request.json();

    if (!applicationId) {
      return NextResponse.json({ error: 'applicationId is required' }, { status: 400 });
    }

    const app = await prisma.application.findUnique({
      where: { id: applicationId },
      include: { resumeVersion: true },
    });

    if (!app) {
      return NextResponse.json({ error: 'Application not found' }, { status: 404 });
    }

    if (!app.resumeVersion?.extractedText) {
      return NextResponse.json(
        { error: 'No resume text available. Please upload and link a resume first.' },
        { status: 400 }
      );
    }

    const email = await generateNudgeEmail(
      app.jobDescription,
      app.resumeVersion.extractedText,
      app.company,
      app.position
    );

    // Save the draft
    const draft = await prisma.nudgeDraft.create({
      data: {
        applicationId: app.id,
        subject: email.subject,
        body: email.body,
      },
    });

    return NextResponse.json({ draft });
  } catch (error) {
    console.error('Nudge generation failed:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to generate nudge' },
      { status: 500 }
    );
  }
}
