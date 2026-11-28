"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type FocusEvent,
} from "react";

const subscribeReducedMotion = (onStoreChange: () => void) => {
  if (typeof window === "undefined" || !window.matchMedia) return () => {};
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", onStoreChange);
  return () => mq.removeEventListener("change", onStoreChange);
};

const getReducedMotion = () => {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
};

const subscribeTabVisible = (onStoreChange: () => void) => {
  if (typeof document === "undefined") return () => {};
  document.addEventListener("visibilitychange", onStoreChange);
  return () => document.removeEventListener("visibilitychange", onStoreChange);
};

const getTabVisible = () => {
  if (typeof document === "undefined") return true;
  return document.visibilityState === "visible";
};

export function useReducedMotion() {
  return useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotion,
    () => false,
  );
}

export function useAutoCycle<T extends HTMLElement = HTMLDivElement>({
  count,
  intervalMs = 2800,
  enabled = true,
  cooldownMs = 10000,
  initialIndex = 0,
}: {
  count: number;
  intervalMs?: number;
  enabled?: boolean;
  cooldownMs?: number;
  initialIndex?: number;
}) {
  const ref = useRef<T | null>(null);
  const cooldownTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [index, setIndex] = useState(initialIndex);
  const [inView, setInView] = useState(false);
  const [focused, setFocused] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [coolingDown, setCoolingDown] = useState(false);
  const [isManual, setIsManual] = useState(false);

  const reducedMotion = useReducedMotion();
  const tabVisible = useSyncExternalStore(
    subscribeTabVisible,
    getTabVisible,
    () => true,
  );

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      const id = setTimeout(() => setInView(true), 0);
      return () => clearTimeout(id);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setInView(entry.isIntersecting);
      },
      { threshold: 0.01 },
    );
    observer.observe(el);
    const rect = el.getBoundingClientRect();
    const id =
      rect.top < window.innerHeight && rect.bottom > 0
        ? setTimeout(() => setInView(true), 0)
        : null;
    return () => {
      if (id) clearTimeout(id);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    return () => {
      if (cooldownTimer.current) clearTimeout(cooldownTimer.current);
    };
  }, []);

  const isRunning =
    enabled &&
    count > 1 &&
    !reducedMotion &&
    inView &&
    tabVisible &&
    !focused &&
    !userPaused &&
    !coolingDown;

  useEffect(() => {
    if (!isRunning) return;
    const id = setTimeout(() => {
      setIsManual(false);
      setIndex((prev) => (prev + 1) % count);
    }, intervalMs);
    return () => clearTimeout(id);
  }, [isRunning, index, count, intervalMs]);

  const manualSelect = useCallback(
    (nextIndex: number) => {
      setIsManual(true);
      setIndex(nextIndex);
      setCoolingDown(true);
      if (cooldownTimer.current) clearTimeout(cooldownTimer.current);
      cooldownTimer.current = setTimeout(() => {
        setCoolingDown(false);
      }, cooldownMs);
    },
    [cooldownMs],
  );

  const togglePause = useCallback(() => {
    const next = !userPaused;
    setUserPaused(next);
    if (!next) {
      setFocused(false);
      setCoolingDown(false);
      if (cooldownTimer.current) clearTimeout(cooldownTimer.current);
    }
  }, [userPaused]);

  const onFocusCapture = useCallback((e: FocusEvent<T>) => {
    if (e.target instanceof HTMLElement && e.target.matches(":focus-visible")) {
      setFocused(true);
    }
  }, []);
  const onBlurCapture = useCallback((e: FocusEvent<T>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
      setFocused(false);
    }
  }, []);

  const cycleStyle = {
    "--cycle-ms": `${intervalMs}ms`,
  } as CSSProperties;

  return {
    ref,
    index: count > 0 ? index % count : 0,
    isRunning,
    isPaused: userPaused,
    isManual,
    inView,
    reducedMotion,
    manualSelect,
    togglePause,
    containerProps: {
      ref,
      onFocusCapture,
      onBlurCapture,
      style: cycleStyle,
      "data-cycling": isRunning ? "running" : "paused",
    },
  };
}

export function useScrollReveals(rootRef: React.RefObject<HTMLElement | null>) {
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const targets = Array.from(
      root.querySelectorAll<HTMLElement>("[data-reveal]"),
    );
    if (!targets.length) return;

    if (reducedMotion || typeof IntersectionObserver === "undefined") {
      for (const el of targets) el.setAttribute("data-reveal", "shown");
      return;
    }

    root.classList.add("reveal-ready");
    const pending = new Set<HTMLElement>(targets);

    const reveal = (el: HTMLElement) => {
      el.setAttribute("data-reveal", "shown");
      pending.delete(el);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (
            entry.isIntersecting ||
            entry.boundingClientRect.top < window.innerHeight * 0.96
          ) {
            reveal(entry.target as HTMLElement);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.05 },
    );

    const checkVisible = () => {
      for (const el of Array.from(pending)) {
        if (el.getBoundingClientRect().top < window.innerHeight * 0.96) {
          reveal(el);
          observer.unobserve(el);
        }
      }
      if (!pending.size) {
        window.removeEventListener("scroll", checkVisible);
      }
    };

    for (const el of targets) {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.96) {
        reveal(el);
      } else {
        observer.observe(el);
      }
    }

    if (pending.size) {
      window.addEventListener("scroll", checkVisible, { passive: true });
    }

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", checkVisible);
    };
  }, [rootRef, reducedMotion]);
}

export function useAnimatedNumber(target: number, durationMs = 460) {
  const reducedMotion = useReducedMotion();
  const [display, setDisplay] = useState(target);
  const currentRef = useRef(target);

  useEffect(() => {
    if (reducedMotion || durationMs <= 0) {
      const id = requestAnimationFrame(() => {
        currentRef.current = target;
        setDisplay(target);
      });
      return () => cancelAnimationFrame(id);
    }

    const from = currentRef.current;
    if (from === target) return;
    const start = performance.now();
    let rafId = 0;

    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = from + (target - from) * eased;
      currentRef.current = next;
      setDisplay(progress >= 1 ? target : next);
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [target, durationMs, reducedMotion]);

  return reducedMotion ? target : display;
}
