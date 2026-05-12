import { getApplications, getStats } from './actions/applications';
import { getResumes } from './actions/resumes';
import { getSettings } from './actions/settings';
import Dashboard from '@/components/Dashboard';

export default async function Home() {
  const [applications, stats, resumes, settings] = await Promise.all([
    getApplications(),
    getStats(),
    getResumes(),
    getSettings(),
  ]);

  return <Dashboard applications={applications} stats={stats} resumes={resumes} settings={settings} />;
}
