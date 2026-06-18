// src/components/RouteVisualizer.jsx
// Animated routing path diagram
// This shows a simple visual representation of the network topology
// and highlights which path the AI model selected.

export default function RouteVisualizer({ route, congestion }) {
  // simple checking to see which route we're currently on
  const isAlt = route && route.includes('B')
  const isEmergency = route && route.includes('C')

  return (
    <div className="glass-card p-5">
      <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-widest mb-4">
        Routing Topology
      </h3>

      <div className="flex items-center justify-between gap-2 px-2">
        {/* Source device on the left */}
        <div className="flex flex-col items-center gap-1">
          <div className="w-12 h-12 rounded-2xl bg-primary/20 border border-primary/40 flex items-center justify-center text-2xl shadow-lg shadow-primary/20">
            💻
          </div>
          <span className="text-xs text-gray-500">Source</span>
        </div>

        {/* 
          Path lines connecting source and destination.
          The active path runs through the middle and gets a glowing colored line.
        */}
        <div className="flex-1 flex flex-col gap-2 relative">
          
          {/* Path A - Primary (green when active) */}
          <div className="flex items-center gap-1">
            <div className={`flex-1 h-0.5 rounded-full transition-all duration-700 ${
              !isAlt && !isEmergency ? 'bg-success shadow-[0_0_8px_#00C48C]' : 'bg-gray-700'
            }`} />
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium whitespace-nowrap transition-all duration-500 ${
              !isAlt && !isEmergency
                ? 'bg-success/20 text-success border border-success/30'
                : 'bg-gray-800 text-gray-600 border border-gray-700'
            }`}>
              Path A {!isAlt && !isEmergency && route ? '✓' : ''}
            </span>
            <div className={`flex-1 h-0.5 rounded-full ${!isAlt && !isEmergency ? 'bg-success shadow-[0_0_8px_#00C48C]' : 'bg-gray-700'}`} />
          </div>

          {/* Path B - Alternate (yellow when active) */}
          <div className="flex items-center gap-1">
            <div className={`flex-1 h-0.5 rounded-full transition-all duration-700 ${
              isAlt && !isEmergency ? 'bg-warn shadow-[0_0_8px_#FFB830]' : 'bg-gray-700'
            }`} />
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium whitespace-nowrap transition-all duration-500 ${
              isAlt && !isEmergency
                ? 'bg-warn/20 text-warn border border-warn/30'
                : 'bg-gray-800 text-gray-600 border border-gray-700'
            }`}>
              Path B {isAlt && !isEmergency ? '✓' : ''}
            </span>
            <div className={`flex-1 h-0.5 rounded-full ${isAlt && !isEmergency ? 'bg-warn shadow-[0_0_8px_#FFB830]' : 'bg-gray-700'}`} />
          </div>

          {/* Path C - Emergency reroute (red when active) */}
          <div className="flex items-center gap-1">
            <div className={`flex-1 h-0.5 rounded-full transition-all duration-700 ${
              isEmergency ? 'bg-danger shadow-[0_0_8px_#FF4D6D]' : 'bg-gray-700'
            }`} />
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium whitespace-nowrap transition-all duration-500 ${
              isEmergency
                ? 'bg-danger/20 text-danger border border-danger/30'
                : 'bg-gray-800 text-gray-600 border border-gray-700'
            }`}>
              Path C {isEmergency ? '⚡' : ''}
            </span>
            <div className={`flex-1 h-0.5 rounded-full ${isEmergency ? 'bg-danger shadow-[0_0_8px_#FF4D6D]' : 'bg-gray-700'}`} />
          </div>
        </div>

        {/* Destination device on the right */}
        <div className="flex flex-col items-center gap-1">
          <div className="w-12 h-12 rounded-2xl bg-accent/20 border border-accent/40 flex items-center justify-center text-2xl shadow-lg shadow-accent/20">
            🖥️
          </div>
          <span className="text-xs text-gray-500">Destination</span>
        </div>
      </div>

      {/* Active route label below the diagram */}
      {route && (
        <div className={`mt-4 text-center text-xs font-semibold py-2 rounded-lg ${
          isEmergency ? 'text-danger bg-danger/10' : isAlt ? 'text-warn bg-warn/10' : 'text-success bg-success/10'
        }`}>
          Active: {route}
        </div>
      )}
    </div>
  )
}
