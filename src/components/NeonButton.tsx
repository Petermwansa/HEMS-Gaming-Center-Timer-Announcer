import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { Text } from 'react-native';

import { colors, fonts, glow } from '@/lib/theme';

import { PressableScale } from './PressableScale';

type Props = {
  title: string;
  onPress: () => void;
  color?: string;
  icon?: ComponentProps<typeof Ionicons>['name'];
  filled?: boolean;
  small?: boolean;
  accessibilityLabel?: string;
};

/** Pill button with a neon outline (or solid fill). */
export function NeonButton({ title, onPress, color = colors.green, icon, filled, small, accessibilityLabel }: Props) {
  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      haptic="medium"
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          paddingHorizontal: small ? 14 : 26,
          minHeight: small ? 40 : 54,
          borderRadius: 999,
          borderWidth: 1.5,
          borderColor: color,
          backgroundColor: filled ? color : `${color}14`,
        },
        glow(color, filled ? 24 : 12, filled ? 0.55 : 0.3),
      ]}>
      {icon && <Ionicons name={icon} size={small ? 16 : 20} color={filled ? colors.bg : color} />}
      <Text
        style={{
          fontFamily: fonts.heading,
          fontSize: small ? 12 : 15,
          letterSpacing: 1.5,
          color: filled ? colors.bg : color,
        }}>
        {title}
      </Text>
    </PressableScale>
  );
}