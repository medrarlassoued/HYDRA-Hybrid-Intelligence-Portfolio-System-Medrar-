/**
 * Rebalance Screen — Auto-rebalance confirmation + execution
 * Shows current vs recommended allocation and calculates required trades.
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as LocalAuthentication from 'expo-local-authentication';
import * as Haptics from 'expo-haptics';
import GlassCard from '../components/ui/GlassCard';
import AnimatedButton from '../components/ui/AnimatedButton';
import AssetRow from '../components/ui/AssetRow';
import Header from '../components/ui/Header';
import { portfolioService } from '../services/portfolioService';
import { dashboardService } from '../services/dashboardService';
import { Colors, Typography, Spacing, Layout, BorderRadius } from '../theme';
import type { AllocationItem, PortfolioValue } from '../types/api';

export default function RebalanceScreen() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [executing, setExecuting] = useState(false);
    const [currentPortfolio, setCurrentPortfolio] = useState<PortfolioValue | null>(null);
    const [recommendedAllocation, setRecommendedAllocation] = useState<AllocationItem[]>([]);
    const [tradePreview, setTradePreview] = useState<TradePreview[]>([]);

    interface TradePreview {
        asset: string;
        side: 'BUY' | 'SELL';
        currentWeight: number;
        targetWeight: number;
        weightDelta: number;
        estimatedUsd: number;
    }

    useEffect(() => {
        loadData();
    }, []);

    async function loadData() {
        try {
            const [portfolio, summary] = await Promise.all([
                portfolioService.getBalances(),
                dashboardService.getSummary(),
            ]);

            setCurrentPortfolio(portfolio);

            if (summary.allocation) {
                setRecommendedAllocation(summary.allocation);

                // Calculate trade previews
                const trades: TradePreview[] = [];
                const totalValue = portfolio.total_value_usdt || 0;

                for (const rec of summary.allocation) {
                    const current = portfolio.assets?.find(a => a.asset === rec.asset);
                    const currentWeight = current?.weight || 0;
                    const delta = rec.weight - currentWeight;

                    if (Math.abs(delta) > 0.01) {
                        trades.push({
                            asset: rec.asset,
                            side: delta > 0 ? 'BUY' : 'SELL',
                            currentWeight,
                            targetWeight: rec.weight,
                            weightDelta: delta,
                            estimatedUsd: Math.abs(delta) * totalValue,
                        });
                    }
                }

                setTradePreview(trades.sort((a, b) => Math.abs(b.weightDelta) - Math.abs(a.weightDelta)));
            }
        } catch (err) {
            Alert.alert('Error', 'Failed to load portfolio data');
        } finally {
            setLoading(false);
        }
    }

    async function executeRebalance() {
        // Biometric confirmation
        const hasHardware = await LocalAuthentication.hasHardwareAsync();
        if (hasHardware) {
            const authResult = await LocalAuthentication.authenticateAsync({
                promptMessage: 'Confirm Portfolio Rebalance',
                fallbackLabel: 'Use PIN',
            });
            if (!authResult.success) {
                Alert.alert('Cancelled', 'Biometric authentication failed');
                return;
            }
        }

        Alert.alert(
            '⚠️ Confirm Rebalance',
            `This will execute ${tradePreview.length} trades on your Binance account to match the AI recommendation.\n\nAre you absolutely sure?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Execute Trades',
                    style: 'destructive',
                    onPress: async () => {
                        setExecuting(true);
                        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
                        try {
                            // Call rebalance endpoint
                            const result = await portfolioService.rebalance();
                            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                            Alert.alert('✅ Rebalance Complete', 'Your portfolio has been rebalanced.', [
                                { text: 'Go to Dashboard', onPress: () => router.replace('/(tabs)/dashboard') },
                            ]);
                        } catch (err: any) {
                            Alert.alert('Error', err.response?.data?.detail || 'Rebalance failed');
                        } finally {
                            setExecuting(false);
                        }
                    },
                },
            ]
        );
    }

    const totalDelta = tradePreview.reduce((sum, t) => sum + t.estimatedUsd, 0);

    return (
        <View style={styles.container}>
            <LinearGradient
                colors={[Colors.dark.warning + '20', Colors.dark.background]}
                style={styles.headerGradient}
            />
            <Header title="Auto-Rebalance" subtitle="Match AI Recommendation" showBack />

            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                {/* Warning */}
                <GlassCard style={styles.warningCard} borderColor={Colors.dark.warning}>
                    <View style={styles.warningRow}>
                        <Ionicons name="warning" size={24} color={Colors.dark.warning} />
                        <Text style={styles.warningText}>
                            Rebalancing executes real trades on your Binance account.
                            Always verify before confirming.
                        </Text>
                    </View>
                </GlassCard>

                {/* Trade Preview */}
                <Text style={styles.sectionTitle}>Required Trades ({tradePreview.length})</Text>
                <Text style={styles.sectionSubtitle}>
                    Estimated total volume: ${totalDelta.toFixed(2)} USDT
                </Text>

                {tradePreview.map((trade) => (
                    <GlassCard key={trade.asset} style={styles.tradeCard} gradient={false} padding={Spacing.md}>
                        <View style={styles.tradeRow}>
                            <View style={[
                                styles.sideBadge,
                                { backgroundColor: trade.side === 'BUY' ? Colors.dark.success + '20' : Colors.dark.danger + '20' },
                            ]}>
                                <Text style={[
                                    styles.sideText,
                                    { color: trade.side === 'BUY' ? Colors.dark.success : Colors.dark.danger },
                                ]}>
                                    {trade.side}
                                </Text>
                            </View>
                            <View style={styles.tradeInfo}>
                                <Text style={styles.tradeAsset}>{trade.asset}</Text>
                                <Text style={styles.tradeWeight}>
                                    {(trade.currentWeight * 100).toFixed(1)}% → {(trade.targetWeight * 100).toFixed(1)}%
                                </Text>
                            </View>
                            <Text style={styles.tradeUsd}>
                                ~${trade.estimatedUsd.toFixed(2)}
                            </Text>
                        </View>
                    </GlassCard>
                ))}

                {tradePreview.length === 0 && !loading && (
                    <GlassCard style={styles.noTrades}>
                        <Text style={styles.noTradesText}>
                            ✅ Your portfolio is already aligned with the AI recommendation!
                        </Text>
                    </GlassCard>
                )}

                {/* Execute Button */}
                {tradePreview.length > 0 && (
                    <View style={styles.executeSection}>
                        <AnimatedButton
                            title="Execute Rebalance"
                            variant="primary"
                            size="lg"
                            fullWidth
                            loading={executing}
                            icon={<Ionicons name="swap-horizontal" size={20} color="#FFF" style={{ marginRight: 6 }} />}
                            onPress={executeRebalance}
                        />
                        <Text style={styles.disclaimer}>
                            🔒 Requires biometric confirmation. Trades are executed at market price.
                        </Text>
                    </View>
                )}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.dark.background },
    headerGradient: { position: 'absolute', top: 0, left: 0, right: 0, height: 200 },
    scrollContent: { paddingHorizontal: Layout.screenPadding, paddingBottom: 100 },
    warningCard: { marginBottom: Spacing.lg },
    warningRow: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.md },
    warningText: { ...Typography.bodyMedium, color: Colors.dark.warning, flex: 1, lineHeight: 20 },
    sectionTitle: { ...Typography.headlineSmall, color: Colors.dark.text, marginBottom: 4 },
    sectionSubtitle: { ...Typography.bodySmall, color: Colors.dark.textSecondary, marginBottom: Spacing.md },
    tradeCard: { marginBottom: Spacing.sm },
    tradeRow: { flexDirection: 'row', alignItems: 'center' },
    sideBadge: { paddingVertical: 4, paddingHorizontal: 10, borderRadius: 6, marginRight: Spacing.md },
    sideText: { ...Typography.labelMedium, fontWeight: '700' },
    tradeInfo: { flex: 1 },
    tradeAsset: { ...Typography.labelLarge, color: Colors.dark.text },
    tradeWeight: { ...Typography.bodySmall, color: Colors.dark.textSecondary },
    tradeUsd: { ...Typography.number, color: Colors.dark.text, fontSize: 14 },
    noTrades: { paddingVertical: Spacing.xl },
    noTradesText: { ...Typography.bodyMedium, color: Colors.dark.success, textAlign: 'center' },
    executeSection: { marginTop: Spacing.xl },
    disclaimer: { ...Typography.bodySmall, color: Colors.dark.textTertiary, textAlign: 'center', marginTop: Spacing.md, lineHeight: 18 },
});
