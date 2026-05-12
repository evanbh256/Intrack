import { prisma } from './db';
import nodemailer from 'nodemailer';

const NUDGE_DELAY_DAYS = 10;

/**
 * Check if today is a suppressed day (Monday=1, Friday=5).
 * Nudges are suppressed on these days per PRD spec.
 */
export function isSuppressedDay(date: Date = new Date()): boolean {
  const day = date.getDay();
  return day === 1 || day === 5; // Monday or Friday
}

/**
 * Calculate the nudge-ready date from application date.
 */
export function getNudgeReadyDate(appliedAt: Date): Date {
  const nudgeDate = new Date(appliedAt);
  nudgeDate.setDate(nudgeDate.getDate() + NUDGE_DELAY_DAYS);
  return nudgeDate;
}

/**
 * Core scheduler: finds all APPLIED applications past their 10-day window
 * and transitions them to NUDGE_READY (if not a suppressed day).
 * Returns the list of newly nudge-ready applications.
 */
export async function checkAndPromoteApplications(): Promise<{
  promoted: Array<{ id: string; company: string; position: string }>;
  suppressed: boolean;
}> {
  const now = new Date();

  // Check if today is a suppressed day
  if (isSuppressedDay(now)) {
    return { promoted: [], suppressed: true };
  }

  const cutoffDate = new Date(now);
  cutoffDate.setDate(cutoffDate.getDate() - NUDGE_DELAY_DAYS);

  // Find all APPLIED applications where appliedAt is older than 10 days
  const eligibleApps = await prisma.application.findMany({
    where: {
      status: 'APPLIED',
      appliedAt: {
        lte: cutoffDate,
      },
    },
    select: {
      id: true,
      company: true,
      position: true,
    },
  });

  if (eligibleApps.length === 0) {
    return { promoted: [], suppressed: false };
  }

  // Batch update all eligible applications to NUDGE_READY
  await prisma.application.updateMany({
    where: {
      id: {
        in: eligibleApps.map((app) => app.id),
      },
    },
    data: {
      status: 'NUDGE_READY',
      nudgeReadyAt: now,
    },
  });

  // Send Email Reminder
  const settings = await prisma.settings.findUnique({ where: { id: 'default' } });
  const smtpHost = settings?.smtpHost || process.env.SMTP_HOST;
  const smtpPort = settings?.smtpPort || process.env.SMTP_PORT || '587';
  const smtpUser = settings?.smtpUser || process.env.SMTP_USER;
  const smtpPass = settings?.smtpPass || process.env.SMTP_PASS;
  const userEmail = settings?.userEmail || process.env.USER_EMAIL || smtpUser;

  if (smtpHost && smtpUser && smtpPass) {
    try {
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: parseInt(smtpPort),
        secure: smtpPort === '465', // true for 465, false for other ports
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      });

      const appsListHtml = eligibleApps.map(app => `<li><b>${app.company}</b> - ${app.position}</li>`).join('');
      const appsListText = eligibleApps.map(app => `- ${app.company} (${app.position})`).join('\n');

      await transporter.sendMail({
        from: `"InTrack Nudge Engine" <${smtpUser}>`,
        to: userEmail,
        subject: `👻 Nudge Morning: ${eligibleApps.length} Application${eligibleApps.length > 1 ? 's' : ''} Ready`,
        text: `It's Nudge Morning!\n\nThe following applications hit their 10-day mark and are ready for follow-up:\n\n${appsListText}\n\nLog in to InTrack to generate follow-up emails.`,
        html: `<h2>It's Nudge Morning! 👻</h2><p>The following applications hit their 10-day mark and are ready for follow-up:</p><ul>${appsListHtml}</ul><p>Log in to InTrack to review them and generate follow-up emails.</p>`,
      });
      console.log('Nudge reminder email sent successfully.');
    } catch (err) {
      console.error('Failed to send nudge reminder email:', err);
    }
  } else {
    // Fallback to Ethereal for testing when real credentials are not set
    try {
      console.log('No real SMTP credentials found. Using Ethereal Email for testing...');
      const testAccount = await nodemailer.createTestAccount();
      const transporter = nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass,
        },
      });
      
      const appsListHtml = eligibleApps.map(app => `<li><b>${app.company}</b> - ${app.position}</li>`).join('');
      
      const info = await transporter.sendMail({
        from: '"InTrack Test" <test@intrack.local>',
        to: 'user@inbox.local',
        subject: `👻 Nudge Morning: ${eligibleApps.length} Application${eligibleApps.length > 1 ? 's' : ''} Ready`,
        text: 'Nudge Morning! Check InTrack.',
        html: `<h2>It's Nudge Morning! 👻</h2><ul>${appsListHtml}</ul>`,
      });
      
      console.log('Test email sent successfully. Preview URL: %s', nodemailer.getTestMessageUrl(info));
    } catch (err) {
      console.error('Failed to send test email:', err);
    }
  }

  return { promoted: eligibleApps, suppressed: false };
}
