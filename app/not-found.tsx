import Link from "next/link";

export default function NotFound() {
  return (
    <main data-view="stars" className="shadow-text mx-auto flex min-h-dvh max-w-2xl flex-col justify-center px-5">
      <p className="font-data text-sm uppercase tracking-wider text-signal">Error 404</p>
      <h1 className="heading mt-3 text-6xl md:text-7xl">This page is missing.</h1>
      <div aria-hidden="true" className="my-8 h-px w-32 bg-signal" />
      <p className="text-lg text-dim">That URL does not match a page on this site.</p>
      <div className="mt-6 flex gap-2">
        <Link href="/" className="btn btn-primary">Back home</Link>
        <Link href="/projects" className="btn">See projects</Link>
      </div>
    </main>
  );
}
