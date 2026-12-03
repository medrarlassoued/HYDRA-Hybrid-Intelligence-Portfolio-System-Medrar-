/**
 * LoadingOverlay — Full-screen overlay with pulsing agent pipeline animation
 */

import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Modal } from 'react-native';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withRepeat,
    withSequence,
    withTiming,
    withDelay,
    Easing,
} from 'react-native-reanimated';
import { Colors, Typography, Spacing } from '../../theme';

interface LoadingOverlayProps {
    visible: boolean;
    message?: string;
    agentName?: string;
}

const AGENT_EMOJIS = ['🌍', '🧠', '📊', '🛡️'];

export default function LoadingOverlay({
    visible,
    message = 'Processing...',
    agentName,
}: LoadingOverlayProps) {
    const scales = AGENT_EMOJIS.map(() => useSharedValue(0.8));
    const opacities = AGENT_EMOJIS.map(() => useSharedValue(0.3));

    useEffect(() => {
        if (visible) {
            scales.forEach((s, i) => {
                s.value = withRepeat(
                    withDelay(
                        i * 300,
                        withSequence(
                            withTiming(1.2, { duration: 500, easing: Easing.out(Easing.ease) }),
                            withTiming(0.8, { duration: 500, easing: Easing.in(Easing.ease) })
                        )
                    ),
                    -1
                );
                opacities[i].value = withRepeat(
                    withDelay(
                        i * 300,
                        withSequence(
                            withTiming(1, { duration: 500 }),
                            withTiming(0.3, { duration: 500 })
                        )
                    ),
                    -1
                );
            });
        }
    }, [visible]);

    if (!visible) return null;

    return (
        <Modal transparent animationType="fade" visible={visible}>
            <View style={styles.overlay}>
                <View style={styles.content}>
                    {/* Agent pipeline animation */}
                    <View style={styles.agentsRow}>
                        {AGENT_EMOJIS.map((emoji, i) => {
                            const animStyle = useAnimatedStyle(() => ({
                                transform: [{ scale: scales[i].value }],
                                opacity: opacities[i].value,
                            }));

                            return (
                                <React.Fragment key={i}>
                                    <Animated.View style={[styles.agentBubble, animStyle]}>
                                        <Text style={styles.emoji}>{emoji}</Text>
                                    </Animated.View>
                                    {i < AGENT_EMOJIS.length - 1 && (
                                        <View style={styles.connectorLine} />
                                    )}
                                </React.Fragment>
                            );
                        })}
                    </View>

                    <Text style={styles.message}>{message}</Text>
                    {agentName && (
                        <Text style={styles.agentLabel}>Running: {agentName}</Text>
                    )}
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(6, 13, 27, 0.94)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    content: {
        alignItems: 'center',
        paddingHorizontal: Spacing.xl,
    },
    agentsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: Spacing.xl,
    },
    agentBubble: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: Colors.dark.glass,
        borderWidth: 1,
        borderColor: Colors.dark.glassBorder,
        alignItems: 'center',
        justifyContent: 'center',
    },
    emoji: {
        fontSize: 24,
    },
    connectorLine: {
        width: 20,
        height: 2,
        backgroundColor: Colors.dark.glassBorder,
    },
    message: {
        ...Typography.headlineSmall,
        color: Colors.dark.text,
        textAlign: 'center',
        marginBottom: Spacing.sm,
    },
    agentLabel: {
        ...Typography.labelMedium,
        color: Colors.dark.primaryLight,
    },
});
