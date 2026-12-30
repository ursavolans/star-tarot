import {
  hashAccessPasscode,
  normalizeAccessHash,
  verifyAccessPasscode,
  type Locale,
  type Theme,
} from "@tarot-learn/domain";
import { Eye, EyeOff, Lock } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { getDictionary } from "../i18n/index.ts";
import { Button, IconButton } from "./controls.tsx";
import { Glint, Sky } from "./Sky.tsx";

const TOKEN_STORAGE_KEY = "star-tarot-access-token";
const EXPECTED_STORAGE_KEY = "star-tarot-access-expected";
const LOCK_EVENT = "star-tarot-lock";

interface RuntimeAccessConfig {
  hash?: string | null;
}

declare global {
  interface Window {
    STAR_TAROT_ACCESS?: RuntimeAccessConfig | null;
  }
}

function readExpectedHash(): string | null {
  if (typeof window !== "undefined") {
    const runtime = window.STAR_TAROT_ACCESS;
    if (runtime === null) {
      try {
        localStorage.removeItem(EXPECTED_STORAGE_KEY);
      } catch {
        // Storage may be unavailable in strict private contexts.
      }
      return null;
    }
    const runtimeHash = normalizeAccessHash(runtime?.hash);
    if (runtimeHash) {
      try {
        localStorage.setItem(EXPECTED_STORAGE_KEY, runtimeHash);
      } catch {
        // Ignore storage write errors.
      }
      return runtimeHash;
    }
  }

  const devPasscode = import.meta.env.VITE_ACCESS_PASSCODE;
  if (typeof devPasscode === "string" && devPasscode.length > 0) {
    return hashAccessPasscode(devPasscode);
  }

  // Offline fallback when /access-config.js did not execute before mount.
  if (typeof window !== "undefined" && window.STAR_TAROT_ACCESS === undefined) {
    try {
      return normalizeAccessHash(localStorage.getItem(EXPECTED_STORAGE_KEY));
    } catch {
      return null;
    }
  }

  return null;
}

function readStoredToken(): string | null {
  try {
    return normalizeAccessHash(localStorage.getItem(TOKEN_STORAGE_KEY));
  } catch {
    return null;
  }
}

function readThemeHint(): Theme {
  try {
    const saved = localStorage.getItem("theme-hint");
    if (saved === "cosmos" || saved === "paper") return saved;
  } catch {
    // Ignore storage read errors.
  }
  return document.documentElement.dataset.theme === "cosmos" ? "cosmos" : "paper";
}

function readLocaleHint(): Locale {
  try {
    const saved = localStorage.getItem("locale-hint");
    if (saved === "ru" || saved === "en") return saved;
  } catch {
    // Ignore storage read errors.
  }
  return typeof navigator !== "undefined" && navigator.language.toLowerCase().startsWith("en")
    ? "en"
    : "ru";
}

export function isAccessLockConfigured(): boolean {
  return readExpectedHash() !== null;
}

export function lockAppAccess(): void {
  try {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // Ignore storage removal errors.
  }
  window.dispatchEvent(new Event(LOCK_EVENT));
}

export function AccessGate({ children }: { children: ReactNode }) {
  const expectedHash = readExpectedHash();
  const [unlocked, setUnlocked] = useState(
    () => !expectedHash || readStoredToken() === expectedHash,
  );
  const [passcode, setPasscode] = useState("");
  const [showPasscode, setShowPasscode] = useState(false);
  const [wrong, setWrong] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!expectedHash) return;
    function onLock() {
      setUnlocked(false);
      setPasscode("");
      setWrong(false);
    }
    window.addEventListener(LOCK_EVENT, onLock);
    return () => window.removeEventListener(LOCK_EVENT, onLock);
  }, [expectedHash]);

  if (!expectedHash || unlocked) {
    return <>{children}</>;
  }

  const theme = readThemeHint();
  const locale = readLocaleHint();
  const dict = getDictionary(locale);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!expectedHash) return;
    if (verifyAccessPasscode(passcode, expectedHash)) {
      try {
        localStorage.setItem(TOKEN_STORAGE_KEY, expectedHash);
      } catch {
        // Still unlock the current session if storage is blocked.
      }
      setPasscode("");
      setWrong(false);
      setUnlocked(true);
      return;
    }
    setWrong(true);
    inputRef.current?.focus();
    inputRef.current?.select();
  }

  return (
    <div className="app-shell" data-page="desk" data-state="rest">
      <Sky page="desk" theme={theme} backgroundDepth={false} shimmerMode="off" />

      <div className="relative z-10 flex h-full overflow-y-auto px-6 py-10">
        <div className="m-auto w-full max-w-[340px] rounded-capsule border border-hairline bg-mat/92 p-6 shadow-[var(--shadow-mount)] backdrop-blur-md">
          <div className="flex flex-col items-center text-center">
            <span className="mb-3 flex size-11 items-center justify-center rounded-full border border-hairline bg-subtle/80 text-gold">
              <Glint size={20} />
            </span>
            <h1 className="font-display text-[28px] leading-tight text-ink">{dict.appName}</h1>
            <p className="mt-1.5 text-[15px] leading-snug text-ink-secondary">
              {dict.access.subtitle}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-3.5">
            <label className="block">
              <span className="mb-1.5 block text-[13px] font-medium text-ink-secondary">
                {dict.access.label}
              </span>
              <div
                className={`flex h-12 items-center gap-1 rounded-control border bg-canvas pl-3.5 pr-1 transition-colors focus-within:border-ink-muted ${
                  wrong ? "border-gold" : "border-hairline"
                }`}
              >
                <Lock size={16} className="shrink-0 text-ink-muted" aria-hidden="true" />
                <input
                  ref={inputRef}
                  type={showPasscode ? "text" : "password"}
                  name="password"
                  autoComplete="current-password"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  enterKeyHint="go"
                  value={passcode}
                  onChange={(event) => {
                    setPasscode(event.target.value);
                    if (wrong) setWrong(false);
                  }}
                  placeholder={dict.access.placeholder}
                  aria-invalid={wrong || undefined}
                  className="h-full min-w-0 flex-1 bg-transparent pl-1.5 text-ink placeholder:text-ink-muted"
                />
                <IconButton
                  label={showPasscode ? dict.access.hide : dict.access.show}
                  className="text-ink-muted"
                  onClick={() => setShowPasscode((prev) => !prev)}
                >
                  {showPasscode ? <EyeOff size={18} /> : <Eye size={18} />}
                </IconButton>
              </div>
            </label>

            {wrong && (
              <p role="alert" className="text-[14px] leading-snug text-gold-ink">
                {dict.access.wrong}
              </p>
            )}

            <Button type="submit" disabled={passcode.length === 0} className="mt-1 w-full">
              {dict.access.submit}
            </Button>
          </form>

          <p className="mt-4 text-center text-[13px] leading-snug text-ink-muted">
            {dict.access.rememberNote}
          </p>
        </div>
      </div>
    </div>
  );
}
