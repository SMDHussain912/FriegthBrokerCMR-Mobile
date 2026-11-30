import {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withDelay,
  Easing,
} from 'react-native-reanimated';
import { useCallback, useEffect } from 'react';
import type { ViewStyle } from 'react-native';

export const animationPresets = {
  buttonPress: { scale: 0.96, duration: 80, easing: Easing.out(Easing.cubic) },
  buttonRelease: { scale: 1, duration: 120, easing: Easing.out(Easing.cubic) },
  cardPress: { scale: 0.98, translateY: -2, duration: 100, easing: Easing.out(Easing.quad) },
  cardRelease: { scale: 1, translateY: 0, duration: 200, easing: Easing.out(Easing.quad) },
  pageEnter: { opacity: 1, translateX: 0, duration: 300, easing: Easing.out(Easing.cubic) },
  pageExit: { opacity: 0, translateX: -20, duration: 200, easing: Easing.in(Easing.cubic) },
  pageEnterFromRight: { opacity: 1, translateX: 0, duration: 300, easing: Easing.out(Easing.cubic) },
  pageExitToRight: { opacity: 0, translateX: 20, duration: 200, easing: Easing.in(Easing.cubic) },
  modalEnter: { opacity: 1, translateY: 0, scale: 1, duration: 350, easing: Easing.out(Easing.cubic) },
  modalExit: { opacity: 0, translateY: 50, scale: 0.95, duration: 250, easing: Easing.in(Easing.cubic) },
  backdropEnter: { opacity: 0.5, duration: 200 },
  backdropExit: { opacity: 0, duration: 200 },
  toastEnter: { opacity: 1, translateY: 0, translateX: 0, duration: 300, easing: Easing.out(Easing.back(1.5)) },
  toastExit: { opacity: 0, translateY: -100, duration: 200, easing: Easing.in(Easing.cubic) },
  itemEnter: { opacity: 1, translateX: 0, scale: 1, duration: 400, easing: Easing.out(Easing.cubic) },
  itemExit: { opacity: 0, translateX: -50, height: 0, duration: 300, easing: Easing.in(Easing.cubic) },
  itemReorder: { duration: 300, easing: Easing.out(Easing.cubic) },
  pullRefresh: { rotate: '360deg', duration: 1000, easing: Easing.linear },
  badgePulse: { scale: [1, 1.1, 1], duration: 1000, easing: Easing.inOut(Easing.quad) },
  badgeColorMorph: { duration: 300, easing: Easing.out(Easing.cubic) },
  shimmer: { translateX: ['-100%', '100%'], duration: 1500, easing: Easing.linear },
  numberCount: { duration: 800, easing: Easing.out(Easing.quad) },
  progressRing: { strokeDashoffset: [251, 0], duration: 1000, easing: Easing.out(Easing.cubic) },
} as const;

export function useButtonPress() {
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle<ViewStyle>(() => ({
    transform: [{ scale: scale.value }],
  }));
  const onPressIn = useCallback(() => {
    scale.value = withSpring(0.96, { damping: 15, stiffness: 150 });
  }, [scale]);
  const onPressOut = useCallback(() => {
    scale.value = withSpring(1, { damping: 15, stiffness: 150 });
  }, [scale]);
  return { animatedStyle, onPressIn, onPressOut };
}

export function useCardPress() {
  const scale = useSharedValue(1);
  const translateY = useSharedValue(0);
  const animatedStyle = useAnimatedStyle<ViewStyle>(() => ({
    transform: [{ scale: scale.value }, { translateY: translateY.value }],
  }));
  const onPressIn = useCallback(() => {
    scale.value = withSpring(0.98, { damping: 15, stiffness: 150 });
    translateY.value = withSpring(-2, { damping: 15, stiffness: 150 });
  }, [scale, translateY]);
  const onPressOut = useCallback(() => {
    scale.value = withSpring(1, { damping: 15, stiffness: 150 });
    translateY.value = withSpring(0, { damping: 15, stiffness: 150 });
  }, [scale, translateY]);
  return { animatedStyle, onPressIn, onPressOut };
}

export function useFadeIn(delay = 0, duration = 300) {
  const opacity = useSharedValue(0);
  const animatedStyle = useAnimatedStyle<ViewStyle>(() => ({ opacity: opacity.value }));
  useEffect(() => {
    opacity.value = withDelay(
      delay,
      withTiming(1, { duration, easing: Easing.out(Easing.cubic) })
    );
  }, [delay, duration, opacity]);
  return animatedStyle;
}

export function useSlideIn(direction: 'up' | 'down' | 'left' | 'right' = 'up', delay = 0, duration = 300) {
  const translateX = useSharedValue(direction === 'left' ? 50 : direction === 'right' ? -50 : 0);
  const translateY = useSharedValue(direction === 'up' ? 50 : direction === 'down' ? -50 : 0);
  const opacity = useSharedValue(0);
  const animatedStyle = useAnimatedStyle<ViewStyle>(() => ({
    transform: [{ translateX: translateX.value }, { translateY: translateY.value }],
    opacity: opacity.value,
  }));
  useEffect(() => {
    opacity.value = withDelay(delay, withTiming(1, { duration, easing: Easing.out(Easing.cubic) }));
    translateX.value = withDelay(delay, withTiming(0, { duration, easing: Easing.out(Easing.cubic) }));
    translateY.value = withDelay(delay, withTiming(0, { duration, easing: Easing.out(Easing.cubic) }));
  }, [delay, duration, opacity, translateX, translateY]);
  return animatedStyle;
}

