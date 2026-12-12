import { cssInterop } from 'nativewind';
import Animated from 'react-native-reanimated';

// NativeWind only styles components it knows about. Register Reanimated's
// animated components so `className` works on <Animated.View> etc.
cssInterop(Animated.View, { className: 'style' });
cssInterop(Animated.Text, { className: 'style' });
cssInterop(Animated.ScrollView, { className: 'style', contentContainerClassName: 'contentContainerStyle' });