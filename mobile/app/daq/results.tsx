/**
 * DAQ Results Screen — Portfolio recommendation reveal
 */

import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import GlassCard from '../../components/ui/GlassCard';
import AnimatedButton from '../../components/ui/AnimatedButton';
import KPICard from '../../components/ui/KPICard';
import AllocationChart from '../../components/ui/AllocationChart';
import RegimeBadge from '../../components/ui/RegimeBadge';
import NewsIntelligenceWidget from '../../components/ui/NewsIntelligenceWidget';
import { Colors, Typography, Spacing, Layout } from '../../theme';
import type { PipelineResult } from '../../types/api';

export default function ResultsScreen() {
    const router = useRouter();
    const params = useLocalSearchParams();
    const result: PipelineResult = JSON.parse((params.result as string) || '{}');

    const a1 = result.agent1_output;
    const a2 = result.agent2_output;
    const a3 = result.agent5_output; // Agent 3 is now News Intelligence
    const a4 = result.agent3_output; // Agent 4 is now Portfolio Optimizer
    const a5 = result.agent4_output; // Agent 5 is now Risk Supervisor
    const allocation = result.final_portfolio || a4?.allocation || [];

    return (
        <View style={styles.container}>
            <LinearGradient
                colors={[Colors.dark.success + '20', Colors.dark.background]}
                style={styles.headerGradient}
            />
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                {/* Success Header */}
                <View style={styles.successHeader}>
                    <Text style={styles.successEmoji}>✅</Text>
                    <Text style={styles.successTitle}>Portfolio Ready</Text>
                    <Text style={styles.successDesc}>
                        All 5 agents have completed analysis
                    </Text>
                </View>

                {/* Market Regime */}
                {a1?.market_regime && (
                    <View style={styles.section}>
                        <Text style={styles.sectionLabel}>MARKET REGIME</Text>
                        <RegimeBadge
                            regime={a1.market_regime.primary_regime}
                            confidence={a1.market_regime.confidence}
                            size="lg"
                        />
                    </View>
                )}

                {/* Risk Profile */}
                {a2?.risk_classification && (
                    <GlassCard style={styles.profileCard} borderColor={Colors.dark.primaryLight}>
                        <Text style={styles.cardTitle}>Your Risk Profile</Text>
                        <View style={styles.profileGrid}>
                            <View style={styles.profileItem}>
                                <Text style={styles.profileValue}>{((a2.risk_classification.risk_score || 0) * 100).toFixed(0)}%</Text>
                                <Text style={styles.profileLabel}>Risk Score</Text>
                            </View>
                            <View style={styles.profileItem}>
                                <Text style={styles.profileValue}>{a2.risk_classification.emotional_stability || 'N/A'}</Text>
                                <Text style={styles.profileLabel}>Emotional Stability</Text>
                            </View>
                            <View style={styles.profileItem}>
                                <Text style={[styles.profileValue, { fontSize: 14 }]}>{a2.risk_classification.behavioral_type?.replace(/_/g, ' ') || 'N/A'}</Text>
                                <Text style={styles.profileLabel}>Behavioral Type</Text>
                            </View>
                        </View>
                    </GlassCard>
                )}

                {/* News Intelligence (Agent 3) */}
                {a3 && (
                    <View style={{ marginBottom: Spacing.xl }}>
                        <NewsIntelligenceWidget data={{
                            signal_type: (a3.market_signal?.signal_type as any) || 'neutral',
                            confidence: a3.market_signal?.confidence || 0,
                            narrative: a3.market_signal?.narrative || '',
                            primary_driver: a3.market_signal?.primary_driver || '',
                            events: a3.event_detection?.events_detected || [],
                            articles: a3.articles || [],
                            temporal_sentiment: a3.temporal_sentiment || {}
                        }} />
                    </View>
                )}

                {/* Allocation */}
                {allocation.length > 0 && (
                    <GlassCard style={styles.allocationCard}>
                        <Text style={styles.cardTitle}>Recommended Allocation</Text>
                        {a4?.strategy_rationale?.selected_strategy && (
                            <Text style={styles.strategyText}>
                                Strategy: {a4.strategy_rationale.selected_strategy}
                            </Text>
                        )}
                        <AllocationChart allocation={allocation} size={220} />
                    </GlassCard>
                )}

                {/* Metrics KPIs */}
                {a4?.portfolio_metrics && (
                    <View style={styles.section}>
                        <Text style={styles.sectionLabel}>PORTFOLIO METRICS</Text>
                        <View style={styles.kpiRow}>
                            <KPICard
                                title="Return"
                                value={`${((a4.portfolio_metrics.expected_annual_return || 0) * 100).toFixed(1)}%`}
                                icon="trending-up-outline"
                                iconColor={Colors.dark.success}
                            />
                            <KPICard
                                title="Volatility"
                                value={`${((a4.portfolio_metrics.annual_volatility || 0) * 100).toFixed(1)}%`}
                                icon="pulse-outline"
                                iconColor={Colors.dark.warning}
                            />
                        </View>
                        <View style={styles.kpiRow}>
                            <KPICard
                                title="Sharpe"
                                value={`${(a4.portfolio_metrics.sharpe_ratio || 0).toFixed(2)}`}
                                icon="diamond-outline"
                                iconColor={Colors.dark.accent}
                            />
                            <KPICard
                                title="CVaR 95"
                                value={`${((a4.portfolio_metrics.cvar_95 || 0) * 100).toFixed(1)}%`}
                                icon="shield-outline"
                                iconColor={Colors.dark.danger}
                            />
                        </View>
                    </View>
                )}

                {/* Monte Carlo */}
                {a4?.monte_carlo && (
                    <GlassCard style={styles.mcCard}>
                        <Text style={styles.cardTitle}>Monte Carlo Simulation</Text>
                        <Text style={styles.mcSubtitle}>10,000 scenario analysis</Text>
                        <View style={styles.mcGrid}>
                            <MCItem label="Median Return" value={`${((a4.monte_carlo.median_annual_return || 0) * 100).toFixed(1)}%`} color={Colors.dark.success} />
                            <MCItem label="Prob. of Loss" value={`${((a4.monte_carlo.probability_of_loss || 0) * 100).toFixed(1)}%`} color={Colors.dark.danger} />
                            <MCItem label="Worst Case 95" value={`${((a4.monte_carlo.worst_case_95 || 0) * 100).toFixed(1)}%`} color={Colors.dark.warning} />
                            <MCItem label="Max Drawdown" value={`${((a4.monte_carlo.median_max_drawdown || 0) * 100).toFixed(1)}%`} color={Colors.dark.danger} />
                        </View>
                    </GlassCard>
                )}

                {/* Risk Verdict */}
                {a5?.final_verdict && (
                    <GlassCard
                        style={styles.verdictCard}
                        borderColor={
                            a5.final_verdict.validation_status === 'approved' ? Colors.dark.success
                                : a5.final_verdict.validation_status === 'rejected' ? Colors.dark.danger
                                    : Colors.dark.warning
                        }
                    >
                        <View style={styles.verdictHeader}>
                            <Ionicons
                                name={a5.final_verdict.validation_status === 'approved' ? 'checkmark-circle' : 'warning'}
                                size={28}
                                color={a5.final_verdict.validation_status === 'approved' ? Colors.dark.success : Colors.dark.warning}
                            />
                            <View>
                                <Text style={styles.cardTitle}>Agent 5: Risk Verdict</Text>
                                <Text style={styles.verdictStatus}>
                                    {a5.final_verdict.validation_status?.replace(/_/g, ' ').toUpperCase()}
                                </Text>
                            </View>
                        </View>
                        {a5.final_verdict.reasoning && (
                            <Text style={styles.verdictReasoning}>{a5.final_verdict.reasoning}</Text>
                        )}
                        {a5.final_verdict.risk_warnings?.length > 0 && (
                            <View style={styles.warningsSection}>
                                {a5.final_verdict.risk_warnings.map((w, i) => (
                                    <Text key={i} style={styles.warningItem}>⚠️ {w}</Text>
                                ))}
                            </View>
                        )}
                    </GlassCard>
                )}

                {/* Actions */}
                <View style={styles.actions}>
                    <AnimatedButton
                        title="Go to Dashboard"
                        variant="primary"
                        size="lg"
                        fullWidth
                        icon={<Ionicons name="grid" size={18} color={Colors.dark.textInverse} style={{ marginRight: 6 }} />}
                        onPress={() => router.replace('/(tabs)/dashboard')}
                    />
                    <AnimatedButton
                        title="Run Again"
                        variant="outline"
                        size="md"
                        fullWidth
                        onPress={() => router.replace('/(tabs)/daq')}
                        style={{ marginTop: Spacing.md }}
                    />
                </View>
            </ScrollView>
        </View>
    );
}

