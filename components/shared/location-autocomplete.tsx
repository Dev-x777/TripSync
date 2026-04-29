"use client";

import { MapPinned, Navigation, Search, Sparkles } from "lucide-react";
import { useDeferredValue, useEffect, useRef, useState } from "react";

import type { LocationSuggestion, LocationSuggestionMode } from "@/lib/location-types";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";

type LocationAutocompleteProps = {
  className?: string;
  emptyLabel?: string;
  inputClassName?: string;
  mode?: LocationSuggestionMode;
  name?: string;
  onSuggestionSelect?: (suggestion: LocationSuggestion | null) => void;
  onValueChange: (value: string) => void;
  placeholder: string;
  required?: boolean;
  value: string;
};

function getSuggestionIcon(kind: LocationSuggestion["kind"]) {
  if (kind === "city") {
    return <MapPinned className="h-4 w-4 text-tripsync-forest" />;
  }

  if (kind === "neighborhood") {
    return <Navigation className="h-4 w-4 text-tripsync-amber" />;
  }

  return <Sparkles className="h-4 w-4 text-tripsync-amber" />;
}

export function LocationAutocomplete({
  className,
  emptyLabel = "No matching locations yet. Press Enter to use what you typed.",
  inputClassName,
  mode = "any",
  name,
  onSuggestionSelect,
  onValueChange,
  placeholder,
  required,
  value,
}: LocationAutocompleteProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<LocationSuggestion[]>([]);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const rootRef = useRef<HTMLDivElement>(null);
  const deferredValue = useDeferredValue(value.trim());
  const suggestionLimit = mode === "any" ? 12 : 8;

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      setIsLoading(true);

      try {
        const response = await fetch(
          `/api/location-suggestions?q=${encodeURIComponent(deferredValue)}&mode=${mode}&limit=${suggestionLimit}`,
          { signal: controller.signal },
        );

        const data = await response.json().catch(() => ({ suggestions: [] }));
        if (!response.ok) {
          throw new Error("Suggestion lookup failed.");
        }

        setSuggestions(Array.isArray(data.suggestions) ? data.suggestions : []);
        setHighlightedIndex(data.suggestions?.length ? 0 : -1);
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        console.error(error);
        setSuggestions([]);
        setHighlightedIndex(-1);
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }, 120);

    return () => {
      controller.abort();
      window.clearTimeout(timeout);
    };
  }, [deferredValue, isOpen, mode, suggestionLimit]);

  useEffect(() => {
    function handlePointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
        setHighlightedIndex(-1);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, []);

  function selectSuggestion(suggestion: LocationSuggestion | null) {
    if (suggestion) {
      onValueChange(suggestion.value);
    }

    onSuggestionSelect?.(suggestion);
    setIsOpen(false);
    setSuggestions([]);
    setHighlightedIndex(-1);
  }

  return (
    <div className={cn("relative", className)} ref={rootRef}>
      <Input
        autoComplete="off"
        className={cn("pr-11", inputClassName)}
        name={name}
        onChange={(event) => {
          onValueChange(event.target.value);
          onSuggestionSelect?.(null);
          setIsOpen(true);
        }}
        onFocus={() => setIsOpen(true)}
        onKeyDown={(event) => {
          if (!isOpen || !suggestions.length) {
            return;
          }

          if (event.key === "ArrowDown") {
            event.preventDefault();
            setHighlightedIndex((current) => (current + 1) % suggestions.length);
            return;
          }

          if (event.key === "ArrowUp") {
            event.preventDefault();
            setHighlightedIndex((current) => (current <= 0 ? suggestions.length - 1 : current - 1));
            return;
          }

          if (event.key === "Enter" && highlightedIndex >= 0) {
            event.preventDefault();
            selectSuggestion(suggestions[highlightedIndex] || null);
            return;
          }

          if (event.key === "Escape") {
            setIsOpen(false);
            setHighlightedIndex(-1);
          }
        }}
        placeholder={placeholder}
        required={required}
        value={value}
      />
      <Search className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

      {isOpen ? (
        <div className="absolute z-30 mt-2 w-full overflow-hidden rounded-[24px] border border-tripsync-forest/10 bg-white shadow-[0_20px_60px_rgba(27,67,50,0.18)]">
          <div className="border-b border-tripsync-forest/10 bg-tripsync-ivory/70 px-4 py-3 text-xs uppercase tracking-[0.18em] text-muted-foreground">
            {isLoading ? "Searching places..." : "Search results"}
          </div>

          <div className="max-h-72 overflow-y-auto py-2">
            {suggestions.map((suggestion, index) => (
              <button
                className={cn(
                  "flex w-full items-start gap-3 px-4 py-3 text-left transition-colors",
                  highlightedIndex === index ? "bg-tripsync-forest text-tripsync-ivory" : "bg-white text-tripsync-forest",
                )}
                key={suggestion.id}
                onClick={() => selectSuggestion(suggestion)}
                onMouseEnter={() => setHighlightedIndex(index)}
                type="button"
              >
                <span className={cn("mt-0.5", highlightedIndex === index ? "text-tripsync-ivory" : "")}>
                  {getSuggestionIcon(suggestion.kind)}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold">{suggestion.label}</span>
                  <span
                    className={cn(
                      "block truncate text-xs",
                      highlightedIndex === index ? "text-tripsync-ivory/80" : "text-muted-foreground",
                    )}
                  >
                    {suggestion.subtitle}
                  </span>
                </span>
              </button>
            ))}

            {!isLoading && !suggestions.length ? (
              <div className="px-4 py-4 text-sm text-muted-foreground">{emptyLabel}</div>
            ) : null}

            {value.trim().length >= 2 ? (
              <button
                className="flex w-full items-center gap-3 border-t border-tripsync-forest/10 px-4 py-3 text-left text-sm text-tripsync-forest transition-colors hover:bg-tripsync-forest/5"
                onClick={() => selectSuggestion(null)}
                type="button"
              >
                <Search className="h-4 w-4 text-tripsync-amber" />
                <span>Use “{value.trim()}” as typed</span>
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
