"use client";

import { Check, ChevronDown } from "lucide-react";
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { cn } from "@/lib/utils/cn";
import { inputClassName } from "@/components/ui/field-styles";

function normalizeSearch(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase();
}

export type AutocompleteProps = {
  id: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly string[];
  placeholder?: string;
  disabled?: boolean;
  className?: string;
};

export function Autocomplete({
  id,
  value,
  onChange,
  options,
  placeholder = "Digite para buscar…",
  disabled = false,
  className,
}: AutocompleteProps) {
  const listboxId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlightIndex, setHighlightIndex] = useState(0);

  const hasSelection = value.length > 0 && options.includes(value);

  const filteredOptions = useMemo(() => {
    const term = normalizeSearch(query.trim());
    if (!term) return [...options];
    return options.filter((option) =>
      normalizeSearch(option).includes(term),
    );
  }, [options, query]);

  const commitInput = useCallback(() => {
    const trimmed = query.trim();
    const exactMatch = options.find((opt) => opt === trimmed);
    if (exactMatch) {
      onChange(exactMatch);
      setQuery(exactMatch);
      return;
    }
    if (hasSelection) {
      setQuery(value);
      return;
    }
    onChange("");
    setQuery("");
  }, [query, options, onChange, hasSelection, value]);

  useEffect(() => {
    if (hasSelection) {
      setQuery(value);
    } else if (!open) {
      setQuery("");
    }
  }, [value, hasSelection, open]);

  useEffect(() => {
    if (!open) return;
    const selectedIndex = filteredOptions.findIndex((opt) => opt === value);
    setHighlightIndex(selectedIndex >= 0 ? selectedIndex : 0);
  }, [open, filteredOptions, value]);

  useEffect(() => {
    if (!open || !listRef.current) return;
    const active = listRef.current.querySelector<HTMLElement>(
      `[data-index="${highlightIndex}"]`,
    );
    active?.scrollIntoView({ block: "nearest" });
  }, [highlightIndex, open]);

  useEffect(() => {
    function handlePointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
        commitInput();
      }
    }
    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, [commitInput]);

  const selectOption = useCallback(
    (option: string) => {
      onChange(option);
      setQuery(option);
      setOpen(false);
    },
    [onChange],
  );

  const openList = useCallback(() => {
    if (disabled) return;
    setOpen(true);
  }, [disabled]);

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (disabled) return;

    switch (event.key) {
      case "ArrowDown": {
        event.preventDefault();
        if (!open) {
          openList();
          return;
        }
        if (filteredOptions.length === 0) return;
        setHighlightIndex((prev) =>
          prev + 1 >= filteredOptions.length ? 0 : prev + 1,
        );
        break;
      }
      case "ArrowUp": {
        event.preventDefault();
        if (!open) {
          openList();
          return;
        }
        if (filteredOptions.length === 0) return;
        setHighlightIndex((prev) =>
          prev - 1 < 0 ? filteredOptions.length - 1 : prev - 1,
        );
        break;
      }
      case "Enter": {
        if (!open || filteredOptions.length === 0) return;
        event.preventDefault();
        const option = filteredOptions[highlightIndex];
        if (option) selectOption(option);
        break;
      }
      case "Escape": {
        event.preventDefault();
        setOpen(false);
        if (hasSelection) {
          setQuery(value);
        } else {
          onChange("");
          setQuery("");
        }
        inputRef.current?.blur();
        break;
      }
      case "Tab": {
        if (open && filteredOptions.length > 0) {
          const option = filteredOptions[highlightIndex];
          if (option) selectOption(option);
        } else {
          commitInput();
        }
        setOpen(false);
        break;
      }
      default:
        break;
    }
  }

  const activeOptionId =
    open && filteredOptions.length > 0
      ? `${listboxId}-option-${highlightIndex}`
      : undefined;

  return (
    <div ref={rootRef} className={cn("relative w-full", className)}>
      <div className="relative">
        <input
          ref={inputRef}
          id={id}
          type="text"
          role="combobox"
          autoComplete="off"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={listboxId}
          aria-activedescendant={activeOptionId}
          disabled={disabled}
          className={cn(inputClassName, "pr-10")}
          placeholder={placeholder}
          value={query}
          onChange={(event) => {
            const next = event.target.value;
            setQuery(next);
            if (!next.trim()) onChange("");
            if (!open) setOpen(true);
          }}
          onFocus={() => {
            openList();
            if (hasSelection) {
              requestAnimationFrame(() => inputRef.current?.select());
            }
          }}
          onBlur={() => {
            window.setTimeout(() => {
              if (!rootRef.current?.contains(document.activeElement)) {
                setOpen(false);
                commitInput();
              }
            }, 0);
          }}
          onKeyDown={handleKeyDown}
        />
        <button
          type="button"
          tabIndex={-1}
          disabled={disabled}
          className="absolute right-2 top-1/2 -translate-y-1/2 btn btn-ghost btn-xs btn-circle text-base-content/50"
          aria-label={open ? "Fechar lista" : "Abrir lista"}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => {
            if (open) {
              setOpen(false);
              commitInput();
              inputRef.current?.blur();
            } else {
              inputRef.current?.focus();
              openList();
            }
          }}
        >
          <ChevronDown
            className={cn(
              "size-4 transition-transform duration-200",
              open && "rotate-180",
            )}
          />
        </button>
      </div>

      {open ? (
        <ul
          ref={listRef}
          id={listboxId}
          role="listbox"
          className="absolute z-50 mt-1.5 max-h-60 w-full overflow-y-auto rounded-xl border border-base-300/90 bg-base-100 py-1 shadow-lg ring-1 ring-base-300/50"
        >
          {filteredOptions.length === 0 ? (
            <li
              role="presentation"
              className="px-3 py-2.5 text-sm text-base-content/50"
            >
              Nenhum resultado encontrado
            </li>
          ) : (
            filteredOptions.map((option, index) => {
              const isHighlighted = index === highlightIndex;
              const isSelected = hasSelection && option === value;
              return (
                <li
                  key={option}
                  id={`${listboxId}-option-${index}`}
                  data-index={index}
                  role="option"
                  aria-selected={isSelected}
                  className={cn(
                    "flex cursor-pointer items-center justify-between gap-2 px-3 py-2.5 text-sm transition-colors",
                    isHighlighted && "bg-primary/10 text-primary",
                    !isHighlighted && "text-base-content hover:bg-base-200",
                  )}
                  onMouseEnter={() => setHighlightIndex(index)}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => selectOption(option)}
                >
                  <span className="truncate">{option}</span>
                  {isSelected ? (
                    <Check className="size-4 shrink-0 text-primary" />
                  ) : null}
                </li>
              );
            })
          )}
        </ul>
      ) : null}
    </div>
  );
}
