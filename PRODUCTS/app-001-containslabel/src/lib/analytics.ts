// Tiny analytics hook. Events land in the Supabase `events` table.
// Client: track("signup_clicked", { plan: "pro" })
// Server: trackServer("purchase", { plan: "pro" }, userId)

export type EventProps = Record<string, string | number | boolean | null>;

const ANON_KEY = "anon_id";

function anonId() {
  try {
    let id = localStorage.getItem(ANON_KEY);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(ANON_KEY, id);
    }
    return id;
  } catch {
    return null;
  }
}

/** Fire-and-forget from the browser. Never throws. */
export function track(name: string, props: EventProps = {}) {
  if (typeof window === "undefined") return;
  const body = JSON.stringify({ name, props, path: location.pathname, anonId: anonId() });
  if (!navigator.sendBeacon?.("/api/track", new Blob([body], { type: "application/json" }))) {
    fetch("/api/track", { method: "POST", body, keepalive: true, headers: { "content-type": "application/json" } }).catch(
      () => {},
    );
  }
}
