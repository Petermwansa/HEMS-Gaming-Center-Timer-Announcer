import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AnnouncementRow } from '@/components/AnnouncementRow';
import { CircleButton } from '@/components/CircleButton';
import { DurationPicker, type Duration } from '@/components/DurationPicker';
import { EmptyState } from '@/components/EmptyState';
import { NeonBackground } from '@/components/NeonBackground';
import { NeonButton } from '@/components/NeonButton';
import { ProgressRing } from '@/components/ProgressRing';
import { ActiveTimerRow } from '@/components/TimerRows';
import { formatDuration, toMs } from '@/lib/format';
import { colors, fonts } from '@/lib/theme';
import { useTimers } from '@/store/timers';

// TEMPORARY component showroom – replaced by the real Timers screen in Step 7.
export default function Showroom() {
  const insets = useSafeAreaInsets();
  const timers = useTimers((s) => s.timers);
  const startTimer = useTimers((s) => s.startTimer);
  const [time, setTime] = useState<Duration>({ h: 0, m: 0, s: 10 });
  const [ring, setRing] = useState(0.75);
  const ms = toMs(time.h, time.m, time.s);

  return (
    <View className="flex-1 bg-bg">
      <NeonBackground />
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: insets.bottom + 48 }}>
        <View className="px-6">
          <Text style={{ fontFamily: fonts.heading, fontSize: 11, color: colors.green, letterSpacing: 4 }}>HEMS GAMING CENTER</Text>
          <Text className="mt-1 font-display text-4xl text-white">Step 6 ✓</Text>
        </View>

        {/* Wheel picker + start */}
        <Text className="mx-6 mt-8 font-heading text-lg text-white">Wheel picker</Text>
        <DurationPicker h={time.h} m={time.m} s={time.s} onChange={setTime} />
        <View className="mt-4 items-center">
          <NeonButton title={`START ${formatDuration(ms).toUpperCase()} FOR PETER`} icon="play" filled onPress={() => startTimer(ms, 'Peter')} />
        </View>

        {/* Running timers */}
        <Text className="mx-6 mt-10 font-heading text-lg text-white">Timers</Text>
        {timers.length === 0 ? (
          <EmptyState />
        ) : (
          timers.map((t, i) => (
            <ActiveTimerRow key={t.id} timer={t} index={i} editing={false} pendingDelete={false} onRequestDelete={() => {}} onDelete={() => {}} />
          ))
        )}

        {/* Buttons */}
        <Text className="mx-6 mt-10 font-heading text-lg text-white">Buttons</Text>
        <View className="mt-4 flex-row justify-around px-6">
          <CircleButton icon="close" variant="grey" accessibilityLabel="Grey" />
          <CircleButton icon="play" variant="green" accessibilityLabel="Green" />
          <CircleButton icon="pause" variant="orange" accessibilityLabel="Orange" />
        </View>

        {/* Ring */}
        <Text className="mx-6 mt-10 font-heading text-lg text-white">Countdown ring</Text>
        <View className="mt-4 items-center">
          <ProgressRing size={220} strokeWidth={10} progress={ring} gradient={[colors.cyan, colors.green]} glow>
            <Text style={{ fontFamily: fonts.digitsLight, fontSize: 40, color: '#fff' }}>{Math.round(ring * 100)}%</Text>
          </ProgressRing>
          <View className="mt-4 flex-row gap-3">
            <NeonButton small title="−25%" color={colors.pink} onPress={() => setRing((r) => Math.max(0, r - 0.25))} />
            <NeonButton small title="+25%" color={colors.cyan} onPress={() => setRing((r) => Math.min(1, r + 0.25))} />
          </View>
        </View>

        {/* Announcement */}
        <Text className="mx-6 mt-10 font-heading text-lg text-white">Announcement</Text>
        <View className="mx-5 mt-4 overflow-hidden rounded-3xl bg-surface">
          <AnnouncementRow name="Peter" />
        </View>
      </ScrollView>
    </View>
  );
}