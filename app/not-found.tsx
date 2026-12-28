import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-2xl flex-col justify-center px-5">
      <p className="font-data text-sm text-signal">Error 404</p>
      <h1 className="heading mt-3 text-6xl md:text-7xl">This part isn&apos;t on the bench.</h1>
      <div aria-hidden="true" className="dim-line my-8 opacity-50" />
      <p className="text-lg text-dim">The page you asked for doesn&apos;t exist.</p>
      <div className="mt-6 flex gap-2">
        <Link href="/" className="btn btn-primary">Back home</Link>
        <Link href="/projects" className="btn">See projects</Link>
      </div>
    </main>
  );
}
