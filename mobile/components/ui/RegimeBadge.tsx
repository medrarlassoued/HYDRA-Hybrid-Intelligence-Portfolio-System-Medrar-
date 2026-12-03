/**
 * RegimeBadge — Market regime indicator with pulse animation
 */

import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withRepeat,
    withTiming,
    Easing,
} from 'react-native-reanimated';
import { Colors, Typography, BorderRadius, Spacing } from '../../theme';

interface RegimeBadgeProps {
    regime: string;
    confidence?: number;
    size?: 'sm' | 'md' | 'lg';
}

function getRegimeInfo(regime: string) {
    const r = regime.toLowerCase();
    if (r.includes('bull')) {
        return { color: Colors.dark.regime.bullish, emoji: '📈', label: 'Bullish' };
    }
    if (r.includes('bear')) {
        return { color: Colors.dark.regime.bearish, emoji: '📉', label: 'Bearish' };
    }
    if (r.includes('high') && r.includes('vol')) {
        return { color: Colors.dark.regime.highVol, emoji: '⚡', label: 'High Volatility' };
    }
    if (r.includes('low') && r.includes('vol')) {
        return { color: Colors.dark.regime.lowVol, emoji: '🌊', label: 'Low Volatility' };
    }
    return { color: Colors.dark.warning, emoji: '⚖️', label: 'Sideways' };
}

export default function RegimeBadge({ regime, confidence, size = 'md' }: RegimeBadgeProps) {
    const pulseOpacity = useSharedValue(0.6);

    useEffect(() => {
        pulseOpacity.value = withRepeat(
            withTiming(1, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
            -1,
            true
        );
    }, []);

    const pulseStyle = useAnimatedStyle(() => ({
        opacity: pulseOpacity.value,
    }));

    const info = getRegimeInfo(regime);
    const sizeStyles = sizeDefs[size];

    return (
        <View style={[styles.container, sizeStyles.container]}>
            <Animated.View
                style={[
                    styles.glow,
                    { backgroundColor: info.color },
                    sizeStyles.glow,
                    pulseStyle,
                ]}
            />
            <View style={[styles.dot, { backgroundColor: info.color }]} />
            <Text style={[styles.label, sizeStyles.label]}>{info.emoji} {info.label}</Text>
            {confidence !== undefined && (
                <Text style={styles.confidence}>{Math.round(confidence * 100)}%</Text>
            )}
        </View>
    );
}

const sizeDefs = {
    sm: {
        container: { paddingVertical: 4, paddingHorizontal: 10 },
        glow: { width: 40, height: 40 },
        label: { fontSize: 11 },
    },
    md: {
        container: { paddingVertical: 6, paddingHorizontal: 14 },
        glow: { width: 60, height: 60 },
        label: { fontSize: 13 },
    },
    lg: {
        container: { paddingVertical: 10, paddingHorizontal: 20 },
        glow: { width: 80, height: 80 },
        label: { fontSize: 16 },
    },
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.dark.glass,
        borderRadius: BorderRadius.full,
        borderWidth: 1,
        borderColor: Colors.dark.glassBorder,
        overflow: 'hidden',
        alignSelf: 'flex-start',
    },
    glow: {
        position: 'absolute',
        left: -20,
        borderRadius: 50,
        opacity: 0.3,
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        marginRight: Spacing.sm,
    },
    label: {
        color: Colors.dark.text,
        fontWeight: '600',
    },
    confidence: {
        ...Typography.labelSmall,
        color: Colors.dark.textSecondary,
        marginLeft: Spacing.sm,
    },
});