function MCItem({ label, value, color }: { label: string; value: string; color: string }) {
    return (
        <View style={styles.mcItem}>
            <Text style={[styles.mcValue, { color }]}>{value}</Text>
            <Text style={styles.mcLabel}>{label}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.dark.background },
    headerGradient: { position: 'absolute', top: 0, left: 0, right: 0, height: 250 },
    scrollContent: { paddingHorizontal: Layout.screenPadding, paddingTop: 60, paddingBottom: 100 },
    successHeader: { alignItems: 'center', marginBottom: Spacing.xl },
    successEmoji: { fontSize: 56, marginBottom: Spacing.sm },
    successTitle: { ...Typography.displayMedium, color: Colors.dark.text },
    successDesc: { ...Typography.bodyMedium, color: Colors.dark.textSecondary, marginTop: 4 },
    section: { marginBottom: Spacing.lg },
    sectionLabel: { ...Typography.labelSmall, color: Colors.dark.textTertiary, marginBottom: Spacing.sm },
    profileCard: { marginBottom: Spacing.lg },
    cardTitle: { ...Typography.headlineSmall, color: Colors.dark.text, marginBottom: Spacing.sm },
    profileGrid: { flexDirection: 'row', justifyContent: 'space-between', marginTop: Spacing.sm },
    profileItem: { alignItems: 'center', flex: 1 },
    profileValue: { ...Typography.headlineMedium, color: Colors.dark.accent, marginBottom: 4 },
    profileLabel: { ...Typography.bodySmall, color: Colors.dark.textSecondary, textAlign: 'center' },
    allocationCard: { marginBottom: Spacing.lg },
    strategyText: { ...Typography.labelMedium, color: Colors.dark.primaryLight, marginBottom: Spacing.md },
    kpiRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.sm },
    mcCard: { marginBottom: Spacing.lg },
    mcSubtitle: { ...Typography.bodySmall, color: Colors.dark.textSecondary, marginBottom: Spacing.md },
    mcGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.md },
    mcItem: { width: '45%', alignItems: 'center', paddingVertical: Spacing.sm },
    mcValue: { ...Typography.headlineMedium, marginBottom: 2 },
    mcLabel: { ...Typography.bodySmall, color: Colors.dark.textSecondary, textAlign: 'center' },
    verdictCard: { marginBottom: Spacing.xl },
    verdictHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, marginBottom: Spacing.sm },
    verdictStatus: { ...Typography.labelSmall, color: Colors.dark.success },
    verdictReasoning: { ...Typography.bodyMedium, color: Colors.dark.textSecondary, lineHeight: 20, marginTop: Spacing.sm },
    warningsSection: { marginTop: Spacing.md, gap: 6 },
    warningItem: { ...Typography.bodySmall, color: Colors.dark.warning, lineHeight: 18 },
    actions: { marginTop: Spacing.lg },
});
