import { useEffect } from "react";

// Calls onTimeout after `minutes` without mouse, keyboard or touch activity
export default function useSessionTimeout(onTimeout, minutes = 30) {
  useEffect(() => {
    let timer;
    const reset = () => {
      clearTimeout(timer);
      timer = setTimeout(onTimeout, minutes * 60 * 1000);
    };
    const events = ["mousemove", "keydown", "click", "scroll", "touchstart"];
    events.forEach((e) => window.addEventListener(e, reset));
    reset();
    return () => {
      clearTimeout(timer);
      events.forEach((e) => window.removeEventListener(e, reset));
    };
  }, [onTimeout, minutes]);
}
