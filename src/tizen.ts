// The TV's standard directional, Enter and Return keys need no extra privileges.
export function tvKeys(
  view: () => string,
  leave: () => void,
  pause: () => void,
) {
  const tv = window as Window & {
    tizen?: { application: { getCurrentApplication(): { exit(): void } } };
  };
  document.addEventListener("keydown", (event) => {
    const active = document.activeElement;
    if (event.keyCode === 10009 || event.key === "Escape") {
      event.preventDefault();
      if (view() === "library")
        tv.tizen?.application.getCurrentApplication().exit();
      else leave();
      return;
    }
    if (view() === "workout") {
      if (event.key === "Enter") {
        event.preventDefault();
        if (!event.repeat) pause();
      }
      return;
    }
    if (active instanceof HTMLTextAreaElement) return;
    const items = Array.from(
      document.querySelectorAll<HTMLElement>(
        "#app button:enabled,#app input:enabled,#app select:enabled,#app textarea:enabled",
      ),
    ).filter((el) => el.offsetWidth > 0);
    const index = items.findIndex((el) => el === active);
    if (event.key === "Enter" && index < 0) {
      event.preventDefault();
      items[0]?.focus();
      return;
    }
    if (!event.key.startsWith("Arrow")) return;
    if (
      active instanceof HTMLSelectElement &&
      ["ArrowUp", "ArrowDown"].includes(event.key)
    )
      return;
    event.preventDefault();
    const delta = ["ArrowLeft", "ArrowUp"].includes(event.key) ? -1 : 1;
    items[Math.max(0, Math.min(items.length - 1, index + delta))]?.focus();
  });
}
