import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

// Placeholder: the real countdown screen comes in Step 7.
export default function TimerDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <View className="flex-1 items-center justify-center bg-bg">
      <Text className="font-heading text-2xl text-white">Countdown</Text>
      <Text className="mt-2 text-muted">Timer {id} – coming in Step 7</Text>
      <Pressable onPress={() => router.back()} className="mt-8 rounded-full bg-surface-2 px-6 py-3">
        <Text className="text-neon-orange">Go back</Text>
      </Pressable>
    </View>
  );
}