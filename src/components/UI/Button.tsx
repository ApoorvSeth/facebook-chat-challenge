import styled from "styled-components";

type BtnVariant = "primary" | "ghost";

const Btn = styled.button<{ $variant?: BtnVariant; $active?: boolean }>`
  --accent-fallback: #2563eb; /* tailwind blue-600-ish */
  --hover-fallback: #f3f4f6; /* slate-100-ish */
  --border-fallback: #e5e7eb; /* gray-200-ish */

  appearance: none;
  border: 1px solid var(--border, var(--border-fallback));
  background: ${({ $variant, $active }) =>
    $variant === "primary"
      ? $active
        ? "#1e54c6"
        : "var(--accent, var(--accent-fallback))"
      : $active
      ? "var(--hover, var(--hover-fallback))"
      : "#fff"};
  color: ${({ $variant }) => ($variant === "primary" ? "#fff" : "#111827")};
  padding: 8px 12px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  line-height: 1;
  transition: transform 120ms ease, background 120ms ease,
    border-color 120ms ease;

  &:hover {
    transform: translateY(-1px);
    background: ${({ $variant }) =>
      $variant === "primary"
        ? "#1e54c6"
        : "var(--hover, var(--hover-fallback))"};
  }

  &:active {
    transform: translateY(0);
    filter: brightness(0.98);
  }

  &[aria-pressed="true"] {
    background: ${({ $variant }) =>
      $variant === "primary"
        ? "#1e54c6"
        : "var(--hover, var(--hover-fallback))"};
    border-color: ${({ $variant }) =>
      $variant === "primary"
        ? "#1e54c6"
        : "var(--border, var(--border-fallback))"};
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
  }
`;

export default Btn;
