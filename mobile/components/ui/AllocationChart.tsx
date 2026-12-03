/**
 * AllocationChart — Animated donut chart for portfolio allocation
 */

import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';
import { Colors, Typography, Spacing } from '../../theme';
import type { AllocationItem } from '../../types/api';

interface AllocationChartProps {
    allocation: AllocationItem[];
    size?: number;
    strokeWidth?: number;
    showLegend?: boolean;
}

export default function AllocationChart({
    allocation,
    size = 200,
    strokeWidth = 22,
    showLegend = true,
}: AllocationChartProps) {
    const center = size / 2;
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;

    // Sort by weight descending
    const sorted = [...allocation].sort((a, b) => b.weight - a.weight);

    let cumulativeOffset = 0;

    return (
        <View style={styles.container}>
            <View style={styles.chartWrap}>
                <Svg width={size} height={size}>
                    <G rotation="-90" origin={`${center}, ${center}`}>
                        {sorted.map((item, index) => {
                            const color = Colors.dark.chart[index % Colors.dark.chart.length];
                            const segmentLength = circumference * item.weight;
                            const gap = 4;
                            const offset = cumulativeOffset;
                            cumulativeOffset += segmentLength + gap;

                            return (
                                <Circle
                                    key={`${item.asset}-${index}`}
                                    cx={center}
                                    cy={center}
                                    r={radius}
                                    fill="none"
                                    stroke={color}
                                    strokeWidth={strokeWidth}
                                    strokeDasharray={`${segmentLength - gap} ${circumference - segmentLength + gap}`}
                                    strokeDashoffset={-offset}
                                    strokeLinecap="round"
                                />
                            );
                        })}
                    </G>
                </Svg>

                {/* Center value */}
                <View style={[styles.centerLabel, { width: size, height: size }]}>
                    <Text style={styles.centerTitle}>Total</Text>
                    <Text style={styles.centerValue}>
                        {sorted.length} Assets
                    </Text>
                </View>
            </View>

            {/* Legend */}
            {showLegend && (
                <View style={styles.legend}>
                    {sorted.map((item, index) => (
                        <View key={`${item.asset}-${index}`} style={styles.legendItem}>
                            <View
                                style={[
                                    styles.legendDot,
                                    { backgroundColor: Colors.dark.chart[index % Colors.dark.chart.length] },
                                ]}
                            />
                            <Text style={styles.legendLabel}>{item.asset}</Text>
                            <Text style={styles.legendValue}>
                                {(item.weight * 100).toFixed(1)}%
                            </Text>
                        </View>
                    ))}
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
    },
    chartWrap: {
        position: 'relative',
        alignItems: 'center',
        justifyContent: 'center',
    },
    centerLabel: {
        position: 'absolute',
        alignItems: 'center',
        justifyContent: 'center',
    },
    centerTitle: {
        ...Typography.labelSmall,
        color: Colors.dark.textSecondary,
    },
    centerValue: {
        ...Typography.headlineSmall,
        color: Colors.dark.text,
    },
    legend: {
        marginTop: Spacing.lg,
        width: '100%',
    },
    legendItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 6,
    },
    legendDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        marginRight: Spacing.sm,
    },
    legendLabel: {
        ...Typography.bodyMedium,
        color: Colors.dark.text,
        flex: 1,
    },
    legendValue: {
        ...Typography.labelLarge,
        color: Colors.dark.accent,
    },
});
