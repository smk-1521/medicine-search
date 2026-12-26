"use client";

export function LoadError({ retry }: { retry: () => void }) {
  return (
    <div className="message error" role="alert">
      <h2>Could not load medicine data</h2>
      <p>The openFDA service may be busy or offline. Please try again.</p>
      <button type="button" onClick={() => retry()}>
        Try again
      </button>
    </div>
  );
}
