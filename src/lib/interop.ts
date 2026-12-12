import { cssInterop } from 'nativewind';
import { Text, View } from 'react-native';
import Animated from 'react-native-reanimated';

// NativeWind only styles components it knows about. Register Reanimated's
// animated components so `className` works on <Animated.View> etc.
cssInterop(Animated.View, { className: 'style' });
cssInterop(Animated.Text, { className: 'style' });
cssInterop(Animated.ScrollView, { className: 'style', contentContainerClassName: 'contentContainerStyle' });

// Plain Reanimated components that NativeWind does NOT wrap.
// Use these (with `style`, not `className`) when you combine normal styles
// with useAnimatedStyle, e.g. style={[styles.box, animatedStyle]}.
// On a phone, the NativeWind-wrapped Animated.View can drop the normal styles in that case.
export const PlainAnimatedView = Animated.createAnimatedComponent(View);
export const PlainAnimatedText = Animated.createAnimatedComponent(Text);