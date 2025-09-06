import { useEffect, useLayoutEffect, useRef, useState } from "react";
import styled from "styled-components";
import { createPortal } from "react-dom";
import Picker from "emoji-picker-react";

type EmojiPickerProps = {
  onSelect: (emoji: string) => void;
  disabled?: boolean;
  triggerContent?: React.ReactNode;
};

export default function EmojiPicker({
  onSelect,
  disabled,
  triggerContent,
}: EmojiPickerProps) {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number } | null>(
    null
  );
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const popRef = useRef<HTMLDivElement | null>(null);

  const edge = 8;

  const place = () => {
    if (!open || !triggerRef.current) return;
    const r = triggerRef.current.getBoundingClientRect();
    const scrollX = window.scrollX || window.pageXOffset;
    const scrollY = window.scrollY || window.pageYOffset;

    const estW = Math.min(360, window.innerWidth - edge * 2);
    const estH = Math.min(420, Math.floor(window.innerHeight * 0.8));

    let left = r.right + scrollX - estW;
    left = Math.min(
      Math.max(edge + scrollX, left),
      window.innerWidth + scrollX - estW - edge
    );

    let top = r.bottom + scrollY + 6;
    if (top + estH + edge > window.innerHeight + scrollY) {
      top = r.top + scrollY - estH - 6;
    }
    if (top < edge + scrollY) top = edge + scrollY;

    setCoords({ top, left });
  };

  useLayoutEffect(() => {
    if (open) place();
  }, [open]);

  useLayoutEffect(() => {
    if (!open || !popRef.current || !triggerRef.current) return;
    const r = triggerRef.current.getBoundingClientRect();
    const pr = popRef.current.getBoundingClientRect();
    const scrollX = window.scrollX || window.pageXOffset;
    const scrollY = window.scrollY || window.pageYOffset;

    let left = r.right + scrollX - pr.width;
    left = Math.min(
      Math.max(edge + scrollX, left),
      window.innerWidth + scrollX - pr.width - edge
    );

    let top = r.bottom + scrollY + 6;
    if (top + pr.height + edge > window.innerHeight + scrollY) {
      top = r.top + scrollY - pr.height - 6;
    }
    if (top < edge + scrollY) top = edge + scrollY;

    setCoords({ top, left });
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onChange = () => place();
    window.addEventListener("resize", onChange);
    window.addEventListener("scroll", onChange, true);
    return () => {
      window.removeEventListener("resize", onChange);
      window.removeEventListener("scroll", onChange, true);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      const t = e.target as Node;
      if (popRef.current?.contains(t)) return;
      if (triggerRef.current?.contains(t)) return;
      setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <Trigger
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label="Add reaction"
      >
        {triggerContent ?? (
          <>
            <span role="img" aria-hidden>
              😊
            </span>
            <span style={{ marginLeft: 6 }}>React</span>
          </>
        )}
      </Trigger>

      {open &&
        createPortal(
          <PopoverFixed
            ref={popRef}
            style={{
              top: coords?.top ?? 0,
              left: coords?.left ?? 0,
              // Ensure it fits on small screens
              maxWidth: "min(360px, calc(100vw - 16px))",
              width: "min(360px, calc(100vw - 16px))",
              maxHeight: "min(420px, 80vh)",
            }}
            role="dialog"
            aria-label="Emoji picker"
          >
            <Picker
              width="100%"
              height={360}
              onEmojiClick={(e) => {
                onSelect(e.emoji);
                setOpen(false);
              }}
              autoFocusSearch
            />
          </PopoverFixed>,
          document.body
        )}
    </>
  );
}

const Trigger = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: 1px solid var(--border, #e5e7eb);
  background: #fff;
  color: #111827;
  padding: 6px 10px;
  border-radius: 999px;
  cursor: pointer;
  font-size: 13px;
  &:hover {
    background: var(--hover, #f3f4f6);
  }
`;

const PopoverFixed = styled.div`
  position: fixed;
  z-index: 1000;
  box-shadow: 0 8px 28px rgba(0, 0, 0, 0.16);
  border: 1px solid var(--border, #e5e7eb);
  border-radius: 12px;
  overflow: hidden;
  background: #fff;
`;
