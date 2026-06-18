// src/components/Navbar.jsx
// Top navigation bar — shows project name, developer info, and API status

export default function Navbar({ isConnected }) {
  return (
    <header className="border-b border-border/50 bg-dark/80 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">

        {/* Project branding */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/30">
            <span className="text-xl">🛜</span>
          </div>
          <div>
            <h1 className="text-lg font-bold gradient-text leading-tight">Smart Network Congestion Monitor</h1>
            <p className="text-[11px] text-gray-500 leading-tight">AI-Based Predictive Routing System &nbsp;·&nbsp; Developed by Vidhan Dwivedi</p>
          </div>
        </div>

        {/* Right side info */}
        <div className="flex items-center gap-5">
          {/* Tech stack info — hidden on small screens */}
          <div className="hidden md:flex items-center gap-2 text-xs text-gray-500">
            <span>RandomForest Classifier</span>
            <span className="text-border">|</span>
            <span>scikit-learn</span>
          </div>

          {/* Connection status */}
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium ${
            isConnected
              ? 'bg-success/10 text-success border border-success/25'
              : 'bg-danger/10 text-danger border border-danger/25'
          }`}>
            <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-success live-dot' : 'bg-danger'}`} />
            {isConnected ? 'API Connected' : 'Disconnected'}
          </div>
        </div>
      </div>
    </header>
  )
}
