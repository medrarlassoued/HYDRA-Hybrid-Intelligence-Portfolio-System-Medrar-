/**
 * Analytics Screen — Charts and performance data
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
import { useFocusEffect } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Line, Circle, Polyline, Rect } from 'react-native-svg';
import GlassCard from '../../components/ui/GlassCard';
import KPICard from '../../components/ui/KPICard';
import { dashboardService } from '../../services/dashboardService';
import { Colors, Typography, Spacing, Layout, BorderRadius } from '../../theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CHART_WIDTH = SCREEN_WIDTH - Layout.screenPadding * 2 - 32;
const CHART_HEIGHT = 180;

export default function AnalyticsScreen() {
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchData = useCallback(async () => {
        try {
            const analytics = await dashboardService.getAnalytics();
            setData(analytics);
        } catch (err) {
            setData(null);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useFocusEffect(useCallback(() => { fetchData(); }, [fetchData]));

    return (
        <View style={styles.container}>
            <LinearGradient
                colors={[Colors.dark.success + '15', Colors.dark.background]}
                style={styles.headerGradient}
            />
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchData(); }} tintColor={Colors.dark.accent} />
                }
            >
                <Text style={styles.screenTitle}>Analytics</Text>
                <Text style={styles.screenSubtitle}>Performance & Risk Metrics</Text>

                {!data ? (
                    <GlassCard style={styles.emptyCard}>
                        <Text style={styles.emptyText}>
                            📊 Run a HYDRA AI analysis first to see portfolio analytics.

                            Go to the AI Advisor tab to start.
                        </Text>
                    </GlassCard>
                ) : (
                    <>
                        {/* Summary KPIs */}
                        {data.summary && (
                            <>
                                <View style={styles.kpiRow}>
                                    <KPICard
                                        title="Total Return"
                                        value={`${((data.summary.total_return || 0) * 100).toFixed(1)}%`}
                                        icon="trending-up-outline"
                                        iconColor={Colors.dark.success}
                                        trend={data.summary.total_return > 0 ? 'up' : 'down'}
                                    />
                                    <KPICard
                                        title="Max Drawdown"
                                        value={`${((data.summary.max_drawdown || 0) * 100).toFixed(1)}%`}
                                        icon="arrow-down-outline"
                                        iconColor={Colors.dark.danger}
                                    />
                                </View>
                                <View style={styles.kpiRow}>
                                    <KPICard
                                        title="Win Rate"
                                        value={`${((data.summary.win_rate || 0) * 100).toFixed(0)}%`}
                                        icon="checkmark-circle-outline"
                                        iconColor={Colors.dark.accent}
                                    />
                                    <KPICard
                                        title="Sharpe"
                                        value={`${(data.summary.sharpe_ratio || 0).toFixed(2)}`}
                                        icon="diamond-outline"
                                        iconColor={Colors.dark.primaryLight}
                                    />
                                </View>
                            </>
                        )}

                        {/* Equity Curve */}
                        {data.equity_curve && data.equity_curve.length > 0 && (
                            <GlassCard style={styles.chartCard}>
                                <Text style={styles.chartTitle}>Equity Curve</Text>
                                <MiniLineChart
                                    data={data.equity_curve.map((d: any) => d.value || d)}
                                    color={Colors.dark.success}
                                />
                            </GlassCard>
                        )}

                        {/* Allocation History */}
                        {data.allocation_history && data.allocation_history.length > 0 && (
                            <GlassCard style={styles.chartCard}>
                                <Text style={styles.chartTitle}>Allocation History</Text>
                                <Text style={styles.chartSubtitle}>
                                    {data.allocation_history.length} rebalance periods
                                </Text>
                                {data.allocation_history.slice(-5).map((period: any, i: number) => (
                                    <View key={i} style={styles.historyRow}>
                                        <Text style={styles.historyDate}>{period.date || `Period ${i + 1}`}</Text>
                                        <Text style={styles.historyStrategy}>{period.strategy || 'N/A'}</Text>
                                    </View>
                                ))}
                            </GlassCard>
                        )}

                        {/* Regime Adaptation */}
                        {data.regime_adaptation && (
                            <GlassCard style={styles.chartCard}>
                                <Text style={styles.chartTitle}>Regime Adaptation</Text>
                                <Text style={styles.chartSubtitle}>
                                    How the AI adapted to market changes
                                </Text>
                                {Object.entries(data.regime_adaptation).slice(0, 4).map(([key, val]: [string, any]) => (
                                    <View key={key} style={styles.regimeRow}>
                                        <Text style={styles.regimeKey}>{key.replace(/_/g, ' ')}</Text>
                                        <Text style={styles.regimeVal}>
                                            {typeof val === 'number' ? `${(val * 100).toFixed(1)}%` : String(val)}
                                        </Text>
                                    </View>
                                ))}
                            </GlassCard>
                        )}
                    </>
                )}
            </ScrollView>
        </View>
    );
}

