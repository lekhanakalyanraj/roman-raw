'use client';

/** Shown if a screen fails. */
export default function ErrorScreen({ error, reset }) {
  return (
    <div id="error-message" role="alert">
      <p>{error.message}</p>
      <button onClick={reset}>Try again</button>
    </div>
  );
}
