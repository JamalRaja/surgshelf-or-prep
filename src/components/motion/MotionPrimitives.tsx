import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { cn } from '../../lib/cn';

/**
 * Shared snappy clinical easing curves (150–400ms, GPU transform/opacity/filter only).
 */
export const CLINICAL_EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Detects fine-pointer (desktop mouse/trackpad) devices.
 * Blur transitions and magnetic cursor pulls are disabled on coarse-pointer (touch)
 * devices so the mobile PWA stays locked at 60fps.
 */
export function useFinePointer(): boolean {
  const [fine, setFine] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return true;
    return window.matchMedia('(pointer: fine)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(pointer: fine)');
    const onChange = (e: MediaQueryListEvent) => setFine(e.matches);
    setFine(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return fine;
}

/**
 * Subtle blur-fade-up page transition used inside <AnimatePresence mode="wait">.
 * Uses transform + opacity + blur(6px -> 0px) on fine-pointer desktop only.
 */
export function PageTransition({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const isFine = useFinePointer();

  return (
    <motion.div
      initial={
        isFine
          ? { opacity: 0, y: 12, filter: 'blur(6px)' }
          : { opacity: 0, y: 8 }
      }
      animate={
        isFine
          ? { opacity: 1, y: 0, filter: 'blur(0px)' }
          : { opacity: 1, y: 0 }
      }
      exit={
        isFine
          ? { opacity: 0, y: -8, filter: 'blur(4px)' }
          : { opacity: 0, y: -6 }
      }
      transition={{ duration: 0.24, ease: CLINICAL_EASE }}
      style={{ willChange: isFine ? 'transform, opacity, filter' : 'transform, opacity' }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Stagger container & item (40ms step) for bento cards and section reveals.
 */
export function StaggerGroup({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: 0.04,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const isFine = useFinePointer();

  return (
    <motion.div
      variants={{
        hidden: isFine
          ? { opacity: 0, y: 10, filter: 'blur(4px)' }
          : { opacity: 0, y: 8 },
        visible: isFine
          ? {
              opacity: 1,
              y: 0,
              filter: 'blur(0px)',
              transition: { duration: 0.26, ease: CLINICAL_EASE },
            }
          : {
              opacity: 1,
              y: 0,
              transition: { duration: 0.2, ease: CLINICAL_EASE },
            },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * One-time subtle diagonal light sheen sweep across an active hero card shortly after mount.
 * Strictly transform-based, pointer-events-none, and hidden in print.
 */
export function HeroSheen({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] print:hidden',
        className
      )}
    >
      <motion.div
        initial={{ x: '-120%', opacity: 0 }}
        animate={{ x: '220%', opacity: [0, 0.35, 0] }}
        transition={{ duration: 0.85, delay: 0.28, ease: CLINICAL_EASE }}
        style={{
          width: '45%',
          height: '200%',
          top: '-50%',
          background:
            'linear-gradient(105deg, transparent 0%, rgba(20,184,166,0.16) 50%, transparent 100%)',
        }}
        className="absolute left-0"
      />
    </div>
  );
}

/**
 * Razor-thin 2px teal scroll-linked progress rail at the very top edge.
 * Mount on long reference guides (OR Survival, SICU, Vascular, Periop Meds).
 */
export function ScrollProgressRail() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 34,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      data-testid="scroll-progress-rail"
      style={{ scaleX, transformOrigin: '0% 50%' }}
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] bg-[#0F766E] dark:bg-[#14B8A6] print:hidden"
    />
  );
}

/**
 * Lightweight MagneticButton wrapper (desktop fine-pointer only).
 * Subtly pulls primary CTAs a few pixels toward the cursor with spring return
 * and crisp whileTap={{ scale: 0.97 }} tactile press feedback.
 */
export function MagneticButton({
  children,
  strength = 4,
  className,
}: {
  children: ReactNode;
  strength?: number;
  className?: string;
}) {
  const isFine = useFinePointer();
  const ref = useRef<HTMLDivElement | null>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 320, damping: 24 });
  const y = useSpring(rawY, { stiffness: 320, damping: 24 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isFine || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const relX = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const relY = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    rawX.set(relX * strength);
    rawY.set(relY * strength);
  };

  const handleMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.div
      ref={ref}
      style={isFine ? { x, y } : undefined}
      onMouseMove={isFine ? handleMouseMove : undefined}
      onMouseLeave={isFine ? handleMouseLeave : undefined}
      whileTap={{ scale: 0.97 }}
      transition={{ duration: 0.14, ease: CLINICAL_EASE }}
      className={cn('inline-flex', className)}
    >
      {children}
    </motion.div>
  );
}

/**
 * Crisp self-drawing SVG checkmark (pathLength: 0 -> 1) for AnkiConnect exports
 * and completed checklist items.
 */
export function AnimatedCheckmark({
  className,
  strokeWidth = 2,
}: {
  className?: string;
  strokeWidth?: number;
}) {
  return (
    <motion.svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className={cn('h-3.5 w-3.5', className)}
    >
      <motion.path
        d="M3 8.5L6.5 12L13 4.5"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0, opacity: 0.6 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 0.24, ease: CLINICAL_EASE }}
      />
    </motion.svg>
  );
}

/**
 * Smooth rolling spring numeric counter in tabular-nums whenever values change.
 */
export function AnimatedNumber({
  value,
  decimals = 0,
  suffix = '',
  prefix = '',
  className,
}: {
  value: number;
  decimals?: number;
  suffix?: string;
  prefix?: string;
  className?: string;
}) {
  const spring = useSpring(value, { stiffness: 180, damping: 24, mass: 0.7 });
  const display = useTransform(spring, (v) => `${prefix}${v.toFixed(decimals)}${suffix}`);

  useEffect(() => {
    spring.set(value);
  }, [spring, value]);

  return (
    <motion.span className={cn('font-mono tabular-nums', className)}>
      {display}
    </motion.span>
  );
}

/**
 * Tactile 3D spring flip card (rotateY with backface-visibility: hidden).
 */
export function FlipCard3D({
  flipped,
  front,
  back,
  className,
  onClick,
}: {
  flipped: boolean;
  front: ReactNode;
  back: ReactNode;
  className?: string;
  onClick?: () => void;
}) {
  return (
    <div
      style={{ perspective: 1000 }}
      className={cn('relative', className)}
      onClick={onClick}
    >
      <motion.div
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 26 }}
        style={{ transformStyle: 'preserve-3d' }}
        className="relative h-full w-full"
      >
        <div
          style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
          className="h-full w-full"
        >
          {front}
        </div>
        <div
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
          }}
          className="absolute inset-0 h-full w-full"
        >
          {back}
        </div>
      </motion.div>
    </div>
  );
}
