// src/hooks/useSimulation.js
// Custom hook: polls /simulate every 2 seconds and builds a rolling chart dataset
// Keeps the logic out of the main Dashboard UI so it's cleaner to read.

import { useState, useEffect, useCallback, useRef } from 'react'
import { simulateNetwork, getHistory } from '../api/networkApi'

// Keep the last 30 data points on the chart so it doesn't get squished
const MAX_POINTS = 30

export function useSimulation(enabled = true, intervalMs = 2000) {
  const [chartData, setChartData] = useState([])
  const [latestSnapshot, setLatestSnapshot] = useState(null)
  const [isConnected, setIsConnected] = useState(false)
  const [error, setError] = useState(null)
  
  // keeping track of timers and ticks in useRef so they don't trigger re-renders
  const timerRef = useRef(null)
  const tickRef = useRef(0)

  // ── Seed with historical data on mount ─────────────────────────────────────
  // When the component first loads, fetch a batch of history so the chart isn't empty
  useEffect(() => {
    getHistory(20)
      .then(({ data }) => {
        const seeded = data.map((d, i) => ({ ...d, tick: i }))
        setChartData(seeded)
        if (seeded.length > 0) setLatestSnapshot(seeded[seeded.length - 1])
        tickRef.current = seeded.length
        setIsConnected(true)
      })
      .catch(() => setError('Could not connect to backend. Is the API server running?'))
  }, [])

  // ── Poll /simulate periodically ───────────────────────────────────────────
  // Every interval (2s), grab a new live snapshot and append it to the chart dataset
  const fetchSnapshot = useCallback(async () => {
    try {
      const snap = await simulateNetwork()
      const point = { ...snap, tick: tickRef.current++ }
      setLatestSnapshot(point)
      
      // Update chart array: add the new point, and if it's too long, slice off the oldest one
      setChartData(prev => {
        const next = [...prev, point]
        return next.length > MAX_POINTS ? next.slice(next.length - MAX_POINTS) : next
      })
      setError(null)
      setIsConnected(true)
    } catch {
      setIsConnected(false)
      setError('Connection lost. Retrying…')
    }
  }, [])

  // sets up the actual polling timer
  useEffect(() => {
    if (!enabled) return
    timerRef.current = setInterval(fetchSnapshot, intervalMs)
    return () => clearInterval(timerRef.current)
  }, [enabled, intervalMs, fetchSnapshot])

  return { chartData, latestSnapshot, isConnected, error }
}
