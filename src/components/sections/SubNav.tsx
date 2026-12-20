"use client";

import { useEffect, useRef, useState } from "react";

/** Sticky pill navigation that highlights the section in view. */
export function SubNav({ label, items }: { label?: string; items: { label: string; href: string }[] }) {
  const [active, setActive] = useState(items[0]?.href);
  const list = useRef<HTMLUListElement>(null);

  // On narrow screens the bar scrolls sideways: keep the current item in view
  useEffect(() => {
    const ul = list.current;
    const a = ul?.querySelector<HTMLElement>('[aria-current="true"]');
    if (!ul || !a || ul.scrollWidth <= ul.clientWidth) return;
    ul.scrollTo({ left: a.offsetLeft - (ul.clientWidth - a.offsetWidth) / 2, behavior: "smooth" });
  }, [active]);

  useEffect(() => {
    const sections = items
      .map((i) => document.querySelector<HTMLElement>(i.href))
      .filter((el): el is HTMLElement => !!el);
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(`#${visible[0].target.id}`);
      },
      { rootMargin: "-30% 0px -60% 0px" },
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [items]);

  return (
    <nav aria-label="On this page" className="sticky top-[80px] z-40 bg-transparent">
      <div className="shell py-3">
        <ul
          ref={list}
          className="relative flex w-fit max-w-full items-center gap-1 overflow-x-auto border border-line bg-white/95 p-1 shadow-[0_8px_24px_rgba(11,11,16,0.08)] backdrop-blur [scrollbar-width:none]"
          role="list"
        >
          {label && (
            <li className="kicker hidden shrink-0 border-r border-line px-4 !text-[0.68rem] text-brand md:block" aria-hidden="true">
              {label}
            </li>
          )}
          {items.map((i) => (
            <li key={i.href} className="shrink-0">
              <a
                href={i.href}
                aria-current={active === i.href ? "true" : undefined}
                className={`block px-4 py-2.5 text-[0.82rem] font-semibold transition-colors ${
                  active === i.href ? "bg-ink text-white" : "text-ink-soft hover:text-ink"
                }`}
              >
                {i.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
