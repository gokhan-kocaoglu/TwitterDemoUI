import { useRef, useEffect } from "react";
import VanillaTilt from "vanilla-tilt";

export default function Tilt({
  options = { scale: 1.1 },
  className,
  children,
}) {
  const ref = useRef(null);

  useEffect(() => {
    if (!ref.current) return;
    VanillaTilt.init(ref.current, options);
    return () => {
      ref.current?.vanillaTilt?.destroy();
    };
  }, [options]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
