import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { announce, phraseFor, stopAnnouncements } from '@/lib/announcer';
import { PlainAnimatedView } from '@/lib/interop';
import { colors } from '@/lib/theme';

import { PressableScale } from './PressableScale';

/** "Announcement  “Peter kapwa”  ▶" — tap to hear it on the speakers. */
export function AnnouncementRow({ name }: { name: string }) {
  const [playing, setPlaying] = useState(false);

  useEffect(() => () => stopAnnouncements(), []);

  const preview = async () => {
    if (playing) {
      stopAnnouncements();
      setPlaying(false);
      return;
    }
    setPlaying(true);
    await announce(name);
    setPlaying(false);
  };

  return (
    <PressableScale
      onPress={preview}
      scaleTo={0.98}
      accessibilityRole="button"
      accessibilityLabel={`Test announcement: ${phraseFor(name)}`}
      className="flex-row items-center justify-between px-5 py-4">
      <Text className="text-base text-white">Announcement</Text>
      <View className="flex-row items-center gap-3">
        <Text className="text-base text-muted" numberOfLines={1}>
          “{phraseFor(name)}”
        </Text>
        {playing ? <SoundBars /> : <Ionicons name="volume-high" size={20} color={colors.green} />}
      </View>
    </PressableScale>
  );
}

function SoundBars() {
  return (
    <View className="h-5 w-5 flex-row items-center justify-between">
      {[0, 1, 2, 3].map((i) => (
        <Bar key={i} delay={i * 120} />
      ))}
    </View>
  );
}

function Bar({ delay }: { delay: number }) {
  const h = useSharedValue(4);
  useEffect(() => {
    h.set(
      withDelay(
        delay,
        withRepeat(withSequence(withTiming(18, { duration: 260 }), withTiming(4, { duration: 260 })), -1),
      ),
    );
  }, [h, delay]);
  const style = useAnimatedStyle(() => ({ height: h.value }));
  return <PlainAnimatedView style={[{ width: 3, borderRadius: 2, backgroundColor: colors.green }, style]} />;
}