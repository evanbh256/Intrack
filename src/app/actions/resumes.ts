'use server';

import { prisma } from '@/lib/db';
import { parseResume } from '@/lib/resumeParser';
import { revalidatePath } from 'next/cache';
import fs from 'fs/promises';
import path from 'path';

const RESUMES_DIR = path.join(process.cwd(), 'resumes');

async function ensureResumesDir() {
  try {
    await fs.access(RESUMES_DIR);
  } catch {
    await fs.mkdir(RESUMES_DIR, { recursive: true });
  }
}

export async function uploadResume(formData: FormData) {
  const file = formData.get('file') as File;
  const label = formData.get('label') as string;

  if (!file || !label) {
    throw new Error('File and label are required.');
  }

  await ensureResumesDir();

  // Save the file
  const ext = path.extname(file.name);
  const safeName = label.toLowerCase().replace(/[^a-z0-9]/g, '_') + '_' + Date.now() + ext;
  const filePath = path.join(RESUMES_DIR, safeName);

  const buffer = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(filePath, buffer);

  // Extract text
  let extractedText: string | null = null;
  try {
    extractedText = await parseResume(filePath);
  } catch (err) {
    console.error('Failed to parse resume:', err);
  }

  await prisma.resumeVersion.create({
    data: {
      label,
      filePath,
      extractedText,
    },
  });

  revalidatePath('/');
}

export async function getResumes() {
  return prisma.resumeVersion.findMany({
    orderBy: { createdAt: 'desc' },
  });
}

export async function deleteResume(id: string) {
  const resume = await prisma.resumeVersion.findUnique({ where: { id } });
  if (resume) {
    try {
      await fs.unlink(resume.filePath);
    } catch {
      // File may already be deleted
    }
  }
  await prisma.resumeVersion.delete({ where: { id } });
  revalidatePath('/');
}

export async function getResumeText(id: string): Promise<string> {
  const resume = await prisma.resumeVersion.findUnique({ where: { id } });
  if (!resume) throw new Error('Resume not found');

  if (resume.extractedText) return resume.extractedText;

  // Re-extract if not cached
  const text = await parseResume(resume.filePath);
  await prisma.resumeVersion.update({
    where: { id },
    data: { extractedText: text },
  });

  return text;
}
