/**
 * AgentCard — Shows agent status during pipeline execution
 */

import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withTiming,
    withRepeat,
    withSequence,
    Easing,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import GlassCard from './GlassCard';
import { Colors, Typography, Spacing, BorderRadius } from '../../theme';

export type AgentStatus = 'pending' | 'running' | 'complete' | 'error';

interface AgentCardProps {
    name: string;
    description: string;
    agentNumber: number;
    status: AgentStatus;
    output?: string;
}

const agentIcons: Record<number, keyof typeof Ionicons.glyphMap> = {
    1: 'globe-outline',
    2: 'hardware-chip-outline',
    3: 'analytics-outline',
    4: 'shield-checkmark-outline',
    5: 'newspaper-outline',
};

const agentColors = [
    Colors.dark.primary,      // Gold — Agent 1
    Colors.dark.accent,       // Emerald — Agent 2
    '#4FC3F7',                // Frost blue — Agent 3
    Colors.dark.primaryLight, // Soft gold — Agent 4
    '#FF9F43',                // Orange — Agent 5
];

export default function AgentCard({
    name,
    description,
    agentNumber,
    status,
    output,
}: AgentCardProps) {
    const pulse = useSharedValue(0.5);
    const progress = useSharedValue(0);

    useEffect(() => {
        if (status === 'running') {
            pulse.value = withRepeat(
                withSequence(
                    withTiming(1, { duration: 600, easing: Easing.inOut(Easing.ease) }),
                    withTiming(0.5, { duration: 600, easing: Easing.inOut(Easing.ease) })
                ),
                -1
            );
            progress.value = withRepeat(
                withTiming(1, { duration: 2000, easing: Easing.linear }),
                -1
            );
        } else if (status === 'complete') {
            pulse.value = withTiming(1);
            progress.value = withTiming(1);
        }
    }, [status]);

    const pulseStyle = useAnimatedStyle(() => ({
        opacity: status === 'running' ? pulse.value : status === 'complete' ? 1 : 0.4,
    }));

    const progressStyle = useAnimatedStyle(() => ({
        width: `${progress.value * 100}%`,
    }));

    const color = agentColors[agentNumber - 1] || Colors.dark.primary;

    const statusIcon =
        status === 'complete'
            ? 'checkmark-circle'
            : status === 'error'
                ? 'close-circle'
                : status === 'running'
                    ? 'sync'
                    : 'ellipse-outline';

    const statusColor =
        status === 'complete'
            ? Colors.dark.success
            : status === 'error'
                ? Colors.dark.danger
                : status === 'running'
                    ? color
                    : Colors.dark.textTertiary;

    return (
        <Animated.View style={pulseStyle}>
            <GlassCard
                style={styles.card}
                borderColor={status === 'running' ? color : 'transparent'}
                padding={Spacing.md}
            >
                <View style={styles.header}>
                    <View style={[styles.iconWrap, { backgroundColor: `${color}20` }]}>
                        <Ionicons name={agentIcons[agentNumber] || 'cube-outline'} size={20} color={color} />
                    </View>
                    <View style={styles.headerText}>
                        <Text style={styles.agentName}>{name}</Text>
                        <Text style={styles.agentDesc}>{description}</Text>
                    </View>
                    <Ionicons name={statusIcon} size={22} color={statusColor} />
                </View>

                {/* Progress bar */}
                {status === 'running' && (
                    <View style={styles.progressTrack}>
                        <Animated.View
                            style={[styles.progressFill, { backgroundColor: color }, progressStyle]}
                        />
                    </View>
                )}

                {/* Output preview */}
                {output && status === 'complete' && (
                    <View style={styles.outputWrap}>
                        <Text style={styles.output} numberOfLines={2}>
                            {output}
                        </Text>
                    </View>
                )}
            </GlassCard>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    card: {
        marginBottom: Spacing.sm,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    iconWrap: {
        width: 40,
        height: 40,
        borderRadius: BorderRadius.md,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: Spacing.md,
    },
    headerText: {
        flex: 1,
    },
    agentName: {
        ...Typography.labelLarge,
        color: Colors.dark.text,
    },
    agentDesc: {
        ...Typography.bodySmall,
        color: Colors.dark.textSecondary,
    },
    progressTrack: {
        height: 3,
        backgroundColor: Colors.dark.glass,
        borderRadius: 2,
        marginTop: Spacing.sm,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        borderRadius: 2,
    },
    outputWrap: {
        marginTop: Spacing.sm,
        padding: Spacing.sm,
        backgroundColor: Colors.dark.glass,
        borderRadius: BorderRadius.sm,
    },
    output: {
        ...Typography.bodySmall,
        color: Colors.dark.textSecondary,
        fontFamily: 'monospace',
    },
});
