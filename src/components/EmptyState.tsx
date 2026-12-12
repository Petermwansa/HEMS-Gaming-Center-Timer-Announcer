import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { Text, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { PlainAnimatedView } from '@/lib/interop';
import { colors, glow } from '@/lib/theme';

import { NeonButton } from './NeonButton';

export function EmptyState() {
  const float = useSharedValue(0);
  useEffect(() => {
    float.set(withRepeat(withTiming(1, { duration: 1600, easing: Easing.inOut(Easing.sin) }), -1, true));
  }, [float]);
  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: -10 * float.value }, { rotate: `${-6 + 12 * float.value}deg` }],
  }));

  return (
    <Animated.View entering={FadeIn.delay(200)} className="mt-16 items-center px-10">
      <PlainAnimatedView
        style={[
          {
            width: 120,
            height: 120,
            borderRadius: 60,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'rgba(57,255,136,0.08)',
            borderWidth: 1,
            borderColor: 'rgba(57,255,136,0.4)',
          },
          glow(colors.green, 30, 0.35),
          style,
        ]}>
        <Ionicons name="game-controller" size={56} color={colors.green} />
      </PlainAnimatedView>
      <Text className="mt-8 font-heading text-xl text-white">No sessions running</Text>
      <Text className="mb-8 mt-2 text-center text-base text-muted">
        Start a timer when a client pays. The app will call out their name when time is up.
      </Text>
      <View>
        <NeonButton title="START A SESSION" icon="add" filled onPress={() => router.push('/new')} />
      </View>
    </Animated.View>
  );
}