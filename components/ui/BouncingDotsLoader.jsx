export function BouncingDotsLoader() {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-5" role="status" aria-live="polite" aria-label="Creating your image">
      <div className="flex items-center gap-2" aria-hidden="true">
        <span className="hunter-bounce-dot h-3 w-3 rounded-full bg-violet-500 shadow-[0_0_14px_rgba(139,92,246,.65)]" />
        <span className="hunter-bounce-dot h-3 w-3 rounded-full bg-violet-500 shadow-[0_0_14px_rgba(139,92,246,.65)] [animation-delay:120ms]" />
        <span className="hunter-bounce-dot h-3 w-3 rounded-full bg-violet-500 shadow-[0_0_14px_rgba(139,92,246,.65)] [animation-delay:240ms]" />
      </div>
      <span className="hunter-loader-text text-sm font-medium text-violet-700 dark:text-violet-300">Creating your image...</span>
    </div>
  );
}
