'use server';

import { prisma } from '@/lib/db';
import { revalidatePath } from 'next/cache';

export async function getSettings() {
  let settings = await prisma.settings.findUnique({ where: { id: 'default' } });
  
  if (!settings) {
    settings = await prisma.settings.create({
      data: {
        id: 'default',
        geminiApiKey: process.env.GEMINI_API_KEY || null,
        smtpHost: process.env.SMTP_HOST || null,
        smtpPort: process.env.SMTP_PORT || null,
        smtpUser: process.env.SMTP_USER || null,
        smtpPass: process.env.SMTP_PASS || null,
        userEmail: process.env.USER_EMAIL || null,
      }
    });
  }
  return settings;
}

export async function updateSettings(formData: FormData) {
  const geminiApiKey = formData.get('geminiApiKey') as string | null;
  const smtpHost = formData.get('smtpHost') as string | null;
  const smtpPort = formData.get('smtpPort') as string | null;
  const smtpUser = formData.get('smtpUser') as string | null;
  const smtpPass = formData.get('smtpPass') as string | null;
  const userEmail = formData.get('userEmail') as string | null;

  await prisma.settings.upsert({
    where: { id: 'default' },
    update: {
      geminiApiKey: geminiApiKey || null,
      smtpHost: smtpHost || null,
      smtpPort: smtpPort || null,
      smtpUser: smtpUser || null,
      smtpPass: smtpPass || null,
      userEmail: userEmail || null,
    },
    create: {
      id: 'default',
      geminiApiKey: geminiApiKey || null,
      smtpHost: smtpHost || null,
      smtpPort: smtpPort || null,
      smtpUser: smtpUser || null,
      smtpPass: smtpPass || null,
      userEmail: userEmail || null,
    }
  });

  revalidatePath('/');
}
