export function ViewerIntro() {
  return (
    <div className="space-y-3 rounded-xl border border-white/8 bg-[#161616] p-5 sm:p-6">
      <p className="text-xs font-medium tracking-[0.2em] text-stone-500">LOCAL PDF VIEWER</p>
      <h1 className="text-3xl font-semibold text-white sm:text-4xl">PDF reader in dark mode.</h1>
      <p className="max-w-2xl text-base leading-7 text-stone-300">
        Drop a PDF or choose a file. It runs in your browser.
      </p>
    </div>
  );
}