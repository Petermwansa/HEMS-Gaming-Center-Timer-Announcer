import { LinearGradient } from 'expo-linear-gradient';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';

import { PlainAnimatedView } from '@/lib/interop';
import { colors } from '@/lib/theme';

/** Dark arena backdrop with slowly drifting neon glow orbs. */
export function NeonBackground() {
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]}>
      <LinearGradient
        colors={['rgba(57,255,136,0.08)', 'rgba(5,5,10,0)']}
        style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 320 }}
      />
      <Orb color={colors.green} size={220} x={-80} y={-60} duration={9000} />
      <Orb color={colors.purple} size={260} x={220} y={420} duration={12000} />
      <Orb color={colors.cyan} size={180} x={-60} y={720} duration={10000} />
    </View>
  );
}

function Orb({ color, size, x, y, duration }: { color: string; size: number; x: number; y: number; duration: number }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.set(withRepeat(withTiming(1, { duration, easing: Easing.inOut(Easing.sin) }), -1, true));
  }, [t, duration]);
  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: x + t.value * 40 }, { translateY: y + t.value * 30 }, { scale: 1 + t.value * 0.15 }],
  }));
  return (
    <PlainAnimatedView
      style={[
        {
          position: 'absolute',
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
          opacity: 0.07,
          boxShadow: `0px 0px ${size * 0.6}px ${size * 0.3}px ${color}`,
        },
        style,
      ]}
    />
  );
}