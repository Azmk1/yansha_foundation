import { StrictMode, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { SystemRing, type SystemRingItem } from "./ring/SystemRing.js";
import "@yansha-os/ui/styles";
import "./styles.css";

// Neutral synthetic navigation. Product hierarchies (e.g. Sahwa's Qur'an /
// Worship / Learn tree) are consumer data — never hard-coded in the primitive.
const NAVIGATION: Array<SystemRingItem> = [
  { id: "home", label: "Home", icon: "home" },
  {
    id: "library",
    label: "Library",
    icon: "folder",
    children: [
      { id: "browse", label: "Browse", icon: "search" },
      { id: "saved", label: "Saved", icon: "bookmark" },
      { id: "recent", label: "Recent", icon: "clock" },
    ],
  },
  {
    id: "work",
    label: "Work",
    icon: "briefcase",
    children: [
      { id: "tasks", label: "Tasks", icon: "folder" },
      { id: "reviews", label: "Reviews", icon: "clock" },
    ],
  },
  { id: "learn", label: "Learn", icon: "book-open" },
  { id: "settings", label: "Settings", icon: "compass", disabled: true },
];

const LOG_LINES = 6;

export default function App() {
  const regionRef = useRef<HTMLDivElement>(null);
  const [log, setLog] = useState<string[]>([]);
  const [coarse, setCoarse] = useState(
    () => window.matchMedia("(pointer: coarse)").matches
  );

  const record = (message: string) =>
    setLog((prev) => [message, ...prev].slice(0, LOG_LINES));

  return (
    <StrictMode>
      <main className="lab-shell">
        <header className="lab-header">
          <h1>Yansha UI Lab</h1>
          <p className="lab-subtitle">System Ring — persistent radial navigation</p>
        </header>

        <div className="lab-note" data-note={coarse ? "coarse" : "fine"}>
          {coarse
            ? "Coarse pointer detected — apps supply conventional navigation here; the ring defers itself."
            : "Right-click inside the dashed region to summon the ring. Shift+right-click keeps the native menu. Keyboard: Shift+F10 / ContextMenu key."}
        </div>

        <div ref={regionRef} className="lab-stage" data-region="ring" tabIndex={0} aria-label="System Ring demo region">
          <p className="lab-stage-hint">
            This region is a navigation region. Right-click or press
            Shift+F10 to open the System Ring.
          </p>
        </div>

        <SystemRing
          regionRef={regionRef}
          items={NAVIGATION}
          onSelect={(id, item) => record(`navigate → ${item.label} (${id})`)}
          onClose={() => record("ring closed")}
        />

        <section className="lab-events" aria-label="Ring events">
          <h2>Events</h2>
          {log.length === 0 ? (
            <p className="lab-events-empty">No selections yet.</p>
          ) : (
            <ol className="lab-events-list">
              {log.map((line, index) => (
                <li key={`${index}-${line}`}>{line}</li>
              ))}
            </ol>
          )}
        </section>

        <footer className="lab-footer">
          <p>
            Foundation charter law: familiar software, unmistakably Yansha —
            never harder to use. Wheel scrolling is never intercepted; the
            native context menu survives on editable content, selections, and
            Shift+right-click.
          </p>
        </footer>
      </main>
    </StrictMode>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
