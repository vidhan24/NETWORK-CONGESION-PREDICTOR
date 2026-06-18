// src/components/MetricCard.jsx
// Small stat card shown at top of dashboard

export default function MetricCard({ label, value, unit, icon, color = 'text-accent', trend }) {
  return (
    <div className="glass-card p-4 flex flex-col gap-2 animate-fade-in">
      <div className="flex items-center justify-between">
        <span className="text-xs text-gray-500 font-medium uppercase tracking-widest">{label}</span>
        <span className="text-xl">{icon}</span>
      </div>
      <div className={`metric-value ${color}`}>
        {value ?? '—'}
        {unit && <span className="text-sm font-normal text-gray-500 ml-1">{unit}</span>}
      </div>
      {trend !== undefined && (
        <div className={`text-xs font-medium ${trend >= 0 ? 'text-danger' : 'text-success'}`}>
          {trend >= 0 ? '▲' : '▼'} {Math.abs(trend).toFixed(1)}{unit} vs prev
        </div>
      )}
    </div>
  )
}
