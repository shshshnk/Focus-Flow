import {
  BarChart,
  Bar,
  ResponsiveContainer,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
const pretty = (date: string) =>
  new Date(date + "T12:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
export default function Chart({
  data,
}: {
  data: { date: string; minutes: number }[];
}) {
  const period = data.length;
  return (
    <ResponsiveContainer>
      <BarChart data={data}>
        <CartesianGrid
          vertical={false}
          stroke="var(--line)"
          strokeDasharray="4 4"
        />
        <XAxis
          dataKey="date"
          tickLine={false}
          axisLine={false}
          tickFormatter={(x) =>
            period === 7
              ? new Date(x + "T12:00").toLocaleDateString("en-US", {
                  weekday: "short",
                })
              : x.slice(5)
          }
        />
        <YAxis
          axisLine={false}
          tickLine={false}
          width={42}
          domain={[0, (v: number) => Math.max(60, v)]}
          unit="m"
        />
        <Tooltip
          labelFormatter={(x) => pretty(String(x))}
          contentStyle={{ background: "var(--card)" }}
          cursor={{ fill: "var(--soft)" }}
        />
        <Bar
          dataKey="minutes"
          fill="var(--accent)"
          radius={[6, 6, 0, 0]}
          maxBarSize={48}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
