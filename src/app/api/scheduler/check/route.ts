import { NextResponse } from 'next/server';
import { checkAndPromoteApplications } from '@/lib/scheduler';

export async function POST() {
  try {
    const result = await checkAndPromoteApplications();
    return NextResponse.json(result);
  } catch (error) {
    console.error('Scheduler check failed:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Scheduler check failed' },
      { status: 500 }
    );
  }
}

// Also support GET for easy browser-triggered checks
export async function GET() {
  try {
    const result = await checkAndPromoteApplications();
    return NextResponse.json(result);
  } catch (error) {
    console.error('Scheduler check failed:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Scheduler check failed' },
      { status: 500 }
    );
  }
}
