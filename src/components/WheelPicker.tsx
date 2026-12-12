import { useEffect, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, {
  interpolate,
  scrollTo,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN, scheduleOnUI } from 'react-native-worklets';

import { PlainAnimatedView } from '@/lib/interop';

import { haptic } from './PressableScale';

/** Height of one number row. Big enough for a thumb and for the digits to breathe. */
export const ITEM_H = 52;
export const VISIBLE_ROWS = 5;

type Props = {
  count: number;
  value: number;
  onChange: (value: number) => void;
  width: number;
  accessibilityLabel: string;
};

/** iOS-style rolling drum. Scroll (or tap a number) to choose; ticks with a haptic on every number. */
export function WheelPicker({ count, value, onChange, width, accessibilityLabel }: Props) {
  const ref = useAnimatedRef<Animated.ScrollView>();
  const y = useSharedValue(value * ITEM_H);
  const lastIndex = useSharedValue(value);
  /** While rolling to a value set from outside, don't report the numbers we pass. */
  const target = useSharedValue(-1);
  /** Last value we told the parent about (or received from it). */
  const reported = useRef(value);
  /**
   * Starting position, passed to the ScrollView ONCE. Android re-applies `contentOffset`
   * whenever the prop changes, which yanks a spinning wheel back and makes it loop forever.
   */
  const [initialOffset] = useState(() => ({ x: 0, y: value * ITEM_H }));
  const placed = useRef(false);

  const onIndex = (i: number) => {
    reported.current = i;
    haptic('select');
    onChange(i);
  };

  const handler = useAnimatedScrollHandler({
    onBeginDrag: () => {
      target.set(-1); // the user grabbed the wheel: they're in charge now
    },
    onScroll: (e) => {
      y.set(e.contentOffset.y);
      const i = Math.min(count - 1, Math.max(0, Math.round(e.contentOffset.y / ITEM_H)));
      if (target.value >= 0) {
        if (Math.abs(e.contentOffset.y - target.value * ITEM_H) < 1) {
          target.set(-1);
          lastIndex.set(i);
        }
        return;
      }
      if (i !== lastIndex.value) {
        lastIndex.set(i);
        scheduleOnRN(onIndex, i);
      }
    },
  });

  const jumpTo = (index: number, animated: boolean) => {
    scheduleOnUI(() => {
      'worklet';
      scrollTo(ref, 0, index * ITEM_H, animated);
    });
  };

  // Value changed from outside (quick-pick chips) → roll the wheel there.
  useEffect(() => {
    if (value !== reported.current) {
      reported.current = value;
      if (value !== lastIndex.get()) {
        target.set(value);
        jumpTo(value, true);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return (
    <View
      style={{ width, height: ITEM_H * VISIBLE_ROWS }}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ now: value, min: 0, max: count - 1 }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => {
        const next = e.nativeEvent.actionName === 'increment' ? Math.min(count - 1, value + 1) : Math.max(0, value - 1);
        onChange(next);
      }}>
      <Animated.ScrollView
        ref={ref}
        onScroll={handler}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        snapToInterval={ITEM_H}
        decelerationRate="fast"
        bounces={false}
        overScrollMode="never"
        contentOffset={initialOffset}
        onLayout={() => {
          // Place the wheel on the first layout only; later layouts must not move it.
          if (placed.current) return;
          placed.current = true;
          jumpTo(value, false);
        }}
        contentContainerStyle={{ paddingVertical: ITEM_H * Math.floor(VISIBLE_ROWS / 2) }}
        nestedScrollEnabled>
        {Array.from({ length: count }, (_, i) => (
          <WheelItem key={i} index={i} y={y} onPress={() => jumpTo(i, true)} />
        ))}
      </Animated.ScrollView>
    </View>
  );
}

function WheelItem({ index, y, onPress }: { index: number; y: SharedValue<number>; onPress: () => void }) {
  const style = useAnimatedStyle(() => {
    const d = (index * ITEM_H - y.value) / ITEM_H;
    const ad = Math.min(Math.abs(d), 3);
    return {
      opacity: interpolate(ad, [0, 1, 2, 3], [1, 0.45, 0.18, 0.05]),
      transform: [{ perspective: 600 }, { rotateX: `${-d * 18}deg` }],
    };
  });
  return (
    <PlainAnimatedView style={[{ height: ITEM_H }, style]}>
      <Pressable
        onPress={onPress}
        style={{ flex: 1, justifyContent: 'center', alignItems: 'flex-end', paddingRight: 8 }}
        accessible={false}>
        <Text
          style={{
            fontSize: 30,
            fontWeight: '500',
            color: '#FFFFFF',
            fontVariant: ['tabular-nums'],
          }}>
          {index}
        </Text>
      </Pressable>
    </PlainAnimatedView>
  );
}