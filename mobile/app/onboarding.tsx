/**
 * Onboarding — 3-page animated feature walkthrough
 */

import React, { useRef, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Dimensions,
    FlatList,
    ViewToken,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withSpring,
    interpolate,
    Extrapolation,
    useAnimatedScrollHandler,
    SharedValue,
} from 'react-native-reanimated';
import AnimatedButton from '../components/ui/AnimatedButton';
import { Colors, Typography, Spacing, BorderRadius } from '../theme';

const { width } = Dimensions.get('window');

const slides = [
    {
        emoji: '🐉',
        title: '5 AI Agents\nWorking For You',
        description:
            'HYDRA deploys Macro Intelligence, Behavioral Profiling, Quantitative Optimization, Risk Oversight, and News Intelligence — a hedge-fund-grade pipeline in your pocket.',
        gradient: [Colors.dark.primary, Colors.dark.primaryDark] as const,
    },
    {
        emoji: '📊',
        title: 'Connected to\nBinance',
        description:
            'Link your Binance account for real-time portfolio tracking. HYDRA analyzes your positions and the global market to optimize your allocation.',
        gradient: [Colors.dark.accent, '#009624'] as const,
    },
    {
        emoji: '🛡️',
        title: 'Institutional-Grade\nIntelligence',
        description:
            'Built with government-level risk management. The HYDRA Risk Agent acts as your personal Chief Risk Officer, auditing every recommendation.',
        gradient: ['#1A2D54', '#0B1426'] as const,
    },
];

export default function OnboardingScreen() {
    const router = useRouter();
    const scrollX = useSharedValue(0);
    const [currentIndex, setCurrentIndex] = useState(0);

    const scrollHandler = useAnimatedScrollHandler({
        onScroll: (event) => {
            scrollX.value = event.contentOffset.x;
        },
    });

    const onViewableItemsChanged = useRef(
        ({ viewableItems }: { viewableItems: ViewToken[] }) => {
            if (viewableItems.length > 0 && viewableItems[0].index != null) {
                setCurrentIndex(viewableItems[0].index);
            }
        }
    ).current;

    return (
        <LinearGradient
            colors={[Colors.dark.background, '#0B1426', Colors.dark.background]}
            style={styles.container}
        >
            <Animated.FlatList
                data={slides}
                keyExtractor={(_, i) => String(i)}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                onScroll={scrollHandler}
                scrollEventThrottle={16}
                onViewableItemsChanged={onViewableItemsChanged}
                viewabilityConfig={{ viewAreaCoveragePercentThreshold: 50 }}
                renderItem={({ item, index }) => (
                    <SlideItem item={item} index={index} scrollX={scrollX} />
                )}
            />

            {/* Dots */}
            <View style={styles.dotsRow}>
                {slides.map((_, i) => (
                    <DotIndicator key={i} index={i} scrollX={scrollX} />
                ))}
            </View>

            {/* Buttons */}
            <View style={styles.buttons}>
                {currentIndex < slides.length - 1 ? (
                    <AnimatedButton
                        title="Skip"
                        variant="ghost"
                        onPress={() => router.replace('/(auth)/login')}
                    />
                ) : (
                    <View style={{ width: 80 }} />
                )}

                <AnimatedButton
                    title={currentIndex === slides.length - 1 ? 'Get Started' : 'Next'}
                    variant="primary"
                    size="lg"
                    onPress={() => {
                        if (currentIndex === slides.length - 1) {
                            router.replace('/(auth)/login');
                        }
                    }}
                />
            </View>
        </LinearGradient>
    );
}

// ── Slide Item ──────────────────────────────────────────
function SlideItem({
    item,
    index,
    scrollX,
}: {
    item: (typeof slides)[0];
    index: number;
    scrollX: SharedValue<number>;
}) {
    const animatedStyle = useAnimatedStyle(() => {
        const inputRange = [(index - 1) * width, index * width, (index + 1) * width];
        const scale = interpolate(scrollX.value, inputRange, [0.8, 1, 0.8], Extrapolation.CLAMP);
        const opacity = interpolate(scrollX.value, inputRange, [0.4, 1, 0.4], Extrapolation.CLAMP);
        return { transform: [{ scale }], opacity };
    });

    return (
        <View style={styles.slide}>
            <Animated.View style={[styles.slideContent, animatedStyle]}>
                <View style={[styles.emojiWrap]}>
                    <LinearGradient
                        colors={item.gradient}
                        style={styles.emojiGradient}
                    >
                        <Text style={styles.emoji}>{item.emoji}</Text>
                    </LinearGradient>
                </View>
                <Text style={styles.slideTitle}>{item.title}</Text>
                <Text style={styles.slideDesc}>{item.description}</Text>
            </Animated.View>
        </View>
    );
}

// ── Dot Indicator ───────────────────────────────────────
function DotIndicator({
    index,
    scrollX,
}: {
    index: number;
    scrollX: SharedValue<number>;
}) {
    const animatedStyle = useAnimatedStyle(() => {
        const inputRange = [(index - 1) * width, index * width, (index + 1) * width];
        const dotWidth = interpolate(scrollX.value, inputRange, [8, 28, 8], Extrapolation.CLAMP);
        const opacity = interpolate(scrollX.value, inputRange, [0.3, 1, 0.3], Extrapolation.CLAMP);
        return { width: dotWidth, opacity };
    });

    return <Animated.View style={[styles.dot, animatedStyle]} />;
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    slide: {
        width,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: Spacing.xl,
    },
    slideContent: {
        alignItems: 'center',
        maxWidth: 340,
    },
    emojiWrap: {
        marginBottom: Spacing.xxl,
    },
    emojiGradient: {
        width: 120,
        height: 120,
        borderRadius: 32,
        alignItems: 'center',
        justifyContent: 'center',
    },
    emoji: {
        fontSize: 56,
    },
    slideTitle: {
        ...Typography.displayMedium,
        color: Colors.dark.text,
        textAlign: 'center',
        marginBottom: Spacing.md,
    },
    slideDesc: {
        ...Typography.bodyLarge,
        color: Colors.dark.textSecondary,
        textAlign: 'center',
        lineHeight: 24,
    },
    dotsRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
        paddingVertical: Spacing.lg,
    },
    dot: {
        height: 8,
        borderRadius: 4,
        backgroundColor: Colors.dark.primary,
    },
    buttons: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: Spacing.xl,
        paddingBottom: Spacing.xxl,
    },
});
