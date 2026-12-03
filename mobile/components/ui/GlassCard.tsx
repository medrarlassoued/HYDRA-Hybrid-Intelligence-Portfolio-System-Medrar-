/**
 * GlassCard — HYDRA frosted glass card
 * Deep navy glass with gold edge glow — the signature HYDRA look.
 */

import React, { ReactNode } from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { BorderRadius, Spacing } from '../../theme';
import { Colors } from '../../theme/colors';

interface GlassCardProps {
    children: ReactNode;
    style?: ViewStyle;
    intensity?: number;
    gradient?: boolean;
    padding?: number;
    borderColor?: string;
}

export default function GlassCard({
    children,
    style,
    intensity = 20,
    gradient = true,
    padding = Spacing.lg,
    borderColor,
}: GlassCardProps) {
    return (
        <View style={[styles.wrapper, style]}>
            {gradient && (
                <LinearGradient
                    colors={[
                        borderColor || 'rgba(197,165,90,0.25)',
                        'rgba(197,165,90,0.08)',
                        'rgba(11,20,38,0.4)',
                    ]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.gradientBorder}
                />
            )}
            <View style={[styles.inner, { padding }]}>
                <View style={StyleSheet.absoluteFill}>
                    <BlurView
                        intensity={intensity}
                        tint="dark"
                        style={StyleSheet.absoluteFill}
                    />
                </View>
                <View style={styles.content}>{children}</View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    wrapper: {
        borderRadius: BorderRadius.lg,
        overflow: 'hidden',
    },
    gradientBorder: {
        ...StyleSheet.absoluteFillObject,
        borderRadius: BorderRadius.lg,
    },
    inner: {
        margin: 1,
        borderRadius: BorderRadius.lg - 1,
        backgroundColor: Colors.dark.glass,
        overflow: 'hidden',
    },
    content: {
        position: 'relative',
        zIndex: 1,
    },
});
