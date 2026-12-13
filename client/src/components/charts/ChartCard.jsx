import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { Card } from '../common/Card.jsx';
import { EmptyState } from '../common/Feedback.jsx';

const COLORS = ['#33c6e4', '#155360', '#fcc900', '#248da2', '#76d9ed', '#1c6d7d'];

const axisProps = {
  stroke: '#5a5a5a',
  tick: { fill: '#5a5a5a', fontSize: 11 },
  tickLine: false,
};

export function NavLineChart({ data = [], label = 'NAV' }) {
  if (!data.length) return <EmptyState title="No NAV data" description="NAV history is not available for this period." />;
  return (
    <ResponsiveContainer width="100%" height={280}>
      <LineChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
        <CartesianGrid stroke="#ececec" strokeDasharray="3 4" vertical={false} />
        <XAxis dataKey="date" {...axisProps} minTickGap={28} />
        <YAxis domain={['auto', 'auto']} {...axisProps} width={56} />
        <Tooltip
          contentStyle={{ borderRadius: 12, border: '1px solid #dedede', fontSize: 12 }}
          formatter={(value) => [`৳ ${Number(value).toFixed(4)}`, label]}
        />
        <Line type="monotone" dataKey="nav" stroke="#248da2" strokeWidth={2.5} dot={false} activeDot={{ r: 5, fill: '#33c6e4' }} />
      </LineChart>
    </ResponsiveContainer>
  );
}

export function ActivityBarChart({ data = [] }) {
  if (!data.length) return <EmptyState title="No activity yet" description="Your simulated investment and contribution activity will appear here." />;
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
        <CartesianGrid stroke="#ececec" strokeDasharray="3 4" vertical={false} />
        <XAxis dataKey="month" {...axisProps} />
        <YAxis {...axisProps} width={64} />
        <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #dedede', fontSize: 12 }} formatter={(v) => `BDT ${Number(v).toLocaleString()}`} />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <Bar dataKey="invested" name="Fund requests" fill="#33c6e4" radius={[6, 6, 0, 0]} />
        <Bar dataKey="contributed" name="Contributions" fill="#155360" radius={[6, 6, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function AllocationPieChart({ data = [] }) {
  if (!data.length) return <EmptyState title="No allocation to show" description="Add a simulated request or contribution to see your allocation." />;
  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" innerRadius={58} outerRadius={92} paddingAngle={3}>
          {data.map((entry, index) => (
            <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E3EAF0', fontSize: 12 }} formatter={(v) => `BDT ${Number(v).toLocaleString()}`} />
        <Legend wrapperStyle={{ fontSize: 12 }} />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function ChartCard({ title, description, children, action }) {
  return (
    <Card>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold text-navy">{title}</h3>
          {description && <p className="mt-1 text-sm text-muted">{description}</p>}
        </div>
        {action}
      </div>
      {children}
    </Card>
  );
}
