import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// React Router doesn't scroll to #anchors after a client-side navigation or redirect.
// Scroll to the element once the page has rendered.
export function useScrollToHash() {
  const { hash, pathname } = useLocation();
  useEffect(() => {
    if (!hash) return;
    const id = decodeURIComponent(hash.slice(1));
    const t = window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ block: "start" }), 60);
    return () => window.clearTimeout(t);
  }, [hash, pathname]);
}
