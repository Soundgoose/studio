"use client";

import { useActionState, useEffect, useState } from "react";
import { unlockGateway, type UnlockState } from "./actions";
import styles from "./access.module.css";

interface AccessClientProps {
  title: string;
  nextPath: string;
}

const initialState: UnlockState = {};

export function AccessClient({ title, nextPath }: AccessClientProps) {
  const [state, formAction, isPending] = useActionState(
    unlockGateway,
    initialState,
  );
  const [showPasscode, setShowPasscode] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("sg-theme");
      if (stored === "dark" || stored === "light") {
        setTheme(stored);
      } else if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
        setTheme("dark");
      }
    } catch {
      // Ignore storage errors
    }
    setMounted(true);
  }, []);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    try {
      localStorage.setItem("sg-theme", next);
    } catch {
      // Ignore storage errors
    }
  };

  const markSrc =
    theme === "dark"
      ? "/brand/soundgoose-animated-light.svg"
      : "/brand/soundgoose-animated-dark.svg";

  return (
    <main className={styles.page} data-theme={theme}>
      <div className={styles.glow} aria-hidden="true" />

      <button
        type="button"
        onClick={toggleTheme}
        aria-label={
          mounted
            ? theme === "dark"
              ? "Switch to light mode"
              : "Switch to dark mode"
            : "Toggle color theme"
        }
        className={styles.themeBtn}
      >
        {mounted && theme === "dark" ? (
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2" />
            <path d="M12 20v2" />
            <path d="m4.93 4.93 1.41 1.41" />
            <path d="m17.66 17.66 1.41 1.41" />
            <path d="M2 12h2" />
            <path d="M20 12h2" />
            <path d="m6.34 17.66-1.41 1.41" />
            <path d="m19.07 4.93-1.41 1.41" />
          </svg>
        ) : (
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
          </svg>
        )}
      </button>

      <div className={styles.container}>
        <div className={styles.header}>
          <div className={styles.markBox}>
            <img
              src={markSrc}
              alt="Soundgoose animated waveform mark"
              width={68}
              height={68}
              className={styles.markImg}
            />
          </div>
          <div className={styles.titleGroup}>
            <h1 className={styles.title}>{title}</h1>
            <p className={styles.subtitle}>
              Enter the passcode to continue.
            </p>
          </div>
        </div>

        <div className={styles.card}>
          <form
            action={formAction}
            noValidate
            key={state.error ? `err-${state.error}` : "ok"}
            className={`${styles.form} ${state.error ? styles.formShake : ""}`}
          >
            <input type="hidden" name="next" value={nextPath} />

            <div className={styles.field}>
              <label htmlFor="gateway-passcode" className={styles.label}>
                Team passcode
              </label>
              <div className={styles.inputWrap}>
                <input
                  id="gateway-passcode"
                  name="passcode"
                  type={showPasscode ? "text" : "password"}
                  autoComplete="current-password"
                  autoFocus
                  required
                  disabled={isPending}
                  placeholder="Enter passcode"
                  className={styles.input}
                />
                <button
                  type="button"
                  onClick={() => setShowPasscode((prev) => !prev)}
                  aria-label={showPasscode ? "Hide passcode" : "Show passcode"}
                  className={styles.toggleBtn}
                >
                  {showPasscode ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {state.error && (
              <p role="alert" className={styles.error}>
                {state.error}
              </p>
            )}

            <button
              type="submit"
              disabled={isPending}
              className={styles.submitBtn}
            >
              {isPending ? "Verifying..." : "Continue"}
            </button>
          </form>
        </div>

        <p className={styles.note}>
          Session stays unlocked for 7 days on this device.
        </p>
      </div>
    </main>
  );
}
