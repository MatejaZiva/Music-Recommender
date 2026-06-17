import LiquidGlass from "liquid-glass-react";

export default function GlassButton({ children, ...props }) {
  return (
    <button {...props}>
      {children}
    </button>
  );
}