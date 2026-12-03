/**
 * Dashboard Screen — Main hub with portfolio overview
 */

import React, { useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    RefreshControl,
    Dimensions,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import GlassCard from '../../components/ui/GlassCard';
import AnimatedButton from '../../components/ui/AnimatedButton';
import KPICard from '../../components/ui/KPICard';
import RegimeBadge from '../../components/ui/RegimeBadge';
import AllocationChart from '../../components/ui/AllocationChart';
import NewsIntelligenceWidget from '../../components/ui/NewsIntelligenceWidget';
import { useAuth } from '../../contexts/AuthContext';
import { dashboardService } from '../../services/dashboardService';
import { newsService } from '../../services/newsService';
import { Colors, Typography, Spacing, Layout, BorderRadius } from '../../theme';
import type { DashboardSummary } from '../../types/api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function DashboardScreen() {
    const router = useRouter();
    const { user } = useAuth();
    const [summary, setSummary] = useState<DashboardSummary | null>(null);
    const [newsIntel, setNewsIntel] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchData = useCallback(async () => {
        try {
            const [data, newsLatest, newsSentiment] = await Promise.allSettled([
                dashboardService.getSummary(),
                newsService.getLatestNews(5),
                newsService.getSentiment(),
            ]);
            if (data.status === 'fulfilled') setSummary(data.value);
            else setSummary({ has_recommendation: false, message: 'Connect to the API to see your portfolio' });

            // Build standalone news intel from API
            if (newsLatest.status === 'fulfilled' && newsSentiment.status === 'fulfilled') {
                const nl = newsLatest.value;
                const ns = newsSentiment.value;
                setNewsIntel({
                    signal_type: ns.signal?.type || 'neutral',
                    confidence: ns.signal?.confidence || 0,
                    narrative: '',
                    primary_driver: '',
                    signal_strength: ns.signal?.strength || 'weak',
                    events: [],
                    articles: nl.articles || [],
                    temporal_sentiment: ns.overall || {},
                });
            }
        } catch (err) {
            setSummary({ has_recommendation: false, message: 'Connect to the API to see your portfolio' });
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useFocusEffect(
        useCallback(() => {
            fetchData();
        }, [fetchData])
    );

    function onRefresh() {
        setRefreshing(true);
        fetchData();
    }

    return (
        <View style={styles.container}>
            {/* Header gradient */}
            <LinearGradient
                colors={[Colors.dark.primary + '18', Colors.dark.background]}
                style={styles.headerGradient}
            />

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor={Colors.dark.primary}
                    />
                }
                showsVerticalScrollIndicator={false}
            >
                {/* Greeting */}
                <View style={styles.greeting}>
                    <View>
                        <Text style={styles.greetingText}>
                            Welcome back,
                        </Text>
                        <Text style={styles.userName}>{user?.name || 'Investor'} 👋</Text>
                    </View>
                    <View style={styles.avatarWrap}>
                        <LinearGradient
                            colors={['#1A2D54', Colors.dark.primary]}
                            style={styles.avatar}
                        >
                            <Text style={styles.avatarText}>
                                {(user?.name || 'I').charAt(0).toUpperCase()}
                            </Text>
                        </LinearGradient>
                    </View>
                </View>

                {/* If no recommendation yet */}
                {!summary?.has_recommendation ? (
                    <>
                        <GlassCard style={styles.emptyCard}>
                            <View style={styles.emptyContent}>
                                <Text style={styles.emptyEmoji}>🐉</Text>
                                <Text style={styles.emptyTitle}>No Portfolio Yet</Text>
                                <Text style={styles.emptyDesc}>
                                    {summary?.message || 'Start a HYDRA AI-powered analysis to get your personalized portfolio recommendation'}
                                </Text>
                                <AnimatedButton
                                    title="Start AI Advisor"
                                    variant="primary"
                                    size="lg"
                                    icon={<Ionicons name="sparkles" size={18} color={Colors.dark.textInverse} style={{ marginRight: 4 }} />}
                                    onPress={() => router.push('/(tabs)/daq')}
                                    style={{ marginTop: Spacing.lg }}
                                />

                                {!user?.binance_connected && (
                                    <AnimatedButton
                                        title="Connect Binance First"
                                        variant="outline"
                                        size="md"
                                        icon={<Ionicons name="link-outline" size={18} color={Colors.dark.primary} style={{ marginRight: 4 }} />}
                                        onPress={() => router.push('/connect-binance')}
                                        style={{ marginTop: Spacing.md }}
                                    />
                                )}
                            </View>
                        </GlassCard>

                        {/* Standalone News Intelligence (even without DAQ session) */}
                        {newsIntel && newsIntel.articles?.length > 0 && (
                            <NewsIntelligenceWidget data={newsIntel} />
                        )}
                    </>
                ) : (
                    <>
                        {/* Market Regime */}
                        {summary.market_regime && (
                            <View style={styles.regimeSection}>
                                <Text style={styles.sectionLabel}>MARKET REGIME</Text>
                                <RegimeBadge
                                    regime={summary.market_regime}
                                    confidence={summary.regime_confidence}
                                    size="lg"
                                />
                            </View>
                        )}

                        {/* Allocation Chart */}
                        {summary.allocation && summary.allocation.length > 0 && (
                            <GlassCard style={styles.chartCard}>
                                <Text style={styles.sectionTitle}>Portfolio Allocation</Text>
                                <Text style={styles.strategyLabel}>
                                    Strategy: {summary.strategy || 'N/A'}
                                </Text>
                                <AllocationChart allocation={summary.allocation} />
                            </GlassCard>
                        )}

                        {/* KPI Grid */}
                        {summary.portfolio_metrics && (
                            <View style={styles.kpiGrid}>
                                <KPICard
                                    title="Return"
                                    value={`${((summary.portfolio_metrics.expected_return || 0) * 100).toFixed(1)}%`}
                                    icon="trending-up-outline"
                                    iconColor={Colors.dark.success}
                                    trend="up"
                                />
                                <KPICard
                                    title="Volatility"
                                    value={`${((summary.portfolio_metrics.volatility || 0) * 100).toFixed(1)}%`}
                                    icon="pulse-outline"
                                    iconColor={Colors.dark.warning}
                                />
                            </View>
                        )}
                        {summary.portfolio_metrics && (
                            <View style={styles.kpiGrid}>
                                <KPICard
                                    title="Sharpe"
                                    value={`${(summary.portfolio_metrics.sharpe_ratio || 0).toFixed(2)}`}
                                    icon="diamond-outline"
                                    iconColor={Colors.dark.accent}
                                />
                                <KPICard
                                    title="CVaR 95"
                                    value={`${((summary.portfolio_metrics.cvar_95 || 0) * 100).toFixed(1)}%`}
                                    icon="shield-outline"
                                    iconColor={Colors.dark.danger}
                                />
                            </View>
                        )}

                        {/* News Intelligence Widget (Agent 5) */}
                        {summary.news_intelligence && (
                            <NewsIntelligenceWidget data={summary.news_intelligence} />
                        )}

                        {/* Risk Verdict */}
                        {summary.risk_verdict && (
                            <GlassCard
                                style={styles.verdictCard}
                                borderColor={
                                    summary.risk_verdict.validation_status === 'approved'
                                        ? Colors.dark.success
                                        : summary.risk_verdict.validation_status === 'rejected'
                                            ? Colors.dark.danger
                                            : Colors.dark.warning
                                }
                            >
                                <View style={styles.verdictHeader}>
                                    <Ionicons
                                        name={
                                            summary.risk_verdict.validation_status === 'approved'
                                                ? 'checkmark-circle'
                                                : 'warning'
                                        }
                                        size={24}
                                        color={
                                            summary.risk_verdict.validation_status === 'approved'
                                                ? Colors.dark.success
                                                : Colors.dark.warning
                                        }
                                    />
                                    <Text style={styles.verdictTitle}>
                                        Agent 4 — Risk Verdict
                                    </Text>
                                </View>
                                <Text style={styles.verdictStatus}>
                                    {summary.risk_verdict.validation_status?.replace(/_/g, ' ').toUpperCase()}
                                </Text>
                                {summary.risk_verdict.reasoning && (
                                    <Text style={styles.verdictReasoning} numberOfLines={3}>
                                        {summary.risk_verdict.reasoning}
                                    </Text>
                                )}
                            </GlassCard>
                        )}

                        {/* Quick Actions */}
                        <View style={styles.actionsRow}>
                            <AnimatedButton
                                title="Run AI Advisor"
                                variant="primary"
                                size="md"
                                icon={<Ionicons name="sparkles" size={16} color={Colors.dark.textInverse} />}
                                onPress={() => router.push('/(tabs)/daq')}
                            />
                            <AnimatedButton
                                title="Analytics"
                                variant="secondary"
                                size="md"
                                icon={<Ionicons name="bar-chart" size={16} color={Colors.dark.text} />}
                                onPress={() => router.push('/(tabs)/analytics')}
                            />
                        </View>
                    </>
                )}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.dark.background,
    },
    headerGradient: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 200,
    },
    scrollContent: {
        paddingHorizontal: Layout.screenPadding,
        paddingTop: 60,
        paddingBottom: 100,
    },
    greeting: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: Spacing.xl,
    },
    greetingText: {
        ...Typography.bodyLarge,
        color: Colors.dark.textSecondary,
    },
    userName: {
        ...Typography.headlineLarge,
        color: Colors.dark.text,
        marginTop: 2,
    },
    avatarWrap: {},
    avatar: {
        width: 48,
        height: 48,
        borderRadius: 24,
        alignItems: 'center',
        justifyContent: 'center',
    },
    avatarText: {
        ...Typography.headlineMedium,
        color: '#FFF',
    },
    // Empty state
    emptyCard: {
        marginVertical: Spacing.lg,
    },
    emptyContent: {
        alignItems: 'center',
        paddingVertical: Spacing.lg,
    },
    emptyEmoji: {
        fontSize: 56,
        marginBottom: Spacing.md,
    },
    emptyTitle: {
        ...Typography.headlineMedium,
        color: Colors.dark.text,
        marginBottom: Spacing.sm,
    },
    emptyDesc: {
        ...Typography.bodyMedium,
        color: Colors.dark.textSecondary,
        textAlign: 'center',
        lineHeight: 22,
    },
    // Sections
    regimeSection: {
        marginBottom: Spacing.lg,
    },
    sectionLabel: {
        ...Typography.labelSmall,
        color: Colors.dark.textTertiary,
        marginBottom: Spacing.sm,
    },
    chartCard: {
        marginBottom: Spacing.lg,
    },
    sectionTitle: {
        ...Typography.headlineSmall,
        color: Colors.dark.text,
        marginBottom: 4,
    },
    strategyLabel: {
        ...Typography.bodySmall,
        color: Colors.dark.primaryLight,
        marginBottom: Spacing.md,
    },
    kpiGrid: {
        flexDirection: 'row',
        gap: Spacing.sm,
        marginBottom: Spacing.sm,
    },
    // Verdict
    verdictCard: {
        marginTop: Spacing.sm,
        marginBottom: Spacing.lg,
    },
    verdictHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
        marginBottom: Spacing.sm,
    },
    verdictTitle: {
        ...Typography.labelLarge,
        color: Colors.dark.text,
    },
    verdictStatus: {
        ...Typography.labelSmall,
        color: Colors.dark.accent,
        marginBottom: Spacing.xs,
    },
    verdictReasoning: {
        ...Typography.bodySmall,
        color: Colors.dark.textSecondary,
        lineHeight: 18,
    },
    // Actions
    actionsRow: {
        flexDirection: 'row',
        gap: Spacing.md,
        marginBottom: Spacing.lg,
    },
});
