import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Alert, Platform, ScrollView, Text, TextInput, View, useWindowDimensions } from 'react-native';
import Animated, {
  FadeIn,
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AnnouncementRow } from '@/components/AnnouncementRow';
import { CircleButton } from '@/components/CircleButton';
import { NeonBackground } from '@/components/NeonBackground';
import { NeonButton } from '@/components/NeonButton';
import { PressableScale } from '@/components/PressableScale';
import { ProgressRing, ringGradient } from '@/components/ProgressRing';
import { useNow } from '@/hooks/useNow';
import { formatClock, formatDuration, formatEndTime } from '@/lib/format';
import { PlainAnimatedText } from '@/lib/interop';
import { colors, fonts } from '@/lib/theme';
import { remainingOf, useTimers } from '@/store/timers';

export default function TimerDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const now = useNow();
  const timer = useTimers((s) => s.timers.find((t) => t.id === id));
  const pauseTimer = useTimers((s) => s.pauseTimer);
  const resumeTimer = useTimers((s) => s.resumeTimer);
  const removeTimer = useTimers((s) => s.removeTimer);
  const renameTimer = useTimers((s) => s.renameTimer);
  const addTime = useTimers((s) => s.addTime);
  const [label, setLabel] = useState(timer?.label ?? '');

  // Timer was stopped/deleted (e.g. from the alarm screen) → leave.
  const left = useRef(false);
  useEffect(() => {
    if (!timer && !left.current) {
      left.current = true;
      if (router.canGoBack()) router.back();
      else router.replace('/');
    }
  }, [timer]);

  const remaining = timer ? remainingOf(timer, now) : 0;
  const lowTime = !!timer && timer.status === 'running' && remaining <= 60_000;

  // heartbeat pulse in the last minute; bounce when time is added
  const pulse = useSharedValue(1);
  useEffect(() => {
    pulse.set(
      lowTime
        ? withRepeat(withSequence(withTiming(1.06, { duration: 450 }), withTiming(1, { duration: 450 })), -1)
        : withTiming(1),
    );
  }, [lowTime, pulse]);
  const pulseStyle = useAnimatedStyle(() => ({ transform: [{ scale: pulse.value }] }));

  if (!timer) return <View className="flex-1 bg-bg" />;

  const progress = timer.durationMs ? remaining / timer.durationMs : 0;
  const ringSize = Math.min(width - 40, 380);
  const clock = formatClock(remaining);
  const digitSize = clock.length > 5 ? ringSize * 0.17 : ringSize * 0.24;
  const running = timer.status === 'running';

  const extend = (ms: number) => {
    addTime(timer.id, ms);
    pulse.set(withSequence(withSpring(1.15, { damping: 6 }), withSpring(1)));
  };

  const cancel = () => {
    const doIt = () => removeTimer(timer.id);
    if (Platform.OS === 'web') return doIt();
    Alert.alert('End session?', `Stop the timer for ${timer.label || 'this session'}?`, [
      { text: 'Keep', style: 'cancel' },
      { text: 'End session', style: 'destructive', onPress: doIt },
    ]);
  };

  const saveLabel = () => {
    if (label.trim() !== timer.label) renameTimer(timer.id, label.trim());
  };

  return (
    <View className="flex-1 bg-bg">
      <NeonBackground />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: insets.bottom + 32 }}>
        <View className="h-14 flex-row items-center px-5">
          <PressableScale
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="Back"
            className="h-12 w-12 items-center justify-center rounded-full bg-surface-2">
            <Ionicons name="chevron-back" size={24} color="#fff" />
          </PressableScale>
        </View>

        <Animated.View entering={FadeIn.duration(400)} className="mt-4 items-center">
          <ProgressRing
            size={ringSize}
            strokeWidth={10}
            progress={progress}
            gradient={ringGradient(remaining, timer.durationMs)}
            glow>
            <View className="flex-row items-center gap-2">
              {running ? (
                <>
                  <Ionicons name="notifications" size={16} color={colors.muted} />
                  <Text style={{ fontFamily: fonts.digits, fontSize: 16, color: colors.muted }}>
                    {formatEndTime(timer.endAt ?? now)}
                  </Text>
                </>
              ) : (
                <Text style={{ fontFamily: fonts.heading, fontSize: 14, color: colors.orange, letterSpacing: 3 }}>
                  {timer.status === 'paused' ? 'PAUSED' : "TIME'S UP"}
                </Text>
              )}
            </View>
            <PlainAnimatedText
              accessibilityLabel={`${formatDuration(remaining)} left`}
              style={[
                {
                  fontFamily: fonts.digitsLight,
                  fontSize: digitSize,
                  color: lowTime ? colors.pink : '#FFFFFF',
                  marginVertical: 8,
                  textShadowColor: lowTime ? colors.pink : 'transparent',
                  textShadowRadius: 18,
                  textShadowOffset: { width: 0, height: 0 },
                },
                pulseStyle,
              ]}>
              {clock}
            </PlainAnimatedText>
            <Text style={{ fontSize: 17, color: '#fff' }}>{timer.label || formatDuration(timer.durationMs)}</Text>
            {!!timer.label && (
              <Text style={{ fontSize: 13, color: colors.muted, marginTop: 2 }}>
                {formatDuration(timer.durationMs)}
              </Text>
            )}
          </ProgressRing>
        </Animated.View>

        <Animated.View
          entering={FadeInDown.delay(100).springify()}
          className="mt-6 flex-row items-center justify-between px-6">
          <CircleButton icon="close" variant="grey" accessibilityLabel="End session" onPress={cancel} />
          {running ? (
            <CircleButton
              icon="pause"
              variant="orange"
              accessibilityLabel="Pause"
              onPress={() => pauseTimer(timer.id)}
            />
          ) : (
            <CircleButton
              icon="play"
              variant="green"
              accessibilityLabel="Resume"
              onPress={() => resumeTimer(timer.id)}
            />
          )}
        </Animated.View>

        {/* Client paid for more time */}
        <Animated.View entering={FadeInDown.delay(150).springify()} className="mt-8 px-5">
          <Text
            style={{
              fontFamily: fonts.heading,
              fontSize: 11,
              color: colors.muted,
              letterSpacing: 3,
              marginBottom: 10,
              marginLeft: 4,
            }}>
            ADD TIME
          </Text>
          <View className="flex-row flex-wrap gap-2">
            <NeonButton small title="+5 MIN" color={colors.cyan} onPress={() => extend(5 * 60_000)} />
            <NeonButton small title="+15 MIN" color={colors.cyan} onPress={() => extend(15 * 60_000)} />
            <NeonButton small title="+30 MIN" color={colors.cyan} onPress={() => extend(30 * 60_000)} />
            <NeonButton small title="+1 HR" color={colors.cyan} onPress={() => extend(60 * 60_000)} />
          </View>
        </Animated.View>

        <Animated.View
          entering={FadeInDown.delay(200).springify()}
          className="mx-5 mt-8 overflow-hidden rounded-3xl bg-surface">
          <View className="flex-row items-center justify-between px-5 py-2">
            <Text className="text-base text-white">Label</Text>
            <TextInput
              value={label}
              onChangeText={setLabel}
              onBlur={saveLabel}
              onSubmitEditing={saveLabel}
              placeholder="Client name"
              placeholderTextColor={colors.muted}
              autoCapitalize="words"
              returnKeyType="done"
              maxLength={30}
              accessibilityLabel="Client name"
              className="flex-1 py-3 text-right text-base text-muted"
              style={{ marginLeft: 16 }}
            />
          </View>
          <View className="mx-5 border-b border-line" />
          <AnnouncementRow name={label} />
        </Animated.View>
      </ScrollView>
    </View>
  );
}