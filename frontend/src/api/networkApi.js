// src/api/networkApi.js
// Centralised Axios client for communicating with the FastAPI backend
// This file handles all the network requests so our components stay clean.

import axios from 'axios'

// default to /api if no env variable is set, though in dev we proxy to localhost:8000
const BASE_URL = import.meta.env.VITE_API_URL || '/api'

const client = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
})

// ── Predict congestion from user input ──────────────────────────────────────
// hits the /predict endpoint with the form values to get the AI model's decision
export async function predictCongestion(params) {
  const { data } = await client.post('/predict', params)
  return data
}

// ── Get a single live network snapshot ──────────────────────────────────────
// calls /simulate to get a single random-walk data point for the live chart
export async function simulateNetwork() {
  const { data } = await client.get('/simulate')
  return data
}

// ── Get historical batch for seeding charts ──────────────────────────────────
// gets a chunk of past data so the chart isn't empty when you first load the page
export async function getHistory(window = 20) {
  const { data } = await client.get(`/history?window=${window}`)
  return data
}

// ── Get analytics metrics ──────────────────────────────────────────────────
// fetches running averages and congestion rate for the analytics cards
export async function getMetrics() {
  const { data } = await client.get('/metrics')
  return data
}

// ── Health check ─────────────────────────────────────────────────────────────
// simple ping to see if the backend server is running and the ML model is loaded
export async function healthCheck() {
  const { data } = await client.get('/health')
  return data
}
