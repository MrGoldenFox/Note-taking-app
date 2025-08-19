import React from "react";

export default function TagChips({ tags = [], active = [], onToggle }) {
  const isActive = (t) => active.includes(t);
  return (
    <div className="chips">
      {tags.map((t) => (
        <button
          key={t}
          className="tag"
          onClick={() => onToggle?.(t)}
          title={isActive(t) ? "Click to remove filter" : "Click to filter by tag"}
          style={{ background: isActive(t) ? "#e5e7eb" : "transparent" }}
        >
          #{t}
        </button>
      ))}
    </div>
  );
}
