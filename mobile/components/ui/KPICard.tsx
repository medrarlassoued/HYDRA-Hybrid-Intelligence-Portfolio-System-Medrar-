/**
 * KPICard — Key Performance Indicator display card
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import GlassCard from './GlassCard';
import { Colors, Typography, Spacing } from '../../theme';

interface KPICardProps {
    title: string;
    value: string;
    subtitle?: string;
    icon?: keyof typeof Ionicons.glyphMap;
    iconColor?: string;
    trend?: 'up' | 'down' | 'neutral';
    trendValue?: string;
}

export default function KPICard({
    title,
    value,
    subtitle,
    icon,
    iconColor = Colors.dark.accent,
    trend,
    trendValue,
}: KPICardProps) {
    const trendColor =
        trend === 'up'
            ? Colors.dark.success
            : trend === 'down'
                ? Colors.dark.danger
                : Colors.dark.textSecondary;

    const trendIcon =
        trend === 'up' ? 'trending-up' : trend === 'down' ? 'trending-down' : 'remove';

    return (
        <GlassCard style={styles.card} padding={Spacing.md}>
            <View style={styles.header}>
                {icon && (
                    <View style={[styles.iconWrap, { backgroundColor: `${iconColor}20` }]}>
                        <Ionicons name={icon} size={18} color={iconColor} />
                    </View>
                )}
                <Text style={styles.title} numberOfLines={1}>
                    {title}
                </Text>
            </View>

            <Text style={styles.value}>{value}</Text>

            {(subtitle || trendValue) && (
                <View style={styles.footer}>
                    {trendValue && trend && (
                        <View style={styles.trendRow}>
                            <Ionicons name={trendIcon} size={14} color={trendColor} />
                            <Text style={[styles.trendText, { color: trendColor }]}>
                                {trendValue}
                            </Text>
                        </View>
                    )}
                    {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
                </View>
            )}
        </GlassCard>
    );
}

const styles = StyleSheet.create({
    card: {
        flex: 1,
        minWidth: 140,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: Spacing.sm,
    },
    iconWrap: {
        width: 30,
        height: 30,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: Spacing.sm,
    },
    title: {
        ...Typography.labelMedium,
        color: Colors.dark.textSecondary,
        flex: 1,
    },
    value: {
        ...Typography.headlineLarge,
        color: Colors.dark.text,
        marginBottom: 4,
    },
    footer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
    },
    trendRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 2,
    },
    trendText: {
        ...Typography.labelSmall,
    },
    subtitle: {
        ...Typography.bodySmall,
        color: Colors.dark.textTertiary,
    },
});
