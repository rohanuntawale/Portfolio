"use client";

import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";

const LEAVE_MS = 260;
const Ctx = createContext<(href: string) => void>(() => {});
export const useNavigate = () => useContext(Ctx);

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Fades the current page out before moving on and eases the next one in. */
export default function PageTransition({ children, before, after }: { children: ReactNode; before?: ReactNode; after?: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [leaving, setLeaving] = useState(false);
  const timer = useRef(0);
  const fallback = useRef(0);
  const pending = useRef<string | null>(null);

  const navigate = useCallback(
    (href: string) => {
      const url = new URL(href, window.location.href);
      if (url.pathname === window.location.pathname || reduced()) {
        router.push(href);
        return;
      }
      if (pending.current) return;
      pending.current = href;
      router.prefetch(url.pathname);
      setLeaving(true);
      timer.current = window.setTimeout(() => {
        document.documentElement.style.scrollBehavior = "auto";
        router.push(href);
        fallback.current = window.setTimeout(() => {
          pending.current = null;
          document.documentElement.style.scrollBehavior = "";
          setLeaving(false);
        }, 4000);
      }, LEAVE_MS);
    },
    [router],
  );

  useLayoutEffect(() => {
    window.clearTimeout(timer.current);
    window.clearTimeout(fallback.current);
    pending.current = null;
    setLeaving(false);
    const id = window.setTimeout(() => (document.documentElement.style.scrollBehavior = ""), 100);
    return () => window.clearTimeout(id);
  }, [pathname]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || a.hasAttribute("download") || (a.target && a.target !== "_self") || a.dataset.dragged) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin || url.pathname === window.location.pathname) return;
      if (/\.\w+$/.test(url.pathname) || reduced()) return;
      e.preventDefault();
      navigate(url.pathname + url.search + url.hash);
    };
    window.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("click", onClick, true);
      window.clearTimeout(timer.current);
      window.clearTimeout(fallback.current);
    };
  }, [navigate]);

  const home = pathname === "/";
  return (
    <Ctx.Provider value={navigate}>
      {before}
      <div key={pathname} data-page={leaving ? "leaving" : "shown"} className={home ? "page-fade" : "page-rise"}>
        {children}
      </div>
      {after}
    </Ctx.Provider>
  );
}
