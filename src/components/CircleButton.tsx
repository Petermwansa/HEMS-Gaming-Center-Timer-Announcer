import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { View } from 'react-native';

import { colors, glow } from '@/lib/theme';

import { PressableScale } from './PressableScale';

type Variant = 'grey' | 'green' | 'orange' | 'red' | 'cyan';

const VARIANTS: Record<Variant, { bg: string; fg: string; glow?: string }> = {
  grey: { bg: '#2A2A3D', fg: '#FFFFFF' },
  green: { bg: 'rgba(57,255,136,0.18)', fg: colors.green, glow: colors.green },
  orange: { bg: 'rgba(255,159,28,0.2)', fg: colors.orange, glow: colors.orange },
  red: { bg: 'rgba(255,59,92,0.2)', fg: colors.red, glow: colors.red },
  cyan: { bg: 'rgba(0,229,255,0.16)', fg: colors.cyan, glow: colors.cyan },
};

type Props = {
  icon: ComponentProps<typeof Ionicons>['name'];
  variant?: Variant;
  size?: number;
  onPress?: () => void;
  disabled?: boolean;
  accessibilityLabel: string;
};

/** The big round iOS-style buttons, with a neon glow. */
export function CircleButton({ icon, variant = 'grey', size = 84, onPress, disabled, accessibilityLabel }: Props) {
  const v = VARIANTS[variant];
  return (
    <PressableScale
      onPress={onPress}
      disabled={disabled}
      haptic="medium"
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      style={[
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: v.bg,
          alignItems: 'center',
          justifyContent: 'center',
          opacity: disabled ? 0.35 : 1,
        },
        v.glow && !disabled ? glow(v.glow, 22, 0.35) : null,
      ]}>
      {/* inner ring like the iOS Clock app */}
      <View
        pointerEvents="none"
        style={{ position: 'absolute', inset: 3, borderRadius: size, borderWidth: 2, borderColor: colors.bg }}
      />
      <Ionicons
        name={icon}
        size={size * 0.4}
        color={v.fg}
        style={icon === 'play' ? { marginLeft: size * 0.05 } : null}
      />
    </PressableScale>
  );
}