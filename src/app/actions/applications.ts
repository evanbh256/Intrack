'use server';

import { prisma } from '@/lib/db';
import { revalidatePath } from 'next/cache';

export type ApplicationStatus = 'DRAFT' | 'APPLIED' | 'NUDGE_READY' | 'NUDGE_SENT' | 'INTERVIEWING' | 'CLOSED';
export type CloseReason = 'REJECTION' | 'GHOSTED' | 'OFFER';
export type FailureStage = 'RESUME_SCREEN' | 'TECHNICAL' | 'BEHAVIORAL' | 'OTHER';

// Valid status transitions
const VALID_TRANSITIONS: Record<string, string[]> = {
  DRAFT: ['APPLIED', 'CLOSED'],
  APPLIED: ['NUDGE_READY', 'INTERVIEWING', 'CLOSED'],
  NUDGE_READY: ['NUDGE_SENT', 'INTERVIEWING', 'CLOSED'],
  NUDGE_SENT: ['INTERVIEWING', 'CLOSED'],
  INTERVIEWING: ['CLOSED'],
  CLOSED: ['DRAFT'], // Allow reopening
};

export async function createApplication(formData: FormData) {
  const company = formData.get('company') as string;
  const position = formData.get('position') as string;
  const url = formData.get('url') as string | null;
  const contactEmail = formData.get('contactEmail') as string | null;
  const jobDescription = formData.get('jobDescription') as string;
  const resumeVersionId = formData.get('resumeVersionId') as string | null;
  const notes = formData.get('notes') as string | null;

  if (!company || !position || !jobDescription) {
    throw new Error('Company, Position, and Job Description are required.');
  }

  await prisma.application.create({
    data: {
      company,
      position,
      url: url || null,
      contactEmail: contactEmail || null,
      jobDescription,
      resumeVersionId: resumeVersionId || null,
      notes: notes || null,
      status: 'DRAFT',
    },
  });

  revalidatePath('/');
}

export async function updateApplication(id: string, formData: FormData) {
  const company = formData.get('company') as string;
  const position = formData.get('position') as string;
  const url = formData.get('url') as string | null;
  const contactEmail = formData.get('contactEmail') as string | null;
  const jobDescription = formData.get('jobDescription') as string;
  const resumeVersionId = formData.get('resumeVersionId') as string | null;
  const notes = formData.get('notes') as string | null;

  await prisma.application.update({
    where: { id },
    data: {
      company,
      position,
      url: url || null,
      contactEmail: contactEmail || null,
      jobDescription,
      resumeVersionId: resumeVersionId || null,
      notes: notes || null,
    },
  });

  revalidatePath('/');
}

export async function updateStatus(
  id: string,
  newStatus: ApplicationStatus,
  extra?: { closeReason?: CloseReason; failureStage?: FailureStage }
) {
  const app = await prisma.application.findUnique({ where: { id } });
  if (!app) throw new Error('Application not found');

  const allowed = VALID_TRANSITIONS[app.status] || [];
  if (!allowed.includes(newStatus)) {
    throw new Error(`Cannot transition from ${app.status} to ${newStatus}`);
  }

  const updateData: Record<string, unknown> = { status: newStatus };

  if (newStatus === 'APPLIED') {
    updateData.appliedAt = new Date();
  }
  if (newStatus === 'NUDGE_SENT') {
    updateData.nudgeSentAt = new Date();
  }
  if (newStatus === 'CLOSED') {
    updateData.closeReason = extra?.closeReason || null;
    updateData.failureStage = extra?.failureStage || null;
  }

  await prisma.application.update({
    where: { id },
    data: updateData,
  });

  revalidatePath('/');
}

export async function deleteApplication(id: string) {
  await prisma.application.delete({ where: { id } });
  revalidatePath('/');
}



// Debug action for testing the 10-day scheduler
export async function timeSkipApplication(id: string) {
  const app = await prisma.application.findUnique({ where: { id } });
  if (!app) throw new Error('Application not found');
  
  // Set appliedAt to 11 days ago
  const pastDate = new Date();
  pastDate.setDate(pastDate.getDate() - 11);
  
  await prisma.application.update({
    where: { id },
    data: {
      appliedAt: pastDate,
      status: 'APPLIED', // Ensure it's in the applied state
    },
  });

  revalidatePath('/');
}

export async function getApplications() {
  return prisma.application.findMany({
    include: {
      resumeVersion: true,
      nudgeDrafts: {
        orderBy: { createdAt: 'desc' },
        take: 1,
      },
    },
    orderBy: { updatedAt: 'desc' },
  });
}

export async function getApplication(id: string) {
  return prisma.application.findUnique({
    where: { id },
    include: {
      resumeVersion: true,
      nudgeDrafts: {
        orderBy: { createdAt: 'desc' },
      },
    },
  });
}

export async function getStats() {
  const total = await prisma.application.count();
  const applied = await prisma.application.count({ where: { status: 'APPLIED' } });
  const nudgeReady = await prisma.application.count({ where: { status: 'NUDGE_READY' } });
  const nudgeSent = await prisma.application.count({ where: { status: 'NUDGE_SENT' } });
  const interviewing = await prisma.application.count({ where: { status: 'INTERVIEWING' } });
  const closed = await prisma.application.count({ where: { status: 'CLOSED' } });
  const offers = await prisma.application.count({ where: { closeReason: 'OFFER' } });
  const rejections = await prisma.application.count({ where: { closeReason: 'REJECTION' } });
  const ghosted = await prisma.application.count({ where: { closeReason: 'GHOSTED' } });

  // Failure stage breakdown
  const resumeScreen = await prisma.application.count({ where: { failureStage: 'RESUME_SCREEN' } });
  const technical = await prisma.application.count({ where: { failureStage: 'TECHNICAL' } });
  const behavioral = await prisma.application.count({ where: { failureStage: 'BEHAVIORAL' } });

  // Response rate: nudges that got responses (moved to INTERVIEWING or got OFFER)
  const nudgesWithResponse = await prisma.application.count({
    where: {
      nudgeSentAt: { not: null },
      OR: [
        { status: 'INTERVIEWING' },
        { closeReason: 'OFFER' },
      ],
    },
  });
  const totalNudgesSent = await prisma.application.count({
    where: { nudgeSentAt: { not: null } },
  });

  return {
    total,
    applied,
    nudgeReady,
    nudgeSent,
    interviewing,
    closed,
    offers,
    rejections,
    ghosted,
    resumeScreen,
    technical,
    behavioral,
    responseRate: totalNudgesSent > 0 ? Math.round((nudgesWithResponse / totalNudgesSent) * 100) : 0,
  };
}
