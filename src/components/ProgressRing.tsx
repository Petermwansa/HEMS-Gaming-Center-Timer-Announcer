import { useEffect, useId, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedProps, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';

import { colors as theme } from '@/lib/theme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

type Props = {
  size: number;
  strokeWidth: number;
  /** 1 = full ring, 0 = empty */
  progress: number;
  gradient: [string, string];
  trackColor?: string;
  glow?: boolean;
  children?: ReactNode;
};

/** Countdown ring that drains clockwise from 12 o'clock (like iOS). */
export function ProgressRing({
  size,
  strokeWidth,
  progress,
  gradient,
  trackColor = theme.surface2,
  glow,
  children,
}: Props) {
  const id = 'g' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const pad = glow ? strokeWidth * 1.2 : 0;
  const r = (size - strokeWidth) / 2 - pad;
  const c = 2 * Math.PI * r;
  const p = useSharedValue(progress);

  useEffect(() => {
    p.set(withTiming(Math.max(0, Math.min(1, progress)), { duration: 300, easing: Easing.linear }));
  }, [progress, p]);

  const arcProps = useAnimatedProps(() => ({
    strokeDashoffset: c * (1 - p.value),
    strokeOpacity: p.value <= 0.002 ? 0 : 1,
  }));
  const glowProps = useAnimatedProps(() => ({
    strokeDashoffset: c * (1 - p.value),
    strokeOpacity: p.value <= 0.002 ? 0 : 0.22,
  }));

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} style={{ transform: [{ rotate: '-90deg' }] }}>
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={gradient[0]} />
            <Stop offset="1" stopColor={gradient[1]} />
          </LinearGradient>
        </Defs>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={trackColor} strokeWidth={strokeWidth} fill="none" />
        {glow && (
          <AnimatedCircle
            cx={size / 2}
            cy={size / 2}
            r={r}
            stroke={`url(#${id})`}
            strokeWidth={strokeWidth * 2.4}
            strokeLinecap="round"
            strokeDasharray={`${c} ${c}`}
            fill="none"
            animatedProps={glowProps}
          />
        )}
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={`url(#${id})`}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={`${c} ${c}`}
          fill="none"
          animatedProps={arcProps}
        />
      </Svg>
      <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>{children}</View>
    </View>
  );
}

/** Ring colours: cool while plenty of time is left, hot when it's nearly over. */
export function ringGradient(remainingMs: number, durationMs: number): [string, string] {
  const ratio = durationMs ? remainingMs / durationMs : 0;
  if (remainingMs <= 60_000 || ratio <= 0.1) return [theme.pink, theme.red];
  if (ratio <= 0.25) return [theme.orange, theme.pink];
  return [theme.cyan, theme.green];
}