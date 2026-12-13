import { AnalyticsChart } from '@/components/charts/analytics-chart';

interface DailyMetric {
  day: string;
  visitors: number;
  signups: number;
}

/** Server Component: fetch on the server, pass plain arrays to the client chart. */
async function getMetrics(): Promise<DailyMetric[]> {
  const res = await fetch(`${process.env.API_URL}/metrics/daily?range=7d`, { next: { revalidate: 300 } });
  if (!res.ok) throw new Error(`Metrics request failed: ${res.status}`);
  return res.json();
}

export default async function DashboardPage() {
  const metrics = await getMetrics();
  const labels = metrics.map((m) => m.day);
  return (
    <main className="mx-auto grid max-w-5xl gap-4 p-6 md:grid-cols-2">
      <AnalyticsChart
        title="Traffic"
        labels={labels}
        type="area"
        series={[
          { key: 'visitors', label: 'Visitors', values: metrics.map((m) => m.visitors) },
          { key: 'signups', label: 'Sign-ups', values: metrics.map((m) => m.signups) },
        ]}
      />
      <AnalyticsChart title="Sign-ups" labels={labels} type="bar" showLegend={false} series={[{ key: 'signups', label: 'Sign-ups', values: metrics.map((m) => m.signups) }]} />
    </main>
  );
}
