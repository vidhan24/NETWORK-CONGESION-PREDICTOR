// src/components/LiveChart.jsx
// Real-time chart that plots network parameters over time.
// I used Recharts because it works well with React and is easy to configure.
// The red shaded bands mark ticks where the model detected congestion.

import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, ReferenceLine,
} from 'recharts'

// which metrics to plot and what colour/axis to use for each
const LINES = [
  { key: 'delay',       name: 'Delay (ms)',        color: '#6C63FF', yAxisId: 'left'  },
  { key: 'packet_loss', name: 'Packet Loss (%)',    color: '#FF4D6D', yAxisId: 'left'  },
  { key: 'throughput',  name: 'Throughput (Mbps)',  color: '#00D4FF', yAxisId: 'right' },
  { key: 'jitter',      name: 'Jitter (ms)',        color: '#FFB830', yAxisId: 'left'  },
]

// custom tooltip that appears when you hover over points on the chart
const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-card border border-border rounded-xl p-3 shadow-xl text-xs">
      <p className="text-gray-400 mb-2 font-mono">tick #{label}</p>
      {payload.map(p => (
        <div key={p.dataKey} className="flex items-center gap-2 mb-1">
          <span className="w-2 h-2 rounded-full" style={{ background: p.color }} />
          <span className="text-gray-300">{p.name}:</span>
          <span className="font-mono font-semibold" style={{ color: p.color }}>
            {typeof p.value === 'number' ? p.value.toFixed(1) : p.value}
          </span>
        </div>
      ))}
    </div>
  )
}

export default function LiveChart({ data, title = 'Live Network Metrics' }) {
  // find all ticks where the model flagged congestion — these get a red band
  const congestionTicks = data.filter(d => d.congestion === 1).map(d => d.tick)

  return (
    <div className="glass-card p-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-semibold text-white">{title}</h3>
          <p className="text-xs text-gray-500 mt-0.5">
            Updates every 2 s &nbsp;·&nbsp; Red bands = congestion detected
          </p>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-success font-medium">
          <span className="live-dot" />
          LIVE
        </div>
      </div>

      {/* Chart area */}
      <ResponsiveContainer width="100%" height={260}>
        <LineChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1F2937" />
          <XAxis
            dataKey="tick"
            tick={{ fill: '#6B7280', fontSize: 10 }}
            tickLine={false}
            axisLine={{ stroke: '#1F2937' }}
            label={{ value: 'Time →', position: 'insideBottomRight', offset: -5, fill: '#4B5563', fontSize: 10 }}
          />
          <YAxis yAxisId="left"  tick={{ fill: '#6B7280', fontSize: 10 }} tickLine={false} axisLine={false} />
          <YAxis yAxisId="right" orientation="right" tick={{ fill: '#6B7280', fontSize: 10 }} tickLine={false} axisLine={false} />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            wrapperStyle={{ fontSize: '11px', paddingTop: '12px' }}
            formatter={(value) => <span style={{ color: '#9CA3AF' }}>{value}</span>}
          />

          {/* draw a faint red band behind each congestion tick */}
          {congestionTicks.map(tick => (
            <ReferenceLine key={tick} x={tick} yAxisId="left" stroke="#FF4D6D" strokeOpacity={0.2} strokeWidth={8} />
          ))}

          {/* one line per metric */}
          {LINES.map(l => (
            <Line
              key={l.key}
              type="monotone"
              dataKey={l.key}
              name={l.name}
              stroke={l.color}
              yAxisId={l.yAxisId}
              dot={false}
              strokeWidth={2}
              activeDot={{ r: 4, strokeWidth: 0 }}
              isAnimationActive={false}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