// Simple SVG line chart component
function MiniLineChart({ data, color }: { data: number[]; color: string }) {
    if (!data || data.length === 0) return null;

    const min = Math.min(...data);
    const max = Math.max(...data);
    const range = max - min || 1;

    const points = data.map((val, i) => {
        const x = (i / (data.length - 1)) * CHART_WIDTH;
        const y = CHART_HEIGHT - ((val - min) / range) * (CHART_HEIGHT - 20) - 10;
        return `${x},${y}`;
    }).join(' ');

    return (
        <Svg width={CHART_WIDTH} height={CHART_HEIGHT}>
            {/* Grid lines */}
            {[0, 0.25, 0.5, 0.75, 1].map((ratio) => (
                <Line
                    key={ratio}
                    x1={0}
                    y1={10 + (CHART_HEIGHT - 20) * ratio}
                    x2={CHART_WIDTH}
                    y2={10 + (CHART_HEIGHT - 20) * ratio}
                    stroke={Colors.dark.glassBorder}
                    strokeWidth={1}
                />
            ))}
            <Polyline
                points={points}
                fill="none"
                stroke={color}
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            {/* Endpoint dot */}
            {data.length > 0 && (
                <Circle
                    cx={(data.length - 1) / (data.length - 1) * CHART_WIDTH}
                    cy={CHART_HEIGHT - ((data[data.length - 1] - min) / range) * (CHART_HEIGHT - 20) - 10}
                    r={4}
                    fill={color}
                />
            )}
        </Svg>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.dark.background },
    headerGradient: { position: 'absolute', top: 0, left: 0, right: 0, height: 200 },
    scrollContent: { paddingHorizontal: Layout.screenPadding, paddingTop: 60, paddingBottom: 100 },
    screenTitle: { ...Typography.displayMedium, color: Colors.dark.text },
    screenSubtitle: { ...Typography.bodyLarge, color: Colors.dark.textSecondary, marginTop: 4, marginBottom: Spacing.xl },
    emptyCard: { marginTop: Spacing.lg },
    emptyText: { ...Typography.bodyMedium, color: Colors.dark.textSecondary, textAlign: 'center', lineHeight: 22 },
    kpiRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.sm },
    chartCard: { marginTop: Spacing.md, marginBottom: Spacing.md },
    chartTitle: { ...Typography.headlineSmall, color: Colors.dark.text, marginBottom: 4 },
    chartSubtitle: { ...Typography.bodySmall, color: Colors.dark.textSecondary, marginBottom: Spacing.md },
    historyRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: Colors.dark.glassBorder },
    historyDate: { ...Typography.bodySmall, color: Colors.dark.textSecondary },
    historyStrategy: { ...Typography.labelMedium, color: Colors.dark.accent },
    regimeRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 },
    regimeKey: { ...Typography.bodySmall, color: Colors.dark.textSecondary, textTransform: 'capitalize' },
    regimeVal: { ...Typography.labelMedium, color: Colors.dark.text },
});
