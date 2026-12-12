import type { Dispatch, SetStateAction } from 'react';
import { Text, View } from 'react-native';

import { colors, fonts, glow } from '@/lib/theme';

import { ITEM_H, VISIBLE_ROWS, WheelPicker } from './WheelPicker';

export type Duration = { h: number; m: number; s: number };

type Props = Duration & {
  onChange: Dispatch<SetStateAction<Duration>>;
};

/** hours · min · sec — three wheels inside a glowing selection bar. */
export function DurationPicker({ h, m, s, onChange }: Props) {
  return (
    <View style={{ height: ITEM_H * VISIBLE_ROWS, justifyContent: 'center' }}>
      <View
        pointerEvents="none"
        style={[
          {
            position: 'absolute',
            left: 12,
            right: 12,
            height: ITEM_H,
            borderRadius: ITEM_H / 2,
            backgroundColor: colors.surface2,
            borderWidth: 1,
            borderColor: 'rgba(57,255,136,0.35)',
          },
          glow(colors.green, 16, 0.25),
        ]}
      />
      <View className="flex-row justify-center">
        <Column label="hours" count={24} value={h} onChange={(v) => onChange((t) => ({ ...t, h: v }))} />
        <Column label="min" count={60} value={m} onChange={(v) => onChange((t) => ({ ...t, m: v }))} />
        <Column label="sec" count={60} value={s} onChange={(v) => onChange((t) => ({ ...t, s: v }))} />
      </View>
    </View>
  );
}

function Column({
  label,
  count,
  value,
  onChange,
}: {
  label: string;
  count: number;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <View className="flex-row items-center">
      <WheelPicker count={count} value={value} onChange={onChange} width={56} accessibilityLabel={label} />
      <Text style={{ width: 58, fontFamily: fonts.heading, fontSize: 13, color: colors.text, letterSpacing: 0.5 }}>
        {label}
      </Text>
    </View>
  );
}