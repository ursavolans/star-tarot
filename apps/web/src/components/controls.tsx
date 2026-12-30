import { Switch } from "@base-ui/react/switch";
import { Search, X } from "lucide-react";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
  type Ref,
} from "react";

/* Every control keeps a 44 px target (Q-03). */

export function IconButton({
  label,
  className = "",
  ...props
}: ComponentProps<"button"> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      className={`flex size-11 shrink-0 items-center justify-center rounded-full ${className}`}
      {...props}
    />
  );
}

const BUTTON_TONES = {
  primary: "bg-accent text-on-accent",
  quiet: "border border-hairline bg-mat text-ink",
};

export function Button({
  tone = "primary",
  className = "",
  ...props
}: ComponentProps<"button"> & { tone?: keyof typeof BUTTON_TONES }) {
  return (
    <button
      type="button"
      className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-control px-4 text-[15px] max-[379px]:px-2 font-medium active:opacity-80 ${BUTTON_TONES[tone]} ${className}`}
      {...props}
    />
  );
}

/** One-of-many or on/off choice. The pill looks compact; its hit area is 44 px tall. */
export function Chip({
  pressed,
  className = "",
  children,
  ...props
}: ComponentProps<"button"> & { pressed: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      className="group flex h-11 min-w-11 shrink-0 items-center"
      {...props}
    >
      <span
        className={`inline-flex h-9 items-center gap-1.5 rounded-pill border px-3.5 text-[14px] whitespace-nowrap max-[379px]:px-2.5 transition-colors ${
          pressed
            ? "border-transparent bg-accent text-on-accent"
            : "border-hairline bg-mat text-ink-secondary"
        } ${className}`}
      >
        {children}
      </span>
    </button>
  );
}

export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: readonly (readonly [T, string])[];
  onChange: (value: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex rounded-control bg-segment-track p-1">
      {options.map(([key, text]) => (
        <button
          key={key}
          type="button"
          aria-pressed={value === key}
          onClick={() => onChange(key)}
          className={`min-h-11 flex-1 rounded-control-inner px-3 text-[14px] whitespace-nowrap max-[379px]:px-2.5 font-medium transition-colors ${
            value === key ? "bg-segment-thumb text-ink shadow-sm" : "text-ink-secondary"
          }`}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

/** An on/off setting. The whole row is the target. */
export function Toggle({
  title,
  detail,
  checked,
  onChange,
}: {
  title: string;
  detail: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex min-h-11 items-center justify-between gap-5">
      <span>
        <span className="block text-[16px]">{title}</span>
        <span className="mt-0.5 block text-[14px] leading-snug text-ink-secondary">{detail}</span>
      </span>
      <Switch.Root
        checked={checked}
        onCheckedChange={onChange}
        className="flex h-8 w-[52px] shrink-0 items-center rounded-full border border-hairline bg-subtle p-[3px] transition-colors data-checked:border-transparent data-checked:bg-accent"
      >
        <Switch.Thumb className="size-6 rounded-full bg-ink-muted transition-[translate,background-color] data-checked:translate-x-5 data-checked:bg-on-accent" />
      </Switch.Root>
    </label>
  );
}

export function SearchField({
  value,
  onChange,
  placeholder,
  clearLabel,
  inputRef,
  className = "bg-mat",
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  clearLabel: string;
  inputRef?: Ref<HTMLInputElement>;
  className?: string;
}) {
  return (
    <div
      className={`flex h-12 items-center gap-2.5 rounded-control border border-hairline pl-3.5 focus-within:border-ink-muted ${className}`}
    >
      <Search size={18} className="shrink-0 text-ink-muted" />
      <input
        ref={inputRef}
        type="text"
        enterKeyHint="search"
        autoComplete="off"
        autoCorrect="off"
        aria-label={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="h-full min-w-0 flex-1 bg-transparent text-ellipsis placeholder:text-ink-muted"
      />
      {value && (
        <IconButton label={clearLabel} className="text-ink-muted" onClick={() => onChange("")}>
          <X size={17} />
        </IconButton>
      )}
    </div>
  );
}

/**
 * Saves on every keystroke but owns its text locally. Feeding the field straight from an
 * asynchronous IndexedDB query resets the caret and scatters letters while editing mid-text.
 */
export function AutosaveTextarea({
  value,
  onSave,
  savedLabel,
  minRows = 1,
  hideSavedLabel = false,
  onSavedChange,
  className = "",
  ...props
}: Omit<ComponentProps<"textarea">, "value" | "onChange" | "rows"> & {
  value: string;
  onSave: (value: string) => Promise<unknown>;
  savedLabel: string;
  minRows?: number;
  hideSavedLabel?: boolean;
  onSavedChange?: (saved: boolean) => void;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [draft, setDraft] = useState(value);
  const [saved, setSaved] = useState(false);

  // Accept outside changes (such as a restored backup) only when nobody is typing.
  useEffect(() => {
    if (document.activeElement !== ref.current) setDraft(value);
  }, [value]);

  useLayoutEffect(() => {
    const field = ref.current;
    if (!field) return;
    field.style.height = "auto";
    field.style.height = `${field.scrollHeight}px`;
  }, [draft]);

  return (
    <div className="relative min-w-0 flex-1">
      <textarea
        ref={ref}
        rows={minRows}
        value={draft}
        onChange={(event) => {
          const next = event.target.value;
          setDraft(next);
          setSaved(false);
          onSavedChange?.(false);
          void onSave(next).then(() => {
            setSaved(true);
            onSavedChange?.(true);
          });
        }}
        className={`block w-full resize-none overflow-hidden bg-transparent leading-[1.45] ${className}`}
        {...props}
      />
      {!hideSavedLabel && saved && (
        <span className="mt-1 block text-right font-mono text-[12px] text-ink-muted">
          {savedLabel}
        </span>
      )}
    </div>
  );
}

export function EmptyNote({ children }: { children: ReactNode }) {
  return (
    <p className="mx-auto max-w-[290px] py-10 text-center text-[15px] leading-relaxed text-ink-secondary">
      {children}
    </p>
  );
}
