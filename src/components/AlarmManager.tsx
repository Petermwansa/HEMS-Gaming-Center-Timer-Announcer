import Ionicons from '@expo/vector-icons/Ionicons';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useEffect } from 'react';
import { Platform, ScrollView, StyleSheet, Text, Vibration, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeInUp,
  FadeOut,
  LinearTransition,
  ZoomOut,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useNow } from '@/hooks/useNow';
import { announceLoop, stopAnnouncements, type CancelToken } from '@/lib/announcer';
import { formatDuration } from '@/lib/format';
import { PlainAnimatedText, PlainAnimatedView } from '@/lib/interop';
import { colors, fonts, glow } from '@/lib/theme';
import { useTimers, type Timer } from '@/store/timers';

import { NeonButton } from './NeonButton';

const KEEP_AWAKE_TAG = 'hems-timers';

/**
 * Lives at the root of the app:
 *  - notices when a running timer reaches 0
 *  - keeps the screen awake while sessions are running (so the voice can play)
 *  - repeats "<Name> kapwa" + vibrates until staff tap STOP
 */
export function AlarmManager() {
  const now = useNow();
  const timers = useTimers((s) => s.timers);
  const finishTimer = useTimers((s) => s.finishTimer);

  // 1. Detect timers that just ran out.
  useEffect(() => {
    for (const t of timers) {
      if (t.status === 'running' && t.endAt && t.endAt <= now) finishTimer(t.id);
    }
  }, [now, timers, finishTimer]);

  // 2. Keep the screen on while anything is running or ringing.
  const busy = timers.some((t) => t.status !== 'paused');
  useEffect(() => {
    if (Platform.OS === 'web') return;
    if (busy) activateKeepAwakeAsync(KEEP_AWAKE_TAG).catch(() => {});
    else deactivateKeepAwake(KEEP_AWAKE_TAG).catch(() => {});
  }, [busy]);

  // 3. Announce + vibrate while timers are ringing.
  const ringing = timers.filter((t) => t.status === 'finished');
  const key = ringing.map((t) => t.id).join(',');

  useEffect(() => {
    if (!key) return;
    const token: CancelToken = { cancelled: false };
    // Read the latest names each round, so renamed/added timers are announced too.
    const names = () =>
      useTimers
        .getState()
        .timers.filter((t) => t.status === 'finished')
        .map((t) => t.label);
    announceLoop(names, token);
    if (Platform.OS !== 'web') Vibration.vibrate([0, 600, 400], true);
    return () => {
      token.cancelled = true;
      stopAnnouncements();
      Vibration.cancel();
    };
  }, [key]);

  if (!ringing.length) return null;
  return <AlarmOverlay timers={ringing} />;
}

function AlarmOverlay({ timers }: { timers: Timer[] }) {
  const insets = useSafeAreaInsets();
  const removeTimer = useTimers((s) => s.removeTimer);
  const addTime = useTimers((s) => s.addTime);

  return (
    <Animated.View
      entering={FadeIn.duration(250)}
      exiting={FadeOut.duration(250)}
      style={[StyleSheet.absoluteFill, styles.root]}>
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: 'center',
          alignItems: 'center',
          paddingTop: insets.top + 24,
          paddingBottom: insets.bottom + 24,
          paddingHorizontal: 20,
        }}>
        <Pulse />
        <FlickerText />

        {timers.map((t, i) => (
          <Animated.View
            key={t.id}
            entering={FadeInUp.delay(i * 80).springify()}
            exiting={ZoomOut}
            layout={LinearTransition.springify()}
            style={[styles.card, glow(colors.pink, 24, 0.3)]}>
            <Text style={styles.name} numberOfLines={1} adjustsFontSizeToFit>
              {(t.label || 'Session').toUpperCase()}
            </Text>
            <Text style={styles.caption}>{formatDuration(t.durationMs)} session is over</Text>

            <NeonButton title="STOP" icon="stop" filled color={colors.pink} onPress={() => removeTimer(t.id)} />
            <View className="mt-3 flex-row gap-3">
              <NeonButton small title="+15 MIN" color={colors.cyan} onPress={() => addTime(t.id, 15 * 60_000)} />
              <NeonButton small title="+30 MIN" color={colors.cyan} onPress={() => addTime(t.id, 30 * 60_000)} />
              <NeonButton small title="+1 HR" color={colors.cyan} onPress={() => addTime(t.id, 60 * 60_000)} />
            </View>
          </Animated.View>
        ))}

        {timers.length > 1 && (
          <View className="mt-6">
            <NeonButton title="STOP ALL" color={colors.red} onPress={() => timers.forEach((t) => removeTimer(t.id))} />
          </View>
        )}
      </ScrollView>
    </Animated.View>
  );
}

