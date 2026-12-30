import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="page-message">
      <h1>There is nothing at this address</h1>
      <p>
        <Link href="/">Go to the sky</Link>
      </p>
    </main>
  );
}
