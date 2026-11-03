import Link from "next/link";

export default function NotFound() {
  return (
    <main className="not-found">
      <p className="mono">[ 404 ]</p>
      <h1 className="display">Nothing here.</h1>
      <p>The frame you were looking for is not in this edit.</p>
      <Link className="outline-button" href="/">
        <span>Back home</span>
        <span className="outline-button__arrow">↗</span>
      </Link>
    </main>
  );
}
