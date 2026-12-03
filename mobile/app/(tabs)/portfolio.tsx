/**
 * Portfolio Screen — Binance positions & balances
 */

import React, { useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    RefreshControl,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import GlassCard from '../../components/ui/GlassCard';
import AnimatedButton from '../../components/ui/AnimatedButton';
import { useAuth } from '../../contexts/AuthContext';
import { portfolioService } from '../../services/portfolioService';
import { Colors, Typography, Spacing, Layout, BorderRadius } from '../../theme';
import type { PortfolioValue } from '../../types/api';

export default function PortfolioScreen() {
    const router = useRouter();
    const { user } = useAuth();
    const [portfolio, setPortfolio] = useState<PortfolioValue | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchData = useCallback(async () => {
        if (!user?.binance_connected) {
            setLoading(false);
            return;
        }
        try {
            const data = await portfolioService.getBalances();
            setPortfolio(data);
        } catch (err) {
            setPortfolio(null);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [user]);

    useFocusEffect(
        useCallback(() => {
            fetchData();
        }, [fetchData])
    );

    if (!user?.binance_connected) {
        return (
            <View style={styles.container}>
                <LinearGradient
                    colors={[Colors.dark.primary + '20', Colors.dark.background]}
                    style={styles.headerGradient}
                />
                <View style={styles.centered}>
                    <Text style={styles.emptyEmoji}>🔗</Text>
                    <Text style={styles.emptyTitle}>Connect Binance</Text>
                    <Text style={styles.emptyDesc}>
                        Link your Binance account to see your real portfolio positions and enable AI-powered rebalancing.
                    </Text>
                    <AnimatedButton
                        title="Connect Binance Account"
                        variant="primary"
                        size="lg"
                        icon={<Ionicons name="link" size={18} color="#FFF" />}
                        onPress={() => router.push('/connect-binance')}
                        style={{ marginTop: Spacing.xl }}
                    />
                </View>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <LinearGradient
                colors={[Colors.dark.accent + '20', Colors.dark.background]}
                style={styles.headerGradient}
            />
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchData(); }} tintColor={Colors.dark.accent} />
                }
                showsVerticalScrollIndicator={false}
            >
                {/* Header */}
                <Text style={styles.screenTitle}>Portfolio</Text>

                {/* Total Value */}
                <GlassCard style={styles.totalCard} borderColor={Colors.dark.primary}>
                    <Text style={styles.totalLabel}>TOTAL PORTFOLIO VALUE</Text>
                    <Text style={styles.totalValue}>
                        ${portfolio?.total_value_usdt?.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) || '0.00'}
                    </Text>
                    <Text style={styles.totalSubtext}>USDT equivalent</Text>
                </GlassCard>

                {/* Assets */}
                <Text style={styles.sectionTitle}>
                    Assets ({portfolio?.assets?.length || 0})
                </Text>

                {portfolio?.assets?.map((asset, index) => (
                    <GlassCard key={asset.asset} style={styles.assetCard} gradient={false} padding={Spacing.md}>
                        <View style={styles.assetRow}>
                            <View style={[styles.assetIcon, { backgroundColor: Colors.dark.chart[index % Colors.dark.chart.length] + '20' }]}>
                                <Text style={styles.assetEmoji}>
                                    {asset.asset === 'BTC' ? '₿' : asset.asset === 'ETH' ? 'Ξ' : asset.asset.charAt(0)}
                                </Text>
                            </View>
                            <View style={styles.assetInfo}>
                                <Text style={styles.assetName}>{asset.asset}</Text>
                                <Text style={styles.assetWeight}>
                                    {(asset.weight * 100).toFixed(1)}% of portfolio
                                </Text>
                            </View>
                            <View style={styles.assetValues}>
                                <Text style={styles.assetUsd}>
                                    ${asset.usd_value?.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </Text>
                                <Text style={styles.assetQty}>
                                    {asset.free?.toFixed(6)}
                                </Text>
                            </View>
                        </View>
                    </GlassCard>
                ))}

                {(!portfolio?.assets || portfolio.assets.length === 0) && !loading && (
                    <GlassCard style={styles.noAssets} gradient={false}>
                        <Text style={styles.noAssetsText}>No assets found in your Binance account</Text>
                    </GlassCard>
                )}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.dark.background },
    headerGradient: { position: 'absolute', top: 0, left: 0, right: 0, height: 200 },
    centered: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: Spacing.xl },
    scrollContent: { paddingHorizontal: Layout.screenPadding, paddingTop: 60, paddingBottom: 100 },
    screenTitle: { ...Typography.displayMedium, color: Colors.dark.text, marginBottom: Spacing.lg },
    emptyEmoji: { fontSize: 56, marginBottom: Spacing.md },
    emptyTitle: { ...Typography.headlineLarge, color: Colors.dark.text, marginBottom: Spacing.sm },
    emptyDesc: { ...Typography.bodyMedium, color: Colors.dark.textSecondary, textAlign: 'center', lineHeight: 22 },
    totalCard: { marginBottom: Spacing.xl, alignItems: 'center' },
    totalLabel: { ...Typography.labelSmall, color: Colors.dark.textSecondary, marginBottom: Spacing.xs },
    totalValue: { ...Typography.numberLarge, color: Colors.dark.text, marginBottom: 4 },
    totalSubtext: { ...Typography.bodySmall, color: Colors.dark.textTertiary },
    sectionTitle: { ...Typography.headlineSmall, color: Colors.dark.text, marginBottom: Spacing.md },
    assetCard: { marginBottom: Spacing.sm },
    assetRow: { flexDirection: 'row', alignItems: 'center' },
    assetIcon: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: Spacing.md },
    assetEmoji: { fontSize: 18, fontWeight: '700', color: Colors.dark.text },
    assetInfo: { flex: 1 },
    assetName: { ...Typography.labelLarge, color: Colors.dark.text },
    assetWeight: { ...Typography.bodySmall, color: Colors.dark.textSecondary },
    assetValues: { alignItems: 'flex-end' },
    assetUsd: { ...Typography.number, color: Colors.dark.text, fontSize: 15 },
    assetQty: { ...Typography.bodySmall, color: Colors.dark.textTertiary },
    noAssets: { paddingVertical: Spacing.xl },
    noAssetsText: { ...Typography.bodyMedium, color: Colors.dark.textSecondary, textAlign: 'center' },
});
