import Link from "next/link";
import { ui } from "../lib/ui";

export default function NotFound() {
  return (
    <main className="not-found">
      <p className="mono">{ui.notFound.kicker}</p>
      <h1 className="display">{ui.notFound.title}</h1>
      <p>{ui.notFound.body}</p>
      <Link className="outline-button" href="/">
        <span>{ui.notFound.homeLabel}</span>
        <span className="outline-button__arrow">↗</span>
      </Link>
    </main>
  );
}
