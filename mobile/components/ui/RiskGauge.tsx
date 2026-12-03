/**
 * RiskGauge — Semicircle SVG gauge showing risk score 0-1
 */

import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Path, Circle } from 'react-native-svg';
import Animated, {
    useSharedValue,
    useAnimatedProps,
    withTiming,
    Easing,
} from 'react-native-reanimated';
import { Colors, Typography, Spacing } from '../../theme';

const AnimatedPath = Animated.createAnimatedComponent(Path);

interface RiskGaugeProps {
    value: number; // 0-1
    size?: number;
    label?: string;
    riskType?: string;
}

function getRiskColor(value: number): string {
    if (value < 0.3) return Colors.dark.success;
    if (value < 0.6) return Colors.dark.warning;
    return Colors.dark.danger;
}

function getRiskLabel(value: number): string {
    if (value < 0.2) return 'Very Low';
    if (value < 0.4) return 'Low';
    if (value < 0.6) return 'Moderate';
    if (value < 0.8) return 'High';
    return 'Very High';
}

export default function RiskGauge({
    value,
    size = 180,
    label,
    riskType,
}: RiskGaugeProps) {
    const strokeWidth = 12;
    const radius = (size - strokeWidth) / 2;
    const cx = size / 2;
    const cy = size / 2;

    // Semicircle path (180 degrees, from left to right)
    const startAngle = Math.PI;
    const endAngle = 2 * Math.PI;
    const totalArc = Math.PI;

    // Background arc
    const bgStartX = cx + radius * Math.cos(startAngle);
    const bgStartY = cy + radius * Math.sin(startAngle);
    const bgEndX = cx + radius * Math.cos(endAngle);
    const bgEndY = cy + radius * Math.sin(endAngle);
    const bgPath = `M ${bgStartX} ${bgStartY} A ${radius} ${radius} 0 0 1 ${bgEndX} ${bgEndY}`;

    // Value arc
    const clampedValue = Math.max(0, Math.min(1, value));
    const valueAngle = startAngle + totalArc * clampedValue;
    const valEndX = cx + radius * Math.cos(valueAngle);
    const valEndY = cy + radius * Math.sin(valueAngle);
    const largeArc = clampedValue > 0.5 ? 1 : 0;
    const valuePath = `M ${bgStartX} ${bgStartY} A ${radius} ${radius} 0 ${largeArc} 1 ${valEndX} ${valEndY}`;

    const color = getRiskColor(clampedValue);
    const riskLabel = label || getRiskLabel(clampedValue);

    // Needle position
    const needleX = cx + (radius - 20) * Math.cos(valueAngle);
    const needleY = cy + (radius - 20) * Math.sin(valueAngle);

    return (
        <View style={[styles.container, { width: size, height: size * 0.6 }]}>
            <Svg width={size} height={size * 0.6} viewBox={`0 ${size * 0.2} ${size} ${size * 0.6}`}>
                {/* Background arc */}
                <Path
                    d={bgPath}
                    fill="none"
                    stroke={Colors.dark.glass}
                    strokeWidth={strokeWidth}
                    strokeLinecap="round"
                />
                {/* Value arc */}
                {clampedValue > 0.01 && (
                    <Path
                        d={valuePath}
                        fill="none"
                        stroke={color}
                        strokeWidth={strokeWidth}
                        strokeLinecap="round"
                    />
                )}
                {/* Needle dot */}
                <Circle cx={needleX} cy={needleY} r={6} fill={color} />
                <Circle cx={needleX} cy={needleY} r={3} fill="#FFF" />
            </Svg>

            {/* Center labels */}
            <View style={[styles.centerLabel, { top: size * 0.25 }]}>
                <Text style={[styles.value, { color }]}>
                    {(clampedValue * 100).toFixed(0)}%
                </Text>
                <Text style={styles.label}>{riskLabel}</Text>
                {riskType && <Text style={styles.riskType}>{riskType}</Text>}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
    },
    centerLabel: {
        position: 'absolute',
        alignItems: 'center',
    },
    value: {
        ...Typography.headlineLarge,
        fontWeight: '800',
    },
    label: {
        ...Typography.labelMedium,
        color: Colors.dark.textSecondary,
        marginTop: 2,
    },
    riskType: {
        ...Typography.bodySmall,
        color: Colors.dark.textTertiary,
        marginTop: 2,
    },
});
