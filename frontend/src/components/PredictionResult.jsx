// src/components/PredictionResult.jsx
// Shows the prediction output after the user submits network parameters.
// Includes the "Impact Analysis" section that simulates what happens after rerouting.

// helper to compute how much a metric improved (as a percentage)
function calcImprovement(before, after, higherIsBetter = false) {
  if (!before || before === 0) return null
  const diff = higherIsBetter ? ((after - before) / before) * 100 : ((before - after) / before) * 100
  return diff
}

// individual metric card inside the Impact Analysis grid
function ImpactMetricCard({ label, unit, before, after, higherIsBetter = false }) {
  const improved = higherIsBetter ? after > before : after < before
  const improvement = calcImprovement(before, after, higherIsBetter)
  // only show badge if the change is at least 0.5% — avoids showing trivial fluctuations
  const showBadge = improvement !== null && Math.abs(improvement) >= 0.5

  return (
    <div
      style={{
        background: improved
          ? 'linear-gradient(145deg, rgba(0,196,140,0.08), rgba(0,196,140,0.03))'
          : 'rgba(17,24,39,0.6)',
        border: improved ? '1px solid rgba(0,196,140,0.25)' : '1px solid rgba(55,65,81,0.6)',
        borderRadius: '14px',
        padding: '14px 12px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '6px',
        transition: 'all 0.4s ease',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* subtle green glow for improved metrics */}
      {improved && (
        <div style={{
          position: 'absolute', inset: 0,
          background: 'radial-gradient(ellipse at center, rgba(0,196,140,0.12) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />
      )}

      <span style={{ fontSize: '9px', letterSpacing: '0.1em', color: '#6B7280', textTransform: 'uppercase', fontWeight: 600 }}>
        {label}
      </span>

      {/* Before → After comparison */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', justifyContent: 'center' }}>
        <span style={{ fontSize: '12px', color: '#6B7280', textDecoration: 'line-through' }}>
          {before}<span style={{ fontSize: '9px', marginLeft: '1px' }}>{unit}</span>
        </span>
        <span style={{ fontSize: '11px', color: improved ? '#00C48C' : '#4B5563' }}>{'→'}</span>
        <span style={{
          fontSize: '18px',
          fontWeight: 800,
          fontFamily: "'JetBrains Mono', monospace",
          color: improved ? '#00C48C' : '#9CA3AF',
        }}>
          {after}<span style={{ fontSize: '10px', marginLeft: '2px', fontWeight: 500 }}>{unit}</span>
        </span>
      </div>

      {/* percentage badge — green if improved */}
      {showBadge && (
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '3px',
          background: improved ? 'rgba(0,196,140,0.15)' : 'rgba(107,114,128,0.15)',
          border: improved ? '1px solid rgba(0,196,140,0.3)' : '1px solid rgba(107,114,128,0.3)',
          borderRadius: '999px',
          padding: '2px 8px',
          fontSize: '10px',
          fontWeight: 700,
          color: improved ? '#00C48C' : '#6B7280',
        }}>
          {improved ? '▼' : '▲'} {Math.abs(improvement).toFixed(1)}%
        </div>
      )}
    </div>
  )
}

export default function PredictionResult({ result }) {
  if (!result) return null

  const isCongested = result.congestion === 1

  const severityStyles = {
    Low: 'bg-success/20 text-success border-success/30',
    Medium: 'bg-warn/20 text-warn border-warn/30',
    High: 'bg-danger/20 text-danger border-danger/30'
  }

  const probPercent = (result.probability * 100).toFixed(1)

  return (
    <div className={`glass-card p-6 animate-slide-up border ${
      isCongested ? 'border-danger/40' : 'border-success/30'
    }`}>
      {/* Header row */}
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-widest">Prediction Result</h3>
        <div className="flex gap-2">
          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${severityStyles[result.severity] || severityStyles.Low}`}>
            {result.severity.toUpperCase()} RISK
          </span>
          <span className={`px-3 py-1 rounded-full text-xs font-bold ${
            isCongested ? 'status-congested' : 'status-safe'
          }`}>
            {isCongested ? '🔴 CONGESTED' : '🟢 CLEAR'}
          </span>
        </div>
      </div>

      {/* Big status label */}
      <div className={`text-4xl font-extrabold mb-5 ${isCongested ? 'text-danger' : 'text-success'}`}>
        {isCongested ? 'Network Congested' : 'Network Clear'}
      </div>

      {/* Probability progress bar */}
      <div className="mb-6 bg-card/50 p-4 rounded-xl border border-border">
        <div className="flex justify-between text-sm text-gray-300 mb-2">
          <span>Congestion Probability</span>
          <span className="font-mono font-bold">{probPercent}%</span>
        </div>
        <div className="confidence-bar-track h-2">
          <div
            className={`h-full rounded-full transition-all duration-1000 ${
              result.probability > 0.7 ? 'bg-danger' : result.probability > 0.4 ? 'bg-warn' : 'bg-success'
            }`}
            style={{ width: `${probPercent}%` }}
          />
        </div>
      </div>

      {/* ── Impact Analysis ── shows before vs after routing ──── */}
      {result.before_metrics && result.after_metrics && (
        <div style={{ marginBottom: '24px' }}>

          {/* Section label */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
            <div style={{
              width: '28px', height: '28px', borderRadius: '8px',
              background: isCongested
                ? 'linear-gradient(135deg, rgba(108,99,255,0.3), rgba(0,212,255,0.2))'
                : 'linear-gradient(135deg, rgba(0,196,140,0.2), rgba(0,212,255,0.1))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '14px',
              boxShadow: isCongested ? '0 0 12px rgba(108,99,255,0.3)' : '0 0 12px rgba(0,196,140,0.2)',
            }}>⚡</div>
            <div>
              <div style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.08em', color: '#9CA3AF', textTransform: 'uppercase' }}>
                Impact Analysis
              </div>
              {/* sub-label tells the reader what they're looking at */}
              <div style={{ fontSize: '9px', color: '#4B5563', marginTop: '1px' }}>
                {isCongested
                  ? 'Before Optimization → After Routing Adjustment (simulated)'
                  : 'Network operating within stable bounds — no rerouting needed'}
              </div>
            </div>
          </div>

          {/* Three metric cards side by side */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
            <ImpactMetricCard
              label="Delay"
              unit="ms"
              before={result.before_metrics.delay}
              after={result.after_metrics.delay}
              higherIsBetter={false}
            />
            <ImpactMetricCard
              label="Packet Loss"
              unit="%"
              before={result.before_metrics.packet_loss}
              after={result.after_metrics.packet_loss}
              higherIsBetter={false}
            />
            <ImpactMetricCard
              label="Throughput"
              unit="Mb/s"
              before={result.before_metrics.throughput}
              after={result.after_metrics.throughput}
              higherIsBetter={true}
            />
          </div>

          {/* Dynamic routing info strip — only for congested prediction */}
          {isCongested && (
            <div style={{
              marginTop: '10px',
              padding: '10px 14px',
              borderRadius: '10px',
              background: 'linear-gradient(90deg, rgba(108,99,255,0.1), rgba(0,212,255,0.06))',
              border: '1px solid rgba(108,99,255,0.2)',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
            }}>
              <span style={{ fontSize: '18px' }}>🔀</span>
              <div style={{ fontSize: '11px', color: '#9CA3AF', lineHeight: 1.5 }}>
                <span style={{ color: '#00D4FF', fontWeight: 700 }}>Dynamic routing activated.</span>
                {' '}AI model recommends switching to{' '}
                <span style={{ color: '#6C63FF', fontWeight: 700 }}>{result.suggested_route}</span>
                {' '}to resolve congestion.
              </div>
            </div>
          )}
        </div>
      )}

      {/* Recommended route */}
      <div className="flex items-center gap-3 p-4 rounded-xl bg-primary/10 border border-primary/25">
        <span className="text-2xl">🔀</span>
        <div>
          <div className="text-xs text-gray-500 mb-0.5">Recommended Route</div>
          <div className="font-bold text-accent text-lg">{result.suggested_route}</div>
        </div>
      </div>
    </div>
  )
}
