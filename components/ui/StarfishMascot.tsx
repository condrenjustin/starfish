'use client';

import { motion } from 'framer-motion';

interface StarfishMascotProps {
  size?: number;
  expression?: 'happy' | 'excited' | 'encouraging' | 'sleeping';
  animate?: boolean;
  className?: string;
}

export default function StarfishMascot({
  size = 120,
  expression = 'happy',
  animate = true,
  className = '',
}: StarfishMascotProps) {
  const eyeVariants = {
    happy: { scaleY: 1 },
    excited: { scaleY: 1.2 },
    encouraging: { scaleY: 0.8 },
    sleeping: { scaleY: 0.1 },
  };

  const mouthPaths = {
    happy: 'M 45 68 Q 50 75 55 68',
    excited: 'M 42 65 Q 50 78 58 65',
    encouraging: 'M 44 66 Q 50 73 56 66',
    sleeping: 'M 46 68 Q 50 70 54 68',
  };

  return (
    <motion.svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={className}
      aria-label="Starfish mascot character"
      role="img"
      initial={false}
      animate={animate ? { rotate: [0, -3, 3, -2, 0] } : undefined}
      transition={animate ? { duration: 4, repeat: Infinity, ease: 'easeInOut' } : undefined}
    >
      {/* Main body — center circle */}
      <circle cx="50" cy="50" r="18" fill="#F97316" />
      <circle cx="50" cy="50" r="15" fill="#FB923C" />

      {/* Arms/Rays — 5 pointed starfish arms */}
      {[0, 72, 144, 216, 288].map((angle, i) => {
        const rad = (angle - 90) * (Math.PI / 180);
        const tipX = 50 + Math.cos(rad) * 42;
        const tipY = 50 + Math.sin(rad) * 42;
        const baseLeftRad = (angle - 90 - 20) * (Math.PI / 180);
        const baseRightRad = (angle - 90 + 20) * (Math.PI / 180);
        const baseLeftX = 50 + Math.cos(baseLeftRad) * 16;
        const baseLeftY = 50 + Math.sin(baseLeftRad) * 16;
        const baseRightX = 50 + Math.cos(baseRightRad) * 16;
        const baseRightY = 50 + Math.sin(baseRightRad) * 16;
        const ctrlLeftRad = (angle - 90 - 8) * (Math.PI / 180);
        const ctrlRightRad = (angle - 90 + 8) * (Math.PI / 180);
        const ctrlLeftX = 50 + Math.cos(ctrlLeftRad) * 32;
        const ctrlLeftY = 50 + Math.sin(ctrlLeftRad) * 32;
        const ctrlRightX = 50 + Math.cos(ctrlRightRad) * 32;
        const ctrlRightY = 50 + Math.sin(ctrlRightRad) * 32;

        return (
          <motion.path
            key={i}
            d={`M ${baseLeftX} ${baseLeftY} Q ${ctrlLeftX} ${ctrlLeftY} ${tipX} ${tipY} Q ${ctrlRightX} ${ctrlRightY} ${baseRightX} ${baseRightY}`}
            fill="#F97316"
            stroke="#EA580C"
            strokeWidth="0.5"
            animate={animate ? {
              d: [
                `M ${baseLeftX} ${baseLeftY} Q ${ctrlLeftX} ${ctrlLeftY} ${tipX} ${tipY} Q ${ctrlRightX} ${ctrlRightY} ${baseRightX} ${baseRightY}`,
                `M ${baseLeftX} ${baseLeftY} Q ${ctrlLeftX + Math.cos(rad) * 2} ${ctrlLeftY + Math.sin(rad) * 2} ${tipX + Math.cos(rad) * 3} ${tipY + Math.sin(rad) * 3} Q ${ctrlRightX + Math.cos(rad) * 2} ${ctrlRightY + Math.sin(rad) * 2} ${baseRightX} ${baseRightY}`,
                `M ${baseLeftX} ${baseLeftY} Q ${ctrlLeftX} ${ctrlLeftY} ${tipX} ${tipY} Q ${ctrlRightX} ${ctrlRightY} ${baseRightX} ${baseRightY}`,
              ],
            } : undefined}
            transition={animate ? {
              duration: 2 + i * 0.3,
              repeat: Infinity,
              ease: 'easeInOut',
            } : undefined}
          />
        );
      })}

      {/* Spots/texture on arms */}
      {[0, 72, 144, 216, 288].map((angle, i) => {
        const rad = (angle - 90) * (Math.PI / 180);
        const spotX = 50 + Math.cos(rad) * 28;
        const spotY = 50 + Math.sin(rad) * 28;
        return (
          <circle
            key={`spot-${i}`}
            cx={spotX}
            cy={spotY}
            r="2"
            fill="#FDBA74"
            opacity="0.7"
          />
        );
      })}

      {/* Face — inner circle highlight */}
      <circle cx="50" cy="48" r="10" fill="#FDBA74" opacity="0.3" />

      {/* Eyes */}
      <motion.ellipse
        cx="44"
        cy="46"
        rx="3"
        ry="3.5"
        fill="#1C1917"
        animate={eyeVariants[expression]}
        transition={{ duration: 0.3 }}
      />
      <motion.ellipse
        cx="56"
        cy="46"
        rx="3"
        ry="3.5"
        fill="#1C1917"
        animate={eyeVariants[expression]}
        transition={{ duration: 0.3 }}
      />

      {/* Eye highlights */}
      <circle cx="45.5" cy="44.5" r="1.2" fill="white" />
      <circle cx="57.5" cy="44.5" r="1.2" fill="white" />

      {/* Cheek blush */}
      <ellipse cx="38" cy="52" rx="4" ry="2.5" fill="#FCA5A5" opacity="0.4" />
      <ellipse cx="62" cy="52" rx="4" ry="2.5" fill="#FCA5A5" opacity="0.4" />

      {/* Mouth */}
      <motion.path
        d={mouthPaths[expression]}
        stroke="#1C1917"
        strokeWidth="1.5"
        strokeLinecap="round"
        fill="none"
        animate={{ d: mouthPaths[expression] }}
        transition={{ duration: 0.3 }}
      />
    </motion.svg>
  );
}
