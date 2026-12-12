import { router, useLocalSearchParams } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AnnouncementRow } from '@/components/AnnouncementRow';
import { CircleButton } from '@/components/CircleButton';
import { DurationPicker } from '@/components/DurationPicker';
import { NeonBackground } from '@/components/NeonBackground';
import { PressableScale, haptic } from '@/components/PressableScale';
import { formatDuration, fromMs, toMs } from '@/lib/format';
import { colors, fonts } from '@/lib/theme';
import { useTimers } from '@/store/timers';

const PRESETS = [
  { label: '15m', ms: 15 * 60_000 },
  { label: '30m', ms: 30 * 60_000 },
  { label: '45m', ms: 45 * 60_000 },
  { label: '1h', ms: 60 * 60_000 },
  { label: '1h 30m', ms: 90 * 60_000 },
  { label: '2h', ms: 120 * 60_000 },
];

export default function NewTimerScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ duration?: string; label?: string }>();
  const startTimer = useTimers((s) => s.startTimer);

  const initial = useMemo(() => fromMs(Number(params.duration) || 30 * 60_000), [params.duration]);
  const [time, setTime] = useState(initial);
  const [label, setLabel] = useState(params.label ?? '');
  const ms = toMs(time.h, time.m, time.s);

  // shake the picker if someone presses start on 0:00
  const shake = useSharedValue(0);
  const shakeStyle = useAnimatedStyle(() => ({ transform: [{ translateX: shake.value }] }));

  const start = () => {
    if (ms === 0) {
      if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      shake.set(
        withSequence(
          withTiming(-12, { duration: 50 }),
          withTiming(12, { duration: 50 }),
          withTiming(-8, { duration: 50 }),
          withTiming(0, { duration: 50 }),
        ),
      );
      return;
    }
    startTimer(ms, label);
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.back();
  };

  return (
    <KeyboardAvoidingView className="flex-1 bg-bg" behavior="padding">
      <NeonBackground />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: insets.bottom + 32 }}>
        {/* Header */}
        <View className="h-14 flex-row items-center justify-between px-5">
          <Pressable onPress={() => router.back()} hitSlop={12} accessibilityRole="button">
            <Text className="text-lg text-neon-orange">Cancel</Text>
          </Pressable>
          <Text style={{ fontFamily: fonts.heading, fontSize: 16, color: '#fff', letterSpacing: 1 }}>New Session</Text>
          <Pressable onPress={start} hitSlop={12} accessibilityRole="button" disabled={ms === 0}>
            <Text className={`text-lg font-semibold ${ms === 0 ? 'text-muted' : 'text-neon-green'}`}>Start</Text>
          </Pressable>
        </View>

        {/* Quick picks */}
        <Animated.View entering={FadeInDown.delay(50).springify()}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 20, gap: 8, paddingVertical: 12 }}>
            {PRESETS.map((p) => {
              const active = p.ms === ms;
              return (
                <PressableScale
                  key={p.label}
                  haptic="select"
                  onPress={() => setTime(fromMs(p.ms))}
                  accessibilityRole="button"
                  accessibilityLabel={`Set ${formatDuration(p.ms)}`}
                  accessibilityState={{ selected: active }}
                  style={{
                    paddingHorizontal: 16,
                    paddingVertical: 8,
                    borderRadius: 999,
                    borderWidth: 1,
                    borderColor: active ? colors.green : colors.line,
                    backgroundColor: active ? 'rgba(57,255,136,0.15)' : colors.surface,
                  }}>
                  <Text
                    style={{ fontFamily: fonts.heading, fontSize: 13, color: active ? colors.green : colors.muted }}>
                    {p.label}
                  </Text>
                </PressableScale>
              );
            })}
          </ScrollView>
        </Animated.View>

        {/* Wheels */}
        <Animated.View entering={FadeInDown.delay(100).springify()} className="mt-2">
          <Animated.View style={shakeStyle}>
            <DurationPicker h={time.h} m={time.m} s={time.s} onChange={setTime} />
          </Animated.View>
        </Animated.View>

        {/* Cancel / Start */}
        <Animated.View
          entering={FadeInDown.delay(150).springify()}
          className="mt-6 flex-row items-center justify-between px-6">
          <CircleButton icon="close" variant="grey" accessibilityLabel="Cancel" onPress={() => router.back()} />
          <CircleButton
            icon="play"
            variant="green"
            accessibilityLabel="Start timer"
            onPress={start}
            disabled={ms === 0}
          />
        </Animated.View>

        {/* Label + announcement */}
        <Animated.View
          entering={FadeInDown.delay(200).springify()}
          className="mx-5 mt-8 overflow-hidden rounded-3xl bg-surface">
          <View className="flex-row items-center justify-between px-5 py-2">
            <Text className="text-base text-white">Label</Text>
            <TextInput
              value={label}
              onChangeText={setLabel}
              placeholder="Client name"
              placeholderTextColor={colors.muted}
              autoCapitalize="words"
              returnKeyType="done"
              onSubmitEditing={() => haptic('light')}
              maxLength={30}
              accessibilityLabel="Client name"
              className="flex-1 py-3 text-right text-base text-white"
              style={{ marginLeft: 16 }}
            />
          </View>
          <View className="mx-5 border-b border-line" />
          <AnnouncementRow name={label} />
        </Animated.View>

        <Text className="mx-8 mt-3 text-sm text-muted">
          When the time is up the speakers will say “{label.trim() || 'Session'} kapwa” until you tap Stop.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}