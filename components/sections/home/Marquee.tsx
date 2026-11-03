interface MarqueeProps {
  text: string;
}

export function Marquee({ text }: MarqueeProps) {
  return (
    <section className="marquee" aria-label={text}>
      <div className="marquee__track" aria-hidden="true">
        <span className="display">{text}</span>
        <span className="display">{text}</span>
        <span className="display">{text}</span>
      </div>
    </section>
  );
}
