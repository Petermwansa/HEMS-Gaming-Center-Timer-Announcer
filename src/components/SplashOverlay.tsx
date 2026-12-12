import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';

import { PlainAnimatedText, PlainAnimatedView } from '@/lib/interop';
import { colors, fonts } from '@/lib/theme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const BRAND = 'HEMS';
const RING = 150;
const R = 64;
const C = 2 * Math.PI * R;

/** Animated brand intro shown on top of the app at launch. */
export function SplashOverlay({ onDone }: { onDone: () => void }) {
  const { height } = useWindowDimensions();
  const ring = useSharedValue(0);
  const sub = useSharedValue(0);
  const bar = useSharedValue(0);
  const scan = useSharedValue(0);
  const flicker = useSharedValue(1);
  const exit = useSharedValue(0);

  useEffect(() => {
    SplashScreen.hideAsync().catch(() => {});
    ring.set(withTiming(1, { duration: 1100, easing: Easing.out(Easing.cubic) }));
    sub.set(withDelay(900, withTiming(1, { duration: 700, easing: Easing.out(Easing.quad) })));
    bar.set(withDelay(500, withTiming(1, { duration: 1600, easing: Easing.inOut(Easing.quad) })));
    scan.set(withRepeat(withTiming(1, { duration: 1400, easing: Easing.linear }), -1));
    // neon sign "flicker" like it's powering on
    flicker.set(
      withDelay(
        700,
        withSequence(
          withTiming(0.3, { duration: 60 }),
          withTiming(1, { duration: 60 }),
          withTiming(0.5, { duration: 50 }),
          withTiming(1, { duration: 120 }),
        ),
      ),
    );
    exit.set(
      withDelay(
        2500,
        withTiming(1, { duration: 450, easing: Easing.in(Easing.quad) }, (finished) => {
          if (finished) scheduleOnRN(onDone);
        }),
      ),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const container = useAnimatedStyle(() => ({
    opacity: 1 - exit.value,
    transform: [{ scale: 1 + exit.value * 0.15 }],
  }));
  const ringProps = useAnimatedProps(() => ({ strokeDashoffset: C * (1 - ring.value) }));
  const ringSpin = useAnimatedStyle(() => ({ transform: [{ rotate: `${-90 + ring.value * 360}deg` }] }));
  const subStyle = useAnimatedStyle(() => ({
    opacity: sub.value,
    letterSpacing: interpolate(sub.value, [0, 1], [2, 7]),
    transform: [{ translateY: interpolate(sub.value, [0, 1], [10, 0]) }],
  }));
  const barStyle = useAnimatedStyle(() => ({ width: `${bar.value * 100}%` }));
  const scanStyle = useAnimatedStyle(() => ({ transform: [{ translateY: scan.value * height }] }));
  const brandStyle = useAnimatedStyle(() => ({ opacity: flicker.value }));

  return (
    <PlainAnimatedView style={[StyleSheet.absoluteFill, styles.root, container]}>
      <PlainAnimatedView pointerEvents="none" style={[styles.scanline, scanStyle]} />

      <View style={{ width: RING, height: RING, alignItems: 'center', justifyContent: 'center' }}>
        <PlainAnimatedView style={[StyleSheet.absoluteFill, ringSpin]}>
          <Svg width={RING} height={RING}>
            <Defs>
              <LinearGradient id="splash" x1="0" y1="0" x2="1" y2="1">
                <Stop offset="0" stopColor={colors.green} />
                <Stop offset="1" stopColor={colors.cyan} />
              </LinearGradient>
            </Defs>
            <Circle cx={RING / 2} cy={RING / 2} r={R} stroke={colors.surface2} strokeWidth={6} fill="none" />
            <AnimatedCircle
              cx={RING / 2}
              cy={RING / 2}
              r={R}
              stroke="url(#splash)"
              strokeWidth={6}
              strokeLinecap="round"
              strokeDasharray={`${C} ${C}`}
              fill="none"
              animatedProps={ringProps}
            />
          </Svg>
        </PlainAnimatedView>
        <Text style={[styles.h, { fontFamily: fonts.display }]}>H</Text>
      </View>

      <PlainAnimatedView style={[{ flexDirection: 'row', marginTop: 28 }, brandStyle]}>
        {BRAND.split('').map((ch, i) => (
          <Letter key={i} ch={ch} index={i} />
        ))}
      </PlainAnimatedView>

      <PlainAnimatedText style={[styles.sub, subStyle]}>GAMING CENTER</PlainAnimatedText>

      <View style={styles.barTrack}>
        <PlainAnimatedView style={[styles.bar, barStyle]} />
      </View>
      <PlainAnimatedText style={[styles.loading, subStyle]}>LOADING ARENA…</PlainAnimatedText>
    </PlainAnimatedView>
  );
}

function Letter({ ch, index }: { ch: string; index: number }) {
  const v: SharedValue<number> = useSharedValue(0);
  useEffect(() => {
    v.set(withDelay(300 + index * 110, withSpring(1, { damping: 8, stiffness: 140 })));
  }, [v, index]);
  const style = useAnimatedStyle(() => ({
    opacity: Math.min(1, v.value),
    transform: [
      { translateY: interpolate(v.value, [0, 1], [-40, 0]) },
      { scale: interpolate(v.value, [0, 1], [1.6, 1]) },
    ],
  }));
  return <PlainAnimatedText style={[styles.brand, style]}>{ch}</PlainAnimatedText>;
}

const styles = StyleSheet.create({
  root: { backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center', zIndex: 100, elevation: 100 },
  h: {
    fontSize: 64,
    color: colors.green,
    textShadowColor: colors.green,
    textShadowRadius: 18,
    textShadowOffset: { width: 0, height: 0 },
  },
  brand: {
    fontFamily: fonts.display,
    fontSize: 54,
    color: '#FFFFFF',
    marginHorizontal: 3,
    textShadowColor: colors.cyan,
    textShadowRadius: 16,
    textShadowOffset: { width: 0, height: 0 },
  },
  sub: { fontFamily: fonts.heading, fontSize: 14, color: colors.green, marginTop: 8 },
  barTrack: {
    width: 180,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.surface2,
    marginTop: 48,
    overflow: 'hidden',
  },
  bar: { height: 4, borderRadius: 2, backgroundColor: colors.green, boxShadow: `0px 0px 10px ${colors.green}` },
  loading: { fontFamily: fonts.digits, fontSize: 10, color: colors.muted, marginTop: 12 },
  scanline: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: 'rgba(57,255,136,0.25)',
    boxShadow: `0px 0px 12px rgba(57,255,136,0.6)`,
  },
});