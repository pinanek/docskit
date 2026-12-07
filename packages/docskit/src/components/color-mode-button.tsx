import { createSignal, onSettled } from "solid-js";
import { COLOR_MODE_KEY } from "../lib/color-mode.js";
import styles from "./color-mode-button.module.css";

const COLOR_MODE_EVENT = "docskit-color-mode-change";

// Matching path commands let the spring interpolate between the Lucide sun and moon.
const SUN_PATH =
  "M15.994 12.216C15.878 14.366 14.081 16.038 11.928 15.999C9.776 15.961 8.04 14.225 8.001 12.073C7.962 9.92 9.633 8.123 11.783 8.006C11.969 7.996 12.156 7.999 12.341 8.015C14.281 8.181 15.819 9.719 15.985 11.658C16.001 11.844 16.004 12.03 15.994 12.216Z";
const MOON_PATH =
  "M20.985 12.486C20.724 17.323 16.68 21.086 11.837 20.999C6.993 20.913 3.087 17.007 3 12.163C2.912 7.32 6.675 3.276 11.512 3.014C11.917 2.992 12.129 3.474 11.914 3.817C8.541 9.214 14.785 15.458 20.182 12.085C20.526 11.87 21.007 12.081 20.985 12.486Z";

function storedMode(): string | null {
  try {
    return localStorage.getItem(COLOR_MODE_KEY);
  } catch {
    return null;
  }
}

export function ColorModeButton(): import("@solidjs/web").JSX.Element {
  const [dark, setDark] = createSignal<boolean>();
  let path: SVGPathElement | undefined;
  let rays: SVGGElement | undefined;
  let morph: ReturnType<typeof import("animejs/animation").animate> | undefined;
  let request = 0;

  const updatePath = async (element: SVGPathElement, next: string, motion: boolean) => {
    const current = ++request;
    morph?.cancel();

    if (motion) {
      try {
        const [{ animate }, { spring }] = await Promise.all([
          import("animejs/animation"),
          import("animejs/easings/spring"),
        ]);
        if (current !== request) return;
        morph = animate(element, { d: next, ease: spring({ stiffness: 300, damping: 40 }) });
        return;
      } catch {
        if (current !== request) return;
      }
    }

    element.setAttribute("d", next);
  };

  const sync = (animateChange = false) => {
    const mode = document.documentElement.classList.contains("dark");
    const next = mode ? MOON_PATH : SUN_PATH;
    setDark(mode);

    const motion = animateChange && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (path) void updatePath(path, next, motion);
    if (rays) {
      rays.toggleAttribute("data-animate", motion);
      rays.style.opacity = mode ? "0" : "1";
      rays.style.scale = mode ? "0" : "1";
    }
  };

  onSettled(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const applyPreference = () => {
      const stored = storedMode();
      const mode = stored === "dark" || (stored !== "light" && media.matches);
      document.documentElement.classList.toggle("dark", mode);
      document.documentElement.style.colorScheme = mode ? "dark" : "light";
      sync();
    };
    const onThemeChange = () => sync(true);

    applyPreference();
    window.addEventListener(COLOR_MODE_EVENT, onThemeChange);
    window.addEventListener("storage", applyPreference);
    media.addEventListener("change", applyPreference);
    return () => {
      request++;
      morph?.cancel();
      window.removeEventListener(COLOR_MODE_EVENT, onThemeChange);
      window.removeEventListener("storage", applyPreference);
      media.removeEventListener("change", applyPreference);
    };
  });

  const toggle = () => {
    const root = document.documentElement;
    const mode = !root.classList.contains("dark");
    try {
      localStorage.setItem(COLOR_MODE_KEY, mode ? "dark" : "light");
    } catch {
      // The button still works when browser storage is unavailable.
    }
    root.classList.toggle("dark", mode);
    root.style.colorScheme = mode ? "dark" : "light";
    window.dispatchEvent(new Event(COLOR_MODE_EVENT));
  };

  const label = () =>
    dark() === undefined
      ? "Toggle color mode"
      : dark()
        ? "Switch to light mode"
        : "Switch to dark mode";

  return (
    <button
      type="button"
      class={styles.button}
      aria-label={label()}
      aria-pressed={dark() === undefined ? undefined : dark() ? "true" : "false"}
      title={label()}
      onClick={toggle}
    >
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="currentColor"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path
          ref={(element) => {
            path = element;
          }}
          d={SUN_PATH}
        />
        <g
          ref={(element) => {
            rays = element;
          }}
          class={styles.rays}
        >
          <path d="M12 4h.01M20 12h.01M12 20h.01M4 12h.01M17.657 6.343h.01M17.657 17.657h.01M6.343 17.657h.01M6.343 6.343h.01" />
        </g>
      </svg>
    </button>
  );
}
