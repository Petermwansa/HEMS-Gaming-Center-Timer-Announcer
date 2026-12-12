import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/EmptyState';
import { NeonBackground } from '@/components/NeonBackground';
import { PressableScale } from '@/components/PressableScale';
import { ActiveTimerRow, RecentRow } from '@/components/TimerRows';
import { colors, fonts, glow } from '@/lib/theme';
import { useTimers } from '@/store/timers';

export default function TimersScreen() {
  const insets = useSafeAreaInsets();
  const timers = useTimers((s) => s.timers);
  const recents = useTimers((s) => s.recents);
  const removeTimer = useTimers((s) => s.removeTimer);
  const removeRecent = useTimers((s) => s.removeRecent);
  const [editMode, setEditMode] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);

  const isEmpty = !timers.length && !recents.length;
  const editing = editMode && !isEmpty; // nothing to edit → leave edit mode
  const running = timers.filter((t) => t.status === 'running').length;

  const setEditing = (on: boolean) => {
    setEditMode(on);
    setPendingDelete(null);
  };

  const editProps = (id: string, onDelete: () => void) => ({
    editing,
    pendingDelete: pendingDelete === id,
    onRequestDelete: () => setPendingDelete((p) => (p === id ? null : id)),
    onDelete: () => {
      setPendingDelete(null);
      onDelete();
    },
  });

  return (
    <View className="flex-1 bg-bg">
      <NeonBackground />
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: insets.bottom + 48 }}>
        {/* Top bar: Edit / ✓  and  + */}
        <View className="h-14 flex-row items-center justify-end gap-3 px-5">
          {!isEmpty &&
            (editing ? (
              <Animated.View key="done" entering={ZoomIn.springify()}>
                <PressableScale
                  onPress={() => setEditing(false)}
                  accessibilityRole="button"
                  accessibilityLabel="Done editing"
                  style={[
                    {
                      width: 48,
                      height: 48,
                      borderRadius: 24,
                      backgroundColor: colors.orange,
                      alignItems: 'center',
                      justifyContent: 'center',
                    },
                    glow(colors.orange, 18, 0.5),
                  ]}>
                  <Ionicons name="checkmark" size={26} color="#fff" />
                </PressableScale>
              </Animated.View>
            ) : (
              <Animated.View key="edit" entering={ZoomIn.springify()}>
                <PressableScale
                  onPress={() => setEditing(true)}
                  accessibilityRole="button"
                  accessibilityLabel="Edit timers"
                  className="h-12 items-center justify-center rounded-full bg-surface-2 px-5">
                  <Text className="text-lg text-white">Edit</Text>
                </PressableScale>
              </Animated.View>
            ))}
          <PressableScale
            onPress={() => router.push('/new')}
            haptic="medium"
            accessibilityRole="button"
            accessibilityLabel="New timer"
            className="h-12 w-12 items-center justify-center rounded-full bg-surface-2">
            <Ionicons name="add" size={28} color="#fff" />
          </PressableScale>
        </View>

        <Animated.View entering={FadeInDown.springify()} className="px-6 pb-4 pt-2">
          <Text style={{ fontFamily: fonts.heading, fontSize: 11, color: colors.green, letterSpacing: 4 }}>
            HEMS GAMING CENTER
          </Text>
          <Text className="mt-1 font-display text-4xl text-white">Timers</Text>
          {!isEmpty && (
            <Animated.View entering={FadeIn.delay(200)} className="mt-3 flex-row gap-2">
              <Stat label="LIVE" value={running} color={colors.green} />
              <Stat label="PAUSED" value={timers.filter((t) => t.status === 'paused').length} color={colors.orange} />
            </Animated.View>
          )}
        </Animated.View>

        {isEmpty ? (
          <EmptyState />
        ) : (
          <>
            {timers.length > 0 && <View className="mx-6 border-b border-line" />}
            {timers.map((t, i) => (
              <ActiveTimerRow key={t.id} timer={t} index={i} {...editProps(t.id, () => removeTimer(t.id))} />
            ))}

            {recents.length > 0 && (
              <>
                <Text className="mx-6 mb-3 mt-10 font-heading text-lg text-white">Recents</Text>
                <View className="mx-6 border-b border-line" />
                {recents.map((r, i) => (
                  <RecentRow key={r.id} recent={r} index={i} {...editProps(r.id, () => removeRecent(r.id))} />
                ))}
              </>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}

function Stat({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <View
      className="flex-row items-center gap-2 rounded-full px-3 py-1"
      style={{ backgroundColor: `${color}1A`, borderWidth: 1, borderColor: `${color}55` }}>
      <View
        style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: color, boxShadow: `0px 0px 6px ${color}` }}
      />
      <Text style={{ fontFamily: fonts.heading, fontSize: 11, color, letterSpacing: 1.5 }}>
        {value} {label}
      </Text>
    </View>
  );
}