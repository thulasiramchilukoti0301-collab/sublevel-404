import { useId, useState } from "react";
import styles from "./SceneHints.module.css";

// One caption per scene keeps guidance in view without covering other controls.
export function useSceneHints(hints: Record<string, string>, touchHint: string) {
  const id = useId();
  const [hover, setHover] = useState("");
  const [focus, setFocus] = useState("");
  const active = hints[hover] ? hover : focus;

  function bind(key: string, highlight = true) {
    return {
      "aria-describedby": id + key,
      "data-hotspot": highlight || undefined,
      onMouseEnter: () => setHover(key),
      onMouseLeave: () => setHover(""),
      onFocus: () => setFocus(key),
      onBlur: () => setFocus(""),
      onKeyDown: (event: React.KeyboardEvent) => {
        if (event.key === "Escape") {
          setFocus("");
          setHover("");
        }
      },
    };
  }

  const caption = (
    <div className={styles.hints}>
      {Object.entries(hints).map(([key, hint]) => (
        <span key={key} id={id + key} role="tooltip" hidden={key !== active}>{hint}</span>
      ))}
      {!hints[active] && <span className={styles.touch}>{touchHint}</span>}
    </div>
  );
  return { bind, caption };
}
