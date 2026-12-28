"use client";

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
} from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

export interface GooeyInputClassNames {
  root?: string;
  filterWrap?: string;
  buttonRow?: string;
  trigger?: string;
  input?: string;
  bubble?: string;
  bubbleSurface?: string;
}

export interface GooeyInputProps {
  placeholder?: string;
  className?: string;
  classNames?: GooeyInputClassNames;
  collapsedWidth?: number;
  expandedWidth?: number | string;
  expandedOffset?: number;
  gooeyBlur?: number;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  ariaLabel?: string;
}

const transition = {
  duration: 0.4,
  type: "spring" as const,
  bounce: 0.25,
};

export function GooeyInput({
  placeholder = "Type to search...",
  className,
  classNames,
  collapsedWidth = 48,
  expandedWidth = 340,
  expandedOffset = 0,
  gooeyBlur = 5,
  value: valueProp,
  defaultValue = "",
  onValueChange,
  onOpenChange,
  disabled = false,
  ariaLabel = "Search",
}: GooeyInputProps) {
  const id = useId().replace(/:/g, "");
  const inputRef = useRef<HTMLInputElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const [availableWidth, setAvailableWidth] = useState(collapsedWidth);
  const wasExpanded = useRef(false);
  const [expanded, setExpanded] = useState(false);
  const [internalValue, setInternalValue] = useState(defaultValue);
  const controlled = valueProp !== undefined;
  const value = controlled ? valueProp : internalValue;

  const setText = useCallback((next: string) => {
    if (!controlled) setInternalValue(next);
    onValueChange?.(next);
  }, [controlled, onValueChange]);

  const setOpen = useCallback((next: boolean) => {
    setExpanded(next);
    onOpenChange?.(next);
  }, [onOpenChange]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const measure = () => {
      const width = root.getBoundingClientRect().width;
      if (Number.isFinite(width) && width > 0) setAvailableWidth(width);
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (expanded) {
      inputRef.current?.focus();
    } else if (wasExpanded.current) {
      setText("");
    }
    wasExpanded.current = expanded;
  }, [expanded, setText]);

  const resolvedExpandedWidth = expandedWidth === "100%" ? availableWidth : expandedWidth;
  const dimensions = useMemo(() => ({
    collapsed: { width: collapsedWidth, marginLeft: 0 },
    expanded: { width: resolvedExpandedWidth, marginLeft: expandedOffset },
  }), [collapsedWidth, resolvedExpandedWidth, expandedOffset]);

  const handleChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setText(event.target.value);
  }, [setText]);

  const handleBlur = useCallback(() => {
    if (!value.trim()) setOpen(false);
  }, [value, setOpen]);

  const surface = "gooey-input-surface";

  return (
    <div ref={rootRef} className={cn("gooey-input-root", className, classNames?.root)}>
      <svg className="gooey-input-defs" aria-hidden="true" focusable="false">
        <defs>
          <filter id={`gooey-filter-${id}`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur in="SourceGraphic" stdDeviation={gooeyBlur} result="blur" />
            <feColorMatrix
              in="blur"
              type="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -10"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
      </svg>

      <div
        className={cn("gooey-input-filter", classNames?.filterWrap)}
        style={{ filter: `url(#gooey-filter-${id})` }}
      >
        <motion.div
          className={cn("gooey-input-row", classNames?.buttonRow)}
          variants={dimensions}
          initial="collapsed"
          animate={expanded ? "expanded" : "collapsed"}
          transition={transition}
        >
          {!expanded ? (
            <button
              type="button"
              disabled={disabled}
              aria-label={ariaLabel}
              aria-expanded="false"
              onClick={() => setOpen(true)}
              className={cn(surface, "gooey-input-trigger", classNames?.trigger)}
            >
              <SearchIcon />
            </button>
          ) : (
            <div className={cn(surface, "gooey-input-expanded", classNames?.trigger)}>
              <motion.input
                ref={inputRef}
                layoutId={`gooey-input-field-${id}`}
                id={`gooey-input-${id}`}
                type="search"
                enterKeyHint="search"
                autoComplete="off"
                value={value}
                onChange={handleChange}
                onBlur={handleBlur}
                disabled={disabled}
                placeholder={placeholder}
                aria-label={ariaLabel}
                className={cn("gooey-input-field", classNames?.input)}
              />
            </div>
          )}
        </motion.div>
        <motion.div
          className={cn("gooey-input-bubble", classNames?.bubble)}
          initial={{ scale: 0, opacity: 0 }}
          animate={expanded ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }}
          transition={transition}
          aria-hidden="true"
        >
          <div className={cn(surface, "gooey-input-bubble-surface", classNames?.bubbleSurface)}>
            <SearchIcon />
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function SearchIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      className="gooey-search-icon"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
}