export function useScaleIn(delay = 0, duration = 300) {
  const scale = useSharedValue(0.9);
  const opacity = useSharedValue(0);
  const animatedStyle = useAnimatedStyle<ViewStyle>(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));
  useEffect(() => {
    scale.value = withDelay(delay, withSpring(1, { damping: 15, stiffness: 150 }));
    opacity.value = withDelay(delay, withTiming(1, { duration, easing: Easing.out(Easing.cubic) }));
  }, [delay, duration, opacity, scale]);
  return animatedStyle;
}

export function useStaggeredList(_itemCount: number, _baseDelay = 50, _itemDelay = 50) {
  return [] as ViewStyle[];
}

export function usePullToRefresh(onRefresh: () => Promise<void>) {
  const progress = useSharedValue(0);
  const rotate = useSharedValue(0);
  const isRefreshing = useSharedValue(false);
  const animatedStyle = useAnimatedStyle<ViewStyle>(() => ({
    transform: [{ rotate: `${rotate.value}deg` }],
    opacity: progress.value,
    height: progress.value * 60,
  }));
  const onScroll = useCallback(
    (event: { nativeEvent: { contentOffset: { y: number } } }) => {
      const offset = event.nativeEvent.contentOffset.y;
      if (offset < 0 && !isRefreshing.value) {
        progress.value = Math.min(-offset / 80, 1);
        rotate.value = withTiming(progress.value * 360, { duration: 0 });
      }
    },
    [isRefreshing, progress, rotate]
  );
  const onRelease = useCallback(async () => {
    if (progress.value >= 1 && !isRefreshing.value) {
      isRefreshing.value = true;
      rotate.value = withTiming(360, { duration: 1000, easing: Easing.linear });
      await onRefresh();
      isRefreshing.value = false;
      progress.value = withTiming(0, { duration: 300 });
      rotate.value = withTiming(0, { duration: 300 });
    } else {
      progress.value = withTiming(0, { duration: 300 });
      rotate.value = withTiming(0, { duration: 300 });
    }
  }, [isRefreshing, onRefresh, progress, rotate]);
  return { animatedStyle, onScroll, onRelease, isRefreshing };
}

export function useShimmer() {
  const translateX = useSharedValue(-150);
  const animatedStyle = useAnimatedStyle<ViewStyle>(() => ({
    transform: [{ translateX: translateX.value }],
  }));
  useEffect(() => {
    translateX.value = withTiming(150, { duration: 1500, easing: Easing.linear });
  }, [translateX]);
  return animatedStyle;
}

export function useNumberCount(endValue: number, duration = 800) {
  const value = useSharedValue(0);
  const animatedStyle = useAnimatedStyle<ViewStyle>(() => ({}));
  const start = useCallback(() => {
    value.value = withTiming(endValue, { duration, easing: Easing.out(Easing.quad) });
  }, [duration, endValue, value]);
  return { value, animatedStyle, start };
}

export function useProgressRing(_progress: number, size = 48, strokeWidth = 4) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = useSharedValue(circumference);
  const setProgress = useCallback(
    (p: number) => {
      const clamped = Math.max(0, Math.min(1, p));
      strokeDashoffset.value = withTiming(circumference * (1 - clamped), {
        duration: 800,
        easing: Easing.out(Easing.cubic),
      });
    },
    [circumference, strokeDashoffset]
  );
  return { strokeDashoffset, setProgress, circumference, radius, strokeWidth };
}

export function useHapticFeedback() {
  const trigger = useCallback((_type = 'light') => {}, []);
  return { trigger };
}

export function useSpringValue(
  initialValue: number,
  config?: { damping?: number; stiffness?: number; mass?: number }
) {
  const value = useSharedValue(initialValue);
  const setValue = useCallback(
    (newValue: number) => {
      value.value = withSpring(newValue, {
        damping: config?.damping ?? 15,
        stiffness: config?.stiffness ?? 150,
        mass: config?.mass ?? 1,
      });
    },
    [config, value]
  );
  return { value, setValue };
}

export function useTimingValue(
  initialValue: number,
  duration = 300,
  easing = Easing.out(Easing.cubic)
) {
  const value = useSharedValue(initialValue);
  const setValue = useCallback(
    (newValue: number) => {
      value.value = withTiming(newValue, { duration, easing });
    },
    [duration, easing, value]
  );
  return { value, setValue };
}

export function useAnimatedValue<T>(initialValue: T) {
  const value = useSharedValue(initialValue);
  const setValue = useCallback(
    (newValue: T) => {
      value.value = newValue;
    },
    [value]
  );
  return { value, setValue };
}
