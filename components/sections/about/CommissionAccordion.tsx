"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import type { AboutContent } from "../../../content/types";
import { ui } from "../../../lib/ui";

interface CommissionAccordionProps {
  content: AboutContent["commissions"];
}

export function CommissionAccordion({ content }: CommissionAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const reducedMotion = useReducedMotion();

  return (
    <section className="commissions content-pad">
      <div className="commissions__head">
        <p className="eyebrow mono">[ {content.label} ]</p>
        <p>{content.intro}</p>
      </div>
      <div className="commissions__list">
        {content.items.map((item, index) => {
          const open = openIndex === index;
          const panelId = `commission-panel-${item.number}`;
          return (
            <div key={item.number} className={`commission${open ? " is-open" : ""}`}>
              <button
                type="button"
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => setOpenIndex(open ? null : index)}
              >
                <span className="mono">{item.number}</span>
                <span className="commission__title display">{item.title}</span>
                <span className="commission__meta mono">{item.meta}</span>
                <span className="commission__plus" aria-hidden="true">
                  <i />
                  <i />
                </span>
              </button>
              <AnimatePresence initial={false}>
                {open && (
                  <motion.div
                    id={panelId}
                    className="commission__panel"
                    initial={reducedMotion ? false : { height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={reducedMotion ? undefined : { height: 0, opacity: 0 }}
                    transition={{ duration: 0.45, ease: [0.12, 0.23, 0.27, 1] }}
                  >
                    <div>
                      <p>{item.description}</p>
                      <p className="mono">{ui.commissionAccordion.deliverablesLabel}</p>
                      <ul>
                        {item.deliverables.map((deliverable) => (
                          <li key={deliverable}>{deliverable}</li>
                        ))}
                      </ul>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </section>
  );
}
