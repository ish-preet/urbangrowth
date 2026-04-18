export default function LoadingState({ label = 'Loading data', fullScreen = false }) {
  return (
    <div className={fullScreen ? 'min-h-screen flex items-center justify-center px-6' : 'flex items-center justify-center py-16'}>
      <div className="panel panel-strong max-w-md w-full p-8 text-center">
        <div className="mx-auto mb-4 h-12 w-12 rounded-full border-4 border-[#ecd8b2] border-t-[#0e8a7b] animate-spin" />
        <p className="heading-display text-2xl font-bold mb-2">UrbanGrowth</p>
        <p className="text-sm text-[var(--text-secondary)]">{label}</p>
      </div>
    </div>
  );
}
