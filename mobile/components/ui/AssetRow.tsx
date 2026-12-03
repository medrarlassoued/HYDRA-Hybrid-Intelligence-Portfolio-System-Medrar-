/**
 * AssetRow — Binance asset row with icon, value, weight, and change
 */

import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius } from '../../theme';

interface AssetRowProps {
    asset: string;
    quantity: number;
    usdValue: number;
    weight: number;
    recommendedWeight?: number;
    change24h?: number;
    onPress?: () => void;
}

const ASSET_ICONS: Record<string, string> = {
    BTC: '₿', ETH: 'Ξ', BNB: '◆', SOL: '◎', USDT: '₮', USDC: '$',
    ADA: '₳', DOT: '●', AVAX: '▲', MATIC: '⬡', LINK: '⬢', UNI: '🦄',
};

export default function AssetRow({
    asset,
    quantity,
    usdValue,
    weight,
    recommendedWeight,
    change24h,
    onPress,
}: AssetRowProps) {
    const icon = ASSET_ICONS[asset] || asset.charAt(0);
    const hasWeightDiff = recommendedWeight !== undefined && Math.abs(weight - recommendedWeight) > 0.005;

    return (
        <Pressable style={styles.container} onPress={onPress}>
            {/* Icon */}
            <View style={[styles.icon, { backgroundColor: getAssetColor(asset) + '20' }]}>
                <Text style={[styles.iconText, { color: getAssetColor(asset) }]}>{icon}</Text>
            </View>

            {/* Info */}
            <View style={styles.info}>
                <Text style={styles.assetName}>{asset}</Text>
                <View style={styles.weightRow}>
                    <Text style={styles.weight}>{(weight * 100).toFixed(1)}%</Text>
                    {hasWeightDiff && (
                        <>
                            <Ionicons name="arrow-forward" size={10} color={Colors.dark.textTertiary} />
                            <Text style={[styles.weight, { color: Colors.dark.accent }]}>
                                {(recommendedWeight! * 100).toFixed(1)}%
                            </Text>
                        </>
                    )}
                </View>
            </View>

            {/* Values */}
            <View style={styles.values}>
                <Text style={styles.usdValue}>
                    ${usdValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </Text>
                <View style={styles.bottomRow}>
                    <Text style={styles.quantity}>
                        {quantity.toFixed(quantity < 1 ? 6 : 4)}
                    </Text>
                    {change24h !== undefined && (
                        <Text
                            style={[
                                styles.change,
                                { color: change24h >= 0 ? Colors.dark.success : Colors.dark.danger },
                            ]}
                        >
                            {change24h >= 0 ? '+' : ''}{change24h.toFixed(2)}%
                        </Text>
                    )}
                </View>
            </View>
        </Pressable>
    );
}

function getAssetColor(asset: string): string {
    const colorMap: Record<string, string> = {
        BTC: '#F7931A', ETH: '#627EEA', BNB: '#F3BA2F', SOL: '#00FFA3',
        USDT: '#26A17B', ADA: '#0033AD', DOT: '#E6007A', AVAX: '#E84142',
    };
    return colorMap[asset] || Colors.dark.chart[0];
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: Spacing.md,
        paddingHorizontal: Spacing.md,
        backgroundColor: Colors.dark.glass,
        borderRadius: BorderRadius.md,
        borderWidth: 1,
        borderColor: Colors.dark.glassBorder,
        marginBottom: Spacing.sm,
    },
    icon: {
        width: 42,
        height: 42,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: Spacing.md,
    },
    iconText: {
        fontSize: 18,
        fontWeight: '700',
    },
    info: {
        flex: 1,
    },
    assetName: {
        ...Typography.labelLarge,
        color: Colors.dark.text,
    },
    weightRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        marginTop: 2,
    },
    weight: {
        ...Typography.bodySmall,
        color: Colors.dark.textSecondary,
    },
    values: {
        alignItems: 'flex-end',
    },
    usdValue: {
        ...Typography.number,
        color: Colors.dark.text,
        fontSize: 14,
    },
    bottomRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginTop: 2,
    },
    quantity: {
        ...Typography.bodySmall,
        color: Colors.dark.textTertiary,
    },
    change: {
        ...Typography.labelSmall,
        fontSize: 10,
    },
});
