"""
utils.py — helper functions for the prediction backend

This file handles two things:
  1. Generating simulated real-time network data (so we have something to display live)
  2. Formatting the prediction output, including a before/after routing comparison
"""

import random
import numpy as np
from typing import Dict, Any

# keeps track of the "current" network state so the simulation feels continuous
# rather than jumping around randomly each call
_sim_state = {
    "delay": 120.0,
    "packet_loss": 5.0,
    "throughput": 400.0,
    "queue_length": 300.0,
    "jitter": 20.0,
}

def generate_live_network_data() -> Dict[str, Any]:
    """
    Returns one snapshot of simulated network metrics.
    Uses a random walk so values change gradually — more realistic than pure random.
    """
    global _sim_state

    # small random nudge each call — makes the graph look natural
    _sim_state["delay"]        += random.uniform(-15, 15)
    _sim_state["packet_loss"]  += random.uniform(-1.5, 1.5)
    _sim_state["throughput"]   += random.uniform(-20, 20)
    _sim_state["queue_length"] += random.uniform(-30, 30)
    _sim_state["jitter"]       += random.uniform(-3, 3)

    # occasionally simulate a congestion spike — happens roughly 10% of the time
    if random.random() < 0.10:
        _sim_state["delay"]       += random.uniform(30, 80)
        _sim_state["packet_loss"] += random.uniform(2, 6)
        _sim_state["throughput"]  -= random.uniform(30, 100)

    # every so often reset to baseline so values don't drift too far
    if random.random() < 0.05:
        _sim_state = {
            "delay": 120.0,
            "packet_loss": 5.0,
            "throughput": 400.0,
            "queue_length": 300.0,
            "jitter": 20.0,
        }

    # clamp values to realistic bounds so nothing goes negative or absurd
    _sim_state["delay"]        = max(1.0,  min(500.0,  _sim_state["delay"]))
    _sim_state["packet_loss"]  = max(0.0,  min(30.0,   _sim_state["packet_loss"]))
    _sim_state["throughput"]   = max(5.0,  min(1000.0, _sim_state["throughput"]))
    _sim_state["queue_length"] = max(0.0,  min(1000.0, _sim_state["queue_length"]))
    _sim_state["jitter"]       = max(0.0,  min(150.0,  _sim_state["jitter"]))

    return {
        "delay":        round(_sim_state["delay"],        2),
        "packet_loss":  round(_sim_state["packet_loss"],  2),
        "throughput":   round(_sim_state["throughput"],   2),
        "queue_length": round(_sim_state["queue_length"], 2),
        "jitter":       round(_sim_state["jitter"],       2),
    }


def generate_historical_window(window_size: int = 20) -> list:
    """
    Generates a batch of historical snapshots to seed the chart on first load.
    Just calls the live generator in a loop.
    """
    history = []
    for _ in range(window_size):
        history.append(generate_live_network_data())
    return history


def get_route_suggestion(congestion: int, probability: float) -> str:
    """
    Picks which path to recommend based on how bad congestion looks.
    - Path A (primary) = no congestion detected
    - Path B (alternate) = mild congestion
    - Path C (emergency reroute) = heavy congestion (probability > 85%)
    """
    if congestion == 1:
        if probability > 0.85:
            return "Path C (Emergency Reroute)"
        return "Path B (Alternate Route)"
    return "Path A (Primary Route)"


def format_prediction_response(
    congestion: int,
    probability: float,
    current_metrics: Dict[str, Any]
) -> Dict[str, Any]:
    """
    Builds the full response dict that gets sent back to the frontend.

    If congestion was detected, we simulate what the metrics would look like
    after the routing change — delay and loss drop, throughput goes up.
    If everything is fine, the after values stay roughly the same.
    """
    suggested_route = get_route_suggestion(congestion, probability)

    # classify severity based on probability thresholds I chose after testing
    if probability > 0.7:
        severity = "High"
    elif probability >= 0.4:
        severity = "Medium"
    else:
        severity = "Low"

    # capture current metrics as the "before" state
    before_metrics = {
        "delay":        current_metrics.get("delay", 0),
        "packet_loss":  current_metrics.get("packet_loss", 0),
        "throughput":   current_metrics.get("throughput", 0),
    }

    after_metrics = before_metrics.copy()

    if congestion == 1:
        # simulate routing improvement — these ranges are based on typical
        # performance gains from rerouting in real networks
        after_metrics["delay"]       = round(max(1.0,   before_metrics["delay"]       * random.uniform(0.6, 0.8)), 2)  # 20-40% reduction
        after_metrics["packet_loss"] = round(max(0.0,   before_metrics["packet_loss"] * random.uniform(0.5, 0.7)), 2)  # 30-50% reduction
        after_metrics["throughput"]  = round(min(1000.0, before_metrics["throughput"] * random.uniform(1.2, 1.4)), 2)  # 20-40% increase
    else:
        # for a healthy network, just add a tiny random variation — almost no change
        after_metrics["delay"]       = round(max(1.0,   before_metrics["delay"]       * random.uniform(0.98, 1.02)), 2)
        after_metrics["packet_loss"] = round(max(0.0,   before_metrics["packet_loss"] * random.uniform(0.98, 1.02)), 2)
        after_metrics["throughput"]  = round(min(1000.0, before_metrics["throughput"] * random.uniform(0.98, 1.02)), 2)

    return {
        "congestion":      congestion,
        "probability":     round(probability, 4),
        "severity":        severity,
        "suggested_route": suggested_route,
        "before_metrics":  before_metrics,
        "after_metrics":   after_metrics,
    }
