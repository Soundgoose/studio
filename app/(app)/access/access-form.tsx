"use client";

import { useActionState, useState } from "react";
import { ThemeToggle } from "../../components/theme-toggle";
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

  return (
    <main className={styles.page}>
      <ThemeToggle className={styles.themeBtn} />

      <div className={styles.container}>
        <header className={styles.header}>
          <img
            src="/brand/soundgoose-animated-dark.svg"
            alt="Soundgoose"
            width={56}
            height={56}
            className={`${styles.markImg} sg-logo--light`}
          />
          <img
            src="/brand/soundgoose-animated-light.svg"
            alt="Soundgoose"
            width={56}
            height={56}
            className={`${styles.markImg} sg-logo--dark`}
          />
          <h1 className={styles.title}>{title}</h1>
        </header>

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
          Stays unlocked for 7 days on this device.
        </p>
      </div>
    </main>
  );
}
