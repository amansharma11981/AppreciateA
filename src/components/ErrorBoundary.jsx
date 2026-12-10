import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Application error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="fixed inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-[#A9D8F5] via-[#E8F6FF] to-[#FFF5E9] text-[#172747] p-6 text-center">
          <div className="text-5xl mb-4">🌷</div>
          <h1 className="text-2xl font-semibold mb-2">Amisha&apos;s Little World</h1>
          <p className="text-sm text-[#4D5E78] max-w-md mb-6">
            Something interrupted the world from loading. Click below to refresh.
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 bg-[#172747] text-white rounded-full font-medium shadow-md hover:bg-[#253d6b] transition-all cursor-pointer"
            >
              Reload World
            </button>
            <button
              onClick={() => {
                try {
                  localStorage.clear();
                } catch {}
                window.location.reload();
              }}
              className="px-5 py-2.5 bg-white/80 border border-[#4D5E78]/20 text-[#172747] rounded-full font-medium shadow-sm hover:bg-white transition-all cursor-pointer"
            >
              Reset Data & Reload
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
