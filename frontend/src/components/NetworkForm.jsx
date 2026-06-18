// src/components/NetworkForm.jsx
// The input form where users enter network parameters before running a prediction.
// I kept the layout simple — two columns so it doesn't feel too crowded.

import { useState } from 'react'

// default values represent a "normal" healthy network
const DEFAULTS = {
  delay: 120,
  packet_loss: 5,
  throughput: 400,
  queue_length: 300,
  jitter: 20,
}

// list of all input fields with their labels, units, and valid ranges
const FIELDS = [
  {
    key: 'delay',
    label: 'Delay',
    unit: 'ms',
    icon: '⏱️',
    min: 0, max: 500, step: 1,
    hint: 'Round-trip delay in milliseconds',
  },
  {
    key: 'packet_loss',
    label: 'Packet Loss',
    unit: '%',
    icon: '📦',
    min: 0, max: 30, step: 0.1,
    hint: 'Percentage of packets that were dropped',
  },
  {
    key: 'throughput',
    label: 'Throughput',
    unit: 'Mbps',
    icon: '📶',
    min: 1, max: 1000, step: 1,
    hint: 'Current data transfer rate',
  },
  {
    key: 'queue_length',
    label: 'Queue Length',
    unit: 'pkts',
    icon: '🗂️',
    min: 0, max: 1000, step: 1,
    hint: 'How many packets are waiting to be sent',
  },
  {
    key: 'jitter',
    label: 'Jitter',
    unit: 'ms',
    icon: '〰️',
    min: 0, max: 100, step: 0.1,
    hint: 'Fluctuation in packet arrival time',
  },
]

export default function NetworkForm({ onPredict, isLoading }) {
  const [values, setValues] = useState(DEFAULTS)
  const [errors, setErrors] = useState({})

  // basic validation — check each field is within its allowed range
  const validate = () => {
    const e = {}
    FIELDS.forEach(f => {
      const v = parseFloat(values[f.key])
      if (isNaN(v)) e[f.key] = 'Required'
      else if (v < f.min || v > f.max) e[f.key] = `Must be ${f.min}–${f.max}`
    })
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleChange = (key, raw) => {
    setValues(p => ({ ...p, [key]: raw }))
    if (errors[key]) setErrors(p => ({ ...p, [key]: null }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validate()) return
    const parsed = {}
    FIELDS.forEach(f => (parsed[f.key] = parseFloat(values[f.key])))
    onPredict(parsed)
  }

  // preset for simulating a congested network — useful for demos
  const fillCongested = () =>
    setValues({ delay: 320, packet_loss: 18, throughput: 60, queue_length: 850, jitter: 72 })

  // preset for simulating a clear/healthy network
  const fillClear = () =>
    setValues({ delay: 15, packet_loss: 0.5, throughput: 850, queue_length: 50, jitter: 5 })

  return (
    <form onSubmit={handleSubmit} className="glass-card p-6 flex flex-col gap-5">
      {/* Form header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-white">Network Parameters</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Enter real or simulated values — the model will predict congestion and suggest a route.
          </p>
        </div>
        {/* Quick-fill buttons for demo/presentation purposes */}
        <div className="flex gap-2 shrink-0">
          <button type="button" onClick={fillClear}
            className="text-xs px-2.5 py-1.5 rounded-lg bg-success/10 text-success border border-success/25 hover:bg-success/20 transition-colors">
            ✅ Clear
          </button>
          <button type="button" onClick={fillCongested}
            className="text-xs px-2.5 py-1.5 rounded-lg bg-danger/10 text-danger border border-danger/25 hover:bg-danger/20 transition-colors">
            🔴 Congested
          </button>
        </div>
      </div>

      {/* Input fields — 2-column grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {FIELDS.map(f => (
          <div key={f.key} className="flex flex-col gap-1">
            <label htmlFor={f.key} className="flex items-center gap-1.5 text-xs font-medium text-gray-400">
              <span>{f.icon}</span>
              {f.label}
              <span className="text-gray-600">({f.unit})</span>
            </label>
            <input
              id={f.key}
              type="number"
              min={f.min}
              max={f.max}
              step={f.step}
              value={values[f.key]}
              onChange={e => handleChange(f.key, e.target.value)}
              className={`network-input ${errors[f.key] ? 'border-danger/60 focus:border-danger' : ''}`}
              placeholder={f.hint}
              disabled={isLoading}
            />
            {errors[f.key] && (
              <span className="text-xs text-danger">{errors[f.key]}</span>
            )}
          </div>
        ))}
      </div>

      {/* Submit */}
      <button
        id="predict-btn"
        type="submit"
        className="btn-primary w-full flex items-center justify-center gap-2"
        disabled={isLoading}
      >
        {isLoading ? (
          <>
            <span className="spinner" />
            Analysing…
          </>
        ) : (
          <>
            <span>🧠</span> Predict Congestion
          </>
        )}
      </button>
    </form>
  )
}
