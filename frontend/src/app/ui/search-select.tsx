"use client";

import { Fragment, useState } from "react";

export type Option = { value: number; label: string; search: string; group?: string };

// A text box that filters a list. The chosen value is sent with the form under `name`.
export function SearchSelect({ name, options, placeholder }: { name: string; options: Option[]; placeholder: string }) {
  const [text, setText] = useState("");
  const [picked, setPicked] = useState<Option | null>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  // Every typed word must be found, in any order. After a choice, show the full list again.
  const words = picked ? [] : text.toLowerCase().split(/\s+/);
  const shown = options.filter((o) => words.every((w) => o.search.toLowerCase().includes(w)));

  function pick(option: Option) {
    setPicked(option);
    setText(option.label);
    setOpen(false);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Escape") setOpen(false);
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive(Math.min(active + 1, shown.length - 1));
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive(Math.max(active - 1, 0));
    }
    if (e.key === "Enter") {
      e.preventDefault(); // don't submit the form
      if (open && shown[active]) pick(shown[active]);
    }
  }

  return (
    <div className="relative min-w-0 flex-1">
      <input type="hidden" name={name} value={picked?.value ?? ""} />
      <input
        value={text}
        placeholder={placeholder}
        aria-label={placeholder}
        autoComplete="off"
        className="w-full rounded-lg border p-2"
        // Blocks saving until something is chosen from the list.
        ref={(el) => { el?.setCustomValidity(picked ? "" : "Choose from the list"); }}
        onFocus={(e) => { e.currentTarget.select(); setActive(0); setOpen(true); }}
        onBlur={() => setOpen(false)}
        onChange={(e) => { setText(e.target.value); setPicked(null); setActive(0); setOpen(true); }}
        onKeyDown={onKeyDown}
      />
      {open && (
        <ul className="absolute z-10 mt-1 max-h-60 w-full overflow-y-auto rounded-lg border bg-white shadow-lg">
            {shown.map((o, i) => (
            <Fragment key={o.value}>
              {/* Show the heading when the group changes. */}
              {o.group && o.group !== shown[i - 1]?.group && (
                <li className="px-2 pt-2 font-bold text-black" onMouseDown={(e) => e.preventDefault()}>
                  {o.group}
                </li>
              )}
              <li
                ref={i === active ? (el) => { el?.scrollIntoView({ block: "nearest" }); } : undefined}
                className={`cursor-pointer py-2 pr-2 pl-4 hover:bg-neutral-100 ${i === active ? "bg-neutral-100" : ""}`}
                onMouseDown={(e) => e.preventDefault()} // keep the box focused until the click
                onClick={() => pick(o)}
              >
                {o.label}
              </li>
            </Fragment>
          ))}
          {shown.length === 0 && <li className="p-2 text-neutral-500">Not found</li>}
        </ul>
      )}
    </div>
  );
}