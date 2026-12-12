import * as Haptics from 'expo-haptics';
import { Platform, Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { PlainAnimatedView } from '@/lib/interop';

type HapticKind = 'light' | 'medium' | 'heavy' | 'select' | 'none';

export type PressableScaleProps = Omit<PressableProps, 'style'> & {
  style?: StyleProp<ViewStyle>;
  className?: string;
  scaleTo?: number;
  haptic?: HapticKind;
};

export function haptic(kind: HapticKind = 'light') {
  if (Platform.OS === 'web' || kind === 'none') return;
  if (kind === 'select') Haptics.selectionAsync();
  else
    Haptics.impactAsync(
      kind === 'heavy'
        ? Haptics.ImpactFeedbackStyle.Heavy
        : kind === 'medium'
          ? Haptics.ImpactFeedbackStyle.Medium
          : Haptics.ImpactFeedbackStyle.Light,
    );
}

/**
 * A Pressable that springs down when touched and gives a haptic tap.
 * The spring runs on a plain wrapper, so `style` / `className` on the Pressable are never lost.
 */
export function PressableScale({
  scaleTo = 0.92,
  haptic: hapticKind = 'light',
  onPressIn,
  onPressOut,
  onPress,
  style,
  children,
  ...rest
}: PressableScaleProps) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <PlainAnimatedView style={animated}>
      <Pressable
        {...rest}
        onPressIn={(e) => {
          scale.set(withSpring(scaleTo, { damping: 15, stiffness: 400 }));
          onPressIn?.(e);
        }}
        onPressOut={(e) => {
          scale.set(withSpring(1, { damping: 10, stiffness: 300 }));
          onPressOut?.(e);
        }}
        onPress={(e) => {
          haptic(hapticKind);
          onPress?.(e);
        }}
        style={style}>
        {children}
      </Pressable>
    </PlainAnimatedView>
  );
}