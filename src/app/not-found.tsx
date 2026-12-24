import type { Metadata } from 'next';
import Link from 'next/link';

/* An address that does not exist must not point search engines at the home page as its original. */
export const metadata: Metadata = { title: 'Page not found', robots: { index: false }, alternates: { canonical: null } };

export default function NotFound() {
  return (
    <main className="lost" id="main">
      <h1>Page not found</h1>
      <p>There is nothing at this address.</p>
      <Link className="btn sun" href="/">
        Back to the page
      </Link>
    </main>
  );
}
