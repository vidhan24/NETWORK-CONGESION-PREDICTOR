// src/pages/Dashboard.jsx
// Main page — ties together all the components for the dashboard view

import { useState, useEffect } from 'react'
import NetworkForm from '../components/NetworkForm'
import PredictionResult from '../components/PredictionResult'
import LiveChart from '../components/LiveChart'
import MetricCard from '../components/MetricCard'
import RouteVisualizer from '../components/RouteVisualizer'
import { predictCongestion, getMetrics } from '../api/networkApi'
import { useSimulation } from '../hooks/useSimulation'

export default function Dashboard() {
  const [result, setResult] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [apiError, setApiError] = useState(null)
  const [metrics, setMetrics] = useState(null)

  // start the live simulation — polling every 2 seconds
  const { chartData, latestSnapshot, isConnected, error: simError } = useSimulation(true, 2000)

  // fetch session-level analytics periodically
  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const data = await getMetrics()
        setMetrics(data)
      } catch (e) {
        // silently ignore — metrics aren't critical
      }
    }
    fetchMetrics()
    const intv = setInterval(fetchMetrics, 2000)
    return () => clearInterval(intv)
  }, [])

  // called when user clicks Predict — sends params to backend
  const handlePredict = async (params) => {
    setIsLoading(true)
    setApiError(null)
    try {
      const res = await predictCongestion(params)
      setResult(res)
    } catch (err) {
      const msg = err?.response?.data?.detail ?? err?.message ?? 'Unknown error'
      setApiError(`Prediction failed: ${msg}`)
    } finally {
      setIsLoading(false)
    }
  }

  // get the latest and second-last snapshot to compute delta trends
  const snap = latestSnapshot
  const prevSnap = chartData[chartData.length - 2]

  const trend = (key) =>
    snap && prevSnap ? snap[key] - prevSnap[key] : undefined

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">

      {/* ── Page heading ──────────────────────────────────────── */}
      <div className="animate-fade-in pb-1">
        <h2 className="text-3xl font-extrabold gradient-text">Network Intelligence Dashboard</h2>
        <p className="text-gray-500 mt-1 text-sm max-w-2xl">
          This dashboard monitors live network conditions and uses a machine-learning model
          (RandomForest) to detect congestion before it causes service disruption.
        </p>
      </div>

      {/* ── Error banner — only shown if something goes wrong ─── */}
      {(apiError || simError) && (
        <div className="flex items-start gap-3 p-4 rounded-xl bg-danger/10 border border-danger/30 text-danger text-sm animate-fade-in">
          <span className="text-lg">⚠️</span>
          <div>
            {apiError && <p>{apiError}</p>}
            {simError && <p>{simError}</p>}
            <p className="mt-1 text-danger/70 text-xs">
              Make sure the FastAPI backend is running on <code className="font-mono">http://localhost:8000</code>
            </p>
          </div>
        </div>
      )}

      {/* ── About this project ────────────────────────────────── */}
      <div
        style={{
          background: 'linear-gradient(135deg, rgba(108,99,255,0.07) 0%, rgba(0,212,255,0.04) 100%)',
          border: '1px solid rgba(108,99,255,0.18)',
          borderRadius: '16px',
          padding: '20px 24px',
        }}
      >
        <div className="flex items-center gap-2 mb-2">
          <span className="text-lg">📌</span>
          <h3 className="font-semibold text-white text-sm">About This Project</h3>
        </div>
        <p className="text-gray-400 text-sm leading-relaxed max-w-3xl">
          Network congestion is a major problem in modern communication systems — it slows down
          data transfer, drops packets, and degrades user experience. Traditional routing methods
          react to congestion only <em>after</em> it happens. This project takes a different
          approach: it <strong className="text-white">predicts congestion in advance</strong> using
          real-time network metrics and a trained RandomForest classifier, then simulates how
          smart rerouting would improve performance.
        </p>
        <p className="text-gray-500 text-xs mt-2">
          Built with Python (FastAPI + scikit-learn) on the backend, and React + Recharts on the frontend.
        </p>
      </div>

      {/* ── Live metric cards ─────────────────────────────────── */}
      <section>
        <div className="mb-3">
          <h3 className="font-semibold text-white text-sm">📡 Live Network Parameters</h3>
          <p className="text-gray-500 text-xs mt-0.5">
            These values are auto-refreshed every 2 seconds using simulated real-time network data.
          </p>
        </div>
        {/* slightly uneven column sizing to look less template-like */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          <MetricCard label="Delay"       value={snap?.delay}        unit="ms"   icon="⏱️"  color="text-primary"     trend={trend('delay')} />
          <MetricCard label="Packet Loss" value={snap?.packet_loss}  unit="%"    icon="📦"  color="text-danger"      trend={trend('packet_loss')} />
          <MetricCard label="Throughput"  value={snap?.throughput}   unit="Mbps" icon="📶"  color="text-accent"      trend={trend('throughput')} />
          <MetricCard label="Queue"       value={snap?.queue_length} unit="pkts" icon="🗂️" color="text-warn"        trend={trend('queue_length')} />
          <MetricCard label="Jitter"      value={snap?.jitter}       unit="ms"   icon="〰️" color="text-orange-400"  trend={trend('jitter')} />
        </div>
      </section>

      {/* ── Prediction form + result ──────────────────────────── */}
      <section>
        <div className="mb-3">
          <h3 className="font-semibold text-white text-sm">🧠 Congestion Prediction</h3>
          <p className="text-gray-500 text-xs mt-0.5 max-w-xl">
            Enter the current network parameters below to find out whether congestion is likely.
            The AI model will also simulate what happens if the route is changed.
          </p>
        </div>
        {/* intentionally slightly asymmetric — form is narrower than result panel */}
        <div className="grid grid-cols-1 lg:grid-cols-[45%_55%] gap-5">
          <NetworkForm onPredict={handlePredict} isLoading={isLoading} />
          <div className="flex flex-col gap-4">
            {result
              ? <PredictionResult result={result} />
              : (
                <div className="glass-card p-8 flex flex-col items-center justify-center text-center gap-3 min-h-[220px] text-gray-600 border border-dashed border-gray-700">
                  <span className="text-4xl opacity-30">🧠</span>
                  <p className="text-sm max-w-xs">
                    Fill in the network parameters on the left and click <strong>Predict Congestion</strong> to see results.
                  </p>
                </div>
              )
            }
            <RouteVisualizer
              route={result?.suggested_route ?? null}
              congestion={result?.congestion ?? null}
            />
          </div>
        </div>
      </section>

      {/* ── Session analytics ─────────────────────────────────── */}
      <section>
        <div className="mb-3">
          <h3 className="font-semibold text-white text-sm">📊 Session Analytics</h3>
          <p className="text-gray-500 text-xs mt-0.5">
            Running averages computed from all network readings captured in this session.
          </p>
        </div>
        <div className="glass-card p-5">
          {/* slightly varied card widths using different padding */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-card/50 border border-border px-4 py-4 rounded-2xl text-center">
              <div className="text-[11px] text-gray-500 mb-1">Avg Delay</div>
              <div className="text-xl font-mono font-bold text-primary">
                {metrics?.avg_delay ?? '—'} <span className="text-xs text-gray-500">ms</span>
              </div>
            </div>
            <div className="bg-card/50 border border-border px-4 py-3 rounded-xl text-center">
              <div className="text-[11px] text-gray-500 mb-1">Avg Packet Loss</div>
              <div className="text-xl font-mono font-bold text-danger">
                {metrics?.avg_packet_loss ?? '—'} <span className="text-xs text-gray-500">%</span>
              </div>
            </div>
            <div className="bg-card/50 border border-border px-4 py-4 rounded-2xl text-center">
              <div className="text-[11px] text-gray-500 mb-1">Avg Throughput</div>
              <div className="text-xl font-mono font-bold text-accent">
                {metrics?.avg_throughput ?? '—'} <span className="text-xs text-gray-500">Mbps</span>
              </div>
            </div>
            <div className="bg-card/50 border border-border px-4 py-3 rounded-xl text-center">
              <div className="text-[11px] text-gray-500 mb-1">Congestion Rate</div>
              <div className="text-xl font-mono font-bold text-warn">
                {metrics ? (metrics.congestion_rate * 100).toFixed(1) : '—'} <span className="text-xs text-gray-500">%</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Live chart ────────────────────────────────────────── */}
      <section>
        <div className="mb-3">
          <h3 className="font-semibold text-white text-sm">📈 Real-Time Network Monitoring</h3>
          <p className="text-gray-500 text-xs mt-0.5">
            These graphs show how network parameters change over time. Red shaded areas indicate
            moments when congestion was detected by the model.
          </p>
        </div>
        <LiveChart data={chartData} title="Live Parameter Trends" />
      </section>

      {/* ── Congestion log ────────────────────────────────────── */}
      <section>
        <div className="mb-3">
          <h3 className="font-semibold text-white text-sm">🗒️ Recent Congestion Log</h3>
          <p className="text-gray-500 text-xs mt-0.5">
            Shows the last 10 network snapshots. Rows highlighted in red were classified as congested.
          </p>
        </div>
        <div className="glass-card p-5">
          <div className="overflow-x-auto">
            <table className="w-full text-xs font-mono">
              <thead>
                <tr className="text-gray-500 border-b border-border">
                  {['Tick', 'Delay (ms)', 'Loss (%)', 'Throughput', 'Queue', 'Jitter', 'Status'].map(h => (
                    <th key={h} className="text-left pb-2 pr-4 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[...chartData].reverse().slice(0, 10).map((d, i) => (
                  <tr key={i} className={`border-b border-border/50 transition-colors ${
                    d.congestion === 1 ? 'bg-danger/5' : ''
                  }`}>
                    <td className="py-1.5 pr-4 text-gray-600">#{d.tick}</td>
                    <td className={`pr-4 ${d.delay > 200 ? 'text-danger' : 'text-gray-300'}`}>{d.delay}</td>
                    <td className={`pr-4 ${d.packet_loss > 10 ? 'text-danger' : 'text-gray-300'}`}>{d.packet_loss}</td>
                    <td className={`pr-4 ${d.throughput < 100 ? 'text-warn' : 'text-gray-300'}`}>{d.throughput}</td>
                    <td className={`pr-4 ${d.queue_length > 700 ? 'text-danger' : 'text-gray-300'}`}>{d.queue_length}</td>
                    <td className={`pr-4 ${d.jitter > 50 ? 'text-warn' : 'text-gray-300'}`}>{d.jitter}</td>
                    <td>
                      <span className={`px-2 py-0.5 rounded-full font-semibold text-[10px] ${
                        d.congestion === 1 ? 'status-congested' : 'status-safe'
                      }`}>
                        {d.congestion === 1 ? 'CONGESTED' : 'CLEAR'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ── Footer ────────────────────────────────────────────── */}
      <footer className="text-center text-xs text-gray-700 pb-4 pt-2 border-t border-border/30">
        <p>Smart Network Congestion Monitor &nbsp;·&nbsp; Developed by <span className="text-gray-500">Vidhan Dwivedi</span></p>
        <p className="mt-0.5 text-gray-800">FastAPI · scikit-learn · React · Recharts · Tailwind CSS</p>
      </footer>
    </main>
  )
}
