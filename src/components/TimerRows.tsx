import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { Pressable, Text } from 'react-native';
import Animated, {
  FadeInDown,
  FadeOutLeft,
  LinearTransition,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { useNow } from '@/hooks/useNow';
import { formatClock, formatDuration } from '@/lib/format';
import { PlainAnimatedText, PlainAnimatedView } from '@/lib/interop';
import { colors, fonts } from '@/lib/theme';
import { remainingOf, useTimers, type Recent, type Timer } from '@/store/timers';

import { CircleButton } from './CircleButton';
import { ProgressRing, ringGradient } from './ProgressRing';
import { PressableScale } from './PressableScale';

type EditProps = {
  editing: boolean;
  pendingDelete: boolean;
  onRequestDelete: () => void;
  onDelete: () => void;
};

/** Red ⊖ that slides in when editing (like iOS). */
function EditMinus({ editing, onPress, label }: { editing: boolean; onPress: () => void; label: string }) {
  const v = useSharedValue(editing ? 1 : 0);
  useEffect(() => {
    v.set(withSpring(editing ? 1 : 0, { damping: 16, stiffness: 180 }));
  }, [editing, v]);
  const style = useAnimatedStyle(() => ({ width: v.value * 48, opacity: v.value, transform: [{ scale: v.value }] }));
  return (
    <PlainAnimatedView style={[{ overflow: 'hidden', justifyContent: 'center' }, style]}>
      <Pressable onPress={onPress} hitSlop={10} accessibilityRole="button" accessibilityLabel={`Delete ${label}`}>
        <Ionicons name="remove-circle" size={30} color={colors.red} />
      </Pressable>
    </PlainAnimatedView>
  );
}

function DeletePill({ onPress }: { onPress: () => void }) {
  return (
    <Animated.View entering={FadeInDown.springify()}>
      <PressableScale
        onPress={onPress}
        haptic="heavy"
        accessibilityRole="button"
        accessibilityLabel="Confirm delete"
        style={{ backgroundColor: colors.red, borderRadius: 999, paddingHorizontal: 18, paddingVertical: 10 }}>
        <Text style={{ fontFamily: fonts.heading, color: '#fff', fontSize: 13, letterSpacing: 1 }}>DELETE</Text>
      </PressableScale>
    </Animated.View>
  );
}

export function ActiveTimerRow({ timer, index, ...edit }: { timer: Timer; index: number } & EditProps) {
  const now = useNow();
  const pauseTimer = useTimers((s) => s.pauseTimer);
  const resumeTimer = useTimers((s) => s.resumeTimer);
  const removeTimer = useTimers((s) => s.removeTimer);
  const remaining = remainingOf(timer, now);
  const progress = timer.durationMs ? remaining / timer.durationMs : 0;
  const finished = timer.status === 'finished';
  const name = timer.label || formatDuration(timer.durationMs);

  // gentle blink while paused / ringing
  const blink = useSharedValue(1);
  useEffect(() => {
    blink.set(
      timer.status === 'running'
        ? withTiming(1)
        : withRepeat(withSequence(withTiming(0.35, { duration: 600 }), withTiming(1, { duration: 600 })), -1),
    );
  }, [timer.status, blink]);
  const blinkStyle = useAnimatedStyle(() => ({ opacity: blink.value }));

  const icon = finished ? 'stop' : timer.status === 'running' ? 'pause' : 'play';
  const color = finished ? colors.pink : timer.status === 'running' ? colors.orange : colors.green;

  return (
    <Animated.View
      entering={FadeInDown.delay(index * 60).springify()}
      exiting={FadeOutLeft}
      layout={LinearTransition.springify()}
      className="mx-6 flex-row items-center border-b border-line py-4">
      <EditMinus editing={edit.editing} onPress={edit.onRequestDelete} label={name} />
      <Pressable
        className="flex-1"
        onPress={() => router.push({ pathname: '/timer/[id]', params: { id: timer.id } })}
        accessibilityRole="button"
        accessibilityLabel={`${name}, ${formatClock(remaining)} left. Open timer`}>
        <PlainAnimatedText
          style={[
            {
              fontFamily: fonts.digitsLight,
              fontSize: 48,
              color: finished ? colors.pink : '#FFFFFF',
              letterSpacing: -1,
            },
            timer.status !== 'running' && blinkStyle,
          ]}>
          {formatClock(remaining)}
        </PlainAnimatedText>
        <Text className="mt-1 text-base text-white" numberOfLines={1}>
          {name}
          {timer.status === 'paused' ? '  ·  PAUSED' : finished ? "  ·  TIME'S UP" : ''}
        </Text>
      </Pressable>

      {edit.editing ? (
        edit.pendingDelete ? (
          <DeletePill onPress={edit.onDelete} />
        ) : (
          <Ionicons name="chevron-forward" size={22} color={colors.muted} />
        )
      ) : (
        <PressableScale
          haptic="medium"
          accessibilityRole="button"
          accessibilityLabel={finished ? 'Stop alarm' : timer.status === 'running' ? 'Pause' : 'Resume'}
          onPress={() =>
            finished ? removeTimer(timer.id) : timer.status === 'running' ? pauseTimer(timer.id) : resumeTimer(timer.id)
          }>
          <ProgressRing
            size={66}
            strokeWidth={4}
            progress={finished ? 1 : progress}
            gradient={
              finished
                ? [colors.pink, colors.red]
                : timer.status === 'paused'
                  ? [colors.green, colors.cyan]
                  : ringGradient(remaining, timer.durationMs)
            }>
            <Ionicons name={icon} size={26} color={color} style={icon === 'play' ? { marginLeft: 3 } : null} />
          </ProgressRing>
        </PressableScale>
      )}
    </Animated.View>
  );
}

export function RecentRow({ recent, index, ...edit }: { recent: Recent; index: number } & EditProps) {
  const startTimer = useTimers((s) => s.startTimer);
  const caption = recent.label || formatDuration(recent.durationMs);

  return (
    <Animated.View
      entering={FadeInDown.delay(150 + index * 50).springify()}
      exiting={FadeOutLeft}
      layout={LinearTransition.springify()}
      className="mx-6 flex-row items-center border-b border-line py-4">
      <EditMinus editing={edit.editing} onPress={edit.onRequestDelete} label={caption} />
      <Pressable
        className="flex-1"
        disabled={edit.editing}
        onPress={() =>
          router.push({ pathname: '/new', params: { duration: String(recent.durationMs), label: recent.label } })
        }
        accessibilityRole="button"
        accessibilityLabel={`Recent ${caption}, ${formatDuration(recent.durationMs)}. Open to edit`}>
        <Text style={{ fontFamily: fonts.digitsLight, fontSize: 48, color: colors.muted, letterSpacing: -1 }}>
          {formatClock(recent.durationMs)}
        </Text>
        <Text className="mt-1 text-base text-muted" numberOfLines={1}>
          {recent.label ? `${recent.label} · ${formatDuration(recent.durationMs)}` : caption}
        </Text>
      </Pressable>

      {edit.editing ? (
        edit.pendingDelete ? (
          <DeletePill onPress={edit.onDelete} />
        ) : null
      ) : (
        <CircleButton
          icon="play"
          variant="green"
          size={62}
          accessibilityLabel={`Start ${caption}`}
          onPress={() => startTimer(recent.durationMs, recent.label)}
        />
      )}
    </Animated.View>
  );
}