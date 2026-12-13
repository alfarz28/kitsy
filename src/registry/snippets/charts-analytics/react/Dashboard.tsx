import { ChartCard } from './ChartCard';

const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

// Replace with your API data: one array per series, aligned with labels.
const series = [
  { key: 'visitors', label: 'Visitors', values: [420, 512, 468, 590, 610, 380, 342] },
  { key: 'signups', label: 'Sign-ups', values: [160, 190, 172, 230, 244, 120, 98] },
];

export function Dashboard() {
  return (
    <div style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))' }}>
      <ChartCard title="Traffic" labels={labels} series={series} type="area" />
      <ChartCard title="Sign-ups by day" labels={labels} series={series.slice(1)} type="bar" showLegend={false} />
    </div>
  );
}
