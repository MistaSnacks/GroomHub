import type { CSSProperties, ReactNode } from "react";

type AnimationVariant = "fadeUp" | "fadeIn" | "stagger" | "slideLeft" | "slideRight";

interface AnimatedSectionProps {
  variant?: AnimationVariant;
  delay?: number;
  className?: string;
  children: ReactNode;
  as?: "div" | "section" | "ul";
}

export function AnimatedSection({
  variant = "fadeUp",
  delay = 0,
  className = "",
  children,
  as: Component = "div",
}: AnimatedSectionProps) {
  const style: CSSProperties | undefined = delay ? { animationDelay: `${delay}s` } : undefined;
  return (
    <Component data-section-animation={variant} className={className} style={style}>
      {children}
    </Component>
  );
}

export function AnimatedItem({ className = "", children }: { className?: string; children: ReactNode }) {
  return <div className={className} data-section-item>{children}</div>;
}
