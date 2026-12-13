import { Card, CardContent, CardFooter, CardHeader, MetricCard } from '@/components/ui/card';

interface Metric {
  label: string;
  value: string;
  delta: number;
}

async function getMetrics(): Promise<Metric[]> {
  const res = await fetch(`${process.env.API_URL}/metrics`, { next: { revalidate: 60 } });
  if (!res.ok) throw new Error('Failed to load metrics');
  return res.json();
}

export default async function DashboardPage() {
  const metrics = await getMetrics();
  return (
    <div className="grid gap-6">
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label="Key metrics">
        {metrics.map((m) => (
          <MetricCard key={m.label} label={m.label} value={m.value} delta={m.delta} />
        ))}
      </section>
      <Card>
        <CardHeader title="Production domain" description="Requests to this domain are served by the latest deploy." />
        <CardContent>
          <p className="font-mono text-sm">app.example.com</p>
        </CardContent>
        <CardFooter>
          <a href="/settings/domains" className="text-sm font-medium underline underline-offset-4">
            Manage domains
          </a>
        </CardFooter>
      </Card>
    </div>
  );
}