/** Shaking alarm icon with neon shock-wave rings. */
function Pulse() {
  const shake = useSharedValue(0);
  useEffect(() => {
    shake.set(
      withRepeat(
        withSequence(
          withTiming(-14, { duration: 60 }),
          withTiming(14, { duration: 120 }),
          withTiming(-14, { duration: 120 }),
          withTiming(0, { duration: 60 }),
          withDelay(500, withTiming(0, { duration: 0 })),
        ),
        -1,
      ),
    );
  }, [shake]);
  const iconStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${shake.value}deg` }] }));

  return (
    <View style={{ width: 200, height: 200, alignItems: 'center', justifyContent: 'center' }}>
      {[0, 1, 2].map((i) => (
        <Wave key={i} delay={i * 600} />
      ))}
      <PlainAnimatedView style={[styles.iconWrap, glow(colors.pink, 30, 0.7), iconStyle]}>
        <Ionicons name="alarm" size={56} color={colors.pink} />
      </PlainAnimatedView>
    </View>
  );
}

function Wave({ delay }: { delay: number }) {
  const v = useSharedValue(0);
  useEffect(() => {
    v.set(withDelay(delay, withRepeat(withTiming(1, { duration: 1800, easing: Easing.out(Easing.quad) }), -1)));
  }, [v, delay]);
  const style = useAnimatedStyle(() => ({ opacity: 0.7 * (1 - v.value), transform: [{ scale: 0.6 + v.value * 1.6 }] }));
  return <PlainAnimatedView style={[styles.wave, style]} />;
}

function FlickerText() {
  const o = useSharedValue(1);
  useEffect(() => {
    o.set(
      withRepeat(
        withSequence(
          withTiming(0.35, { duration: 80 }),
          withTiming(1, { duration: 80 }),
          withDelay(900, withTiming(1, { duration: 0 })),
        ),
        -1,
      ),
    );
  }, [o]);
  const style = useAnimatedStyle(() => ({ opacity: o.value }));
  return <PlainAnimatedText style={[styles.title, style]}>TIME&apos;S UP!</PlainAnimatedText>;
}

const styles = StyleSheet.create({
  root: { backgroundColor: 'rgba(5,5,10,0.97)', zIndex: 50 },
  iconWrap: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: 'rgba(255,46,136,0.15)',
    borderWidth: 2,
    borderColor: colors.pink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wave: { position: 'absolute', width: 120, height: 120, borderRadius: 60, borderWidth: 2, borderColor: colors.pink },
  title: {
    fontFamily: fonts.display,
    fontSize: 34,
    color: colors.pink,
    letterSpacing: 3,
    marginTop: 8,
    marginBottom: 20,
    textShadowColor: colors.pink,
    textShadowRadius: 20,
    textShadowOffset: { width: 0, height: 0 },
  },
  card: {
    width: '100%',
    maxWidth: 420,
    alignItems: 'center',
    padding: 22,
    marginTop: 14,
    borderRadius: 28,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: 'rgba(255,46,136,0.4)',
  },
  name: { fontFamily: fonts.display, fontSize: 38, color: '#FFFFFF', letterSpacing: 2 },
  caption: { color: colors.muted, fontSize: 15, marginTop: 4, marginBottom: 18 },
});