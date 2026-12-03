/**
 * News Intelligence Screen — Agent 5 Full Dashboard
 * Government-grade news sentiment monitoring with 7-day feed + explainability.
 */

import React, { useState, useCallback, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    RefreshControl,
    TouchableOpacity,
    Animated,
    Dimensions,
    Platform,
    UIManager,
    LayoutAnimation,
    ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import GlassCard from '../../components/ui/GlassCard';
import { Colors, Typography, Spacing, Layout, BorderRadius } from '../../theme';
import { newsService } from '../../services/newsService';

if (
    Platform.OS === 'android' &&
    UIManager.setLayoutAnimationEnabledExperimental
) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// ═════════════════════════════════════════════════════
//  HELPER FUNCTIONS
// ═════════════════════════════════════════════════════

const getSentimentColor = (label: string) => {
    switch (label?.toLowerCase()) {
        case 'positive': case 'bullish': return Colors.dark.success;
        case 'negative': case 'bearish': return Colors.dark.danger;
        default: return Colors.dark.warning;
    }
};

const getSeverityConfig = (severity: string) => {
    switch (severity?.toLowerCase()) {
        case 'black_swan': return { color: '#FF1744', icon: 'skull-outline' as const, bg: 'rgba(255,23,68,0.15)' };
        case 'critical': return { color: '#FF5252', icon: 'alert-circle' as const, bg: 'rgba(255,82,82,0.12)' };
        case 'major': return { color: '#FF9100', icon: 'warning' as const, bg: 'rgba(255,145,0,0.12)' };
        case 'significant': return { color: '#FFD740', icon: 'information-circle' as const, bg: 'rgba(255,215,64,0.1)' };
        default: return { color: '#8B95B0', icon: 'ellipse' as const, bg: 'rgba(139,149,176,0.08)' };
    }
};

const getImpactGrade = (score: number) => {
    if (score >= 0.8) return { grade: 'CRITICAL', color: '#FF1744' };
    if (score >= 0.6) return { grade: 'HIGH', color: '#FF9100' };
    if (score >= 0.4) return { grade: 'MEDIUM', color: '#FFD740' };
    if (score >= 0.2) return { grade: 'LOW', color: '#74B9FF' };
    return { grade: 'MINIMAL', color: '#8B95B0' };
};

const getModelSourceLabel = (source?: string) => {
    switch (source) {
        case 'finbert': return { label: 'FinBERT', color: '#00D9FF' };
        case 'llm': return { label: 'LLM', color: '#A29BFE' };
        case 'hybrid': return { label: 'Hybrid', color: '#00E676' };
        case 'rule_based': return { label: 'Rule', color: '#8B95B0' };
        default: return { label: 'Auto', color: '#5A6380' };
    }
};

const formatTimeAgo = (dateStr: string) => {
    if (!dateStr) return '';
    try {
        const date = new Date(dateStr);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        if (diffMins < 60) return `${diffMins}m ago`;
        const diffHours = Math.floor(diffMins / 60);
        if (diffHours < 24) return `${diffHours}h ago`;
        const diffDays = Math.floor(diffHours / 24);
        return `${diffDays}d ago`;
    } catch {
        return '';
    }
};


// ═════════════════════════════════════════════════════
//  MAIN COMPONENT
// ═════════════════════════════════════════════════════

export default function NewsScreen() {
    const [newsData, setNewsData] = useState<any>(null);
    const [sentimentData, setSentimentData] = useState<any>(null);
    const [eventsData, setEventsData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [analyzing, setAnalyzing] = useState(false);
    const [expandedArticles, setExpandedArticles] = useState<Set<number>>(new Set());

    const pulseAnim = useRef(new Animated.Value(1)).current;

    // Pulse animation for live indicator
    React.useEffect(() => {
        const pulse = Animated.loop(
            Animated.sequence([
                Animated.timing(pulseAnim, { toValue: 0.3, duration: 1200, useNativeDriver: true }),
                Animated.timing(pulseAnim, { toValue: 1, duration: 1200, useNativeDriver: true }),
            ])
        );
        pulse.start();
        return () => pulse.stop();
    }, []);

    const fetchData = useCallback(async () => {
        try {
            const [news, sentiment, events] = await Promise.all([
                newsService.getLatestNews(20),
                newsService.getSentiment(),
                newsService.getEvents(),
            ]);
            setNewsData(news);
            setSentimentData(sentiment);
            setEventsData(events);
        } catch (err) {
            console.error('[News] Fetch failed:', err);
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

    const onRefresh = () => {
        setRefreshing(true);
        fetchData();
    };

    const onTriggerAnalysis = async () => {
        setAnalyzing(true);
        try {
            await newsService.triggerAnalysis(false);
            await fetchData();
        } catch (err) {
            console.error('[News] Analysis failed:', err);
        } finally {
            setAnalyzing(false);
        }
    };

    const toggleArticle = (index: number) => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setExpandedArticles(prev => {
            const next = new Set(prev);
            if (next.has(index)) next.delete(index);
            else next.add(index);
            return next;
        });
    };

    const signal = newsData?.market_signal || {};
    const articles = newsData?.articles || [];
    const events = eventsData?.events || [];
    const signalColor = getSentimentColor(signal.signal_type);

    if (loading) {
        return (
            <View style={[styles.container, styles.centered]}>
                <LinearGradient colors={[Colors.dark.primary + '30', Colors.dark.background]} style={styles.headerGradient} />
                <ActivityIndicator size="large" color={Colors.dark.primary} />
                <Text style={styles.loadingText}>Loading Intelligence Feed...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <LinearGradient colors={[Colors.dark.primary + '20', Colors.dark.background]} style={styles.headerGradient} />

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.dark.primary} />}
                showsVerticalScrollIndicator={false}
            >
                {/* ═══ HEADER ═══ */}
                <View style={styles.header}>
                    <View>
                        <View style={styles.headerTitleRow}>
                            <Ionicons name="newspaper" size={22} color={Colors.dark.primary} />
                            <Text style={styles.headerTitle}>News Intelligence</Text>
                        </View>
                        <View style={styles.liveRow}>
                            <Animated.View style={[styles.liveDot, { opacity: pulseAnim }]} />
                            <Text style={styles.liveText}>LIVE</Text>
                            <Text style={styles.timestampText}>
                                {newsData?.timestamp ? formatTimeAgo(newsData.timestamp) : 'Awaiting data'}
                            </Text>
                        </View>
                    </View>
                    <TouchableOpacity style={styles.analyzeBtn} onPress={onTriggerAnalysis} disabled={analyzing} activeOpacity={0.7}>
                        <LinearGradient colors={[Colors.dark.primary, Colors.dark.primaryDark]} style={styles.analyzeBtnGradient}>
                            {analyzing ? (
                                <ActivityIndicator size="small" color={Colors.dark.textInverse} />
                            ) : (
                                <>
                                    <Ionicons name="refresh" size={16} color={Colors.dark.textInverse} />
                                    <Text style={styles.analyzeBtnText}>Analyze</Text>
                                </>
                            )}
                        </LinearGradient>
                    </TouchableOpacity>
                </View>

                {/* ═══ MARKET SIGNAL CARD ═══ */}
                <GlassCard style={styles.signalCard} borderColor={signalColor}>
                    <View style={styles.signalHeader}>
                        <View style={styles.signalRow}>
                            <LinearGradient colors={[signalColor, signalColor + '60']} style={styles.signalIcon}>
                                <Ionicons
                                    name={signal.signal_type === 'bullish' ? 'trending-up' : signal.signal_type === 'bearish' ? 'trending-down' : 'remove'}
                                    size={20} color="#FFF"
                                />
                            </LinearGradient>
                            <View>
                                <Text style={[styles.signalType, { color: signalColor }]}>
                                    {(signal.signal_type || 'NEUTRAL').toUpperCase()}
                                </Text>
                                <Text style={styles.signalStrength}>
                                    {(signal.signal_strength || 'weak').toUpperCase()} SIGNAL
                                </Text>
                            </View>
                        </View>
                        <View style={styles.confidenceBadge}>
                            <Text style={styles.confidenceValue}>
                                {((signal.confidence || 0) * 100).toFixed(0)}%
                            </Text>
                            <Text style={styles.confidenceLabel}>CONF</Text>
                        </View>
                    </View>

                    {/* Narrative */}
                    {signal.narrative ? (
                        <View style={styles.narrativeBox}>
                            <Text style={styles.narrativeText}>{signal.narrative}</Text>
                        </View>
                    ) : null}

                    {/* Primary driver */}
                    {signal.primary_driver ? (
                        <Text style={styles.driverText}>
                            <Text style={styles.driverLabel}>Primary Driver: </Text>
                            {signal.primary_driver}
                        </Text>
                    ) : null}

                    {/* Article count badge */}
                    <View style={styles.metaRow}>
                        <View style={styles.metaBadge}>
                            <Ionicons name="document-text-outline" size={12} color={Colors.dark.textTertiary} />
                            <Text style={styles.metaText}>{newsData?.total_processed || 0} articles processed</Text>
                        </View>
                        {signal.affected_assets?.length > 0 && (
                            <View style={styles.assetTags}>
                                {signal.affected_assets.slice(0, 4).map((ac: string, i: number) => (
                                    <View key={i} style={styles.assetTag}>
                                        <Text style={styles.assetTagText}>{ac}</Text>
                                    </View>
                                ))}
                            </View>
                        )}
                    </View>
                </GlassCard>

                {/* ═══ SENTIMENT MOMENTUM ═══ */}
                {sentimentData && (
                    <GlassCard style={styles.momentumCard}>
                        <View style={styles.sectionHeader}>
                            <Ionicons name="pulse" size={18} color={Colors.dark.accent} />
                            <Text style={styles.sectionTitle}>Sentiment Momentum</Text>
                            <View style={[styles.regimeBadge, { borderColor: getSentimentColor(sentimentData.regime) }]}>
                                <Text style={[styles.regimeText, { color: getSentimentColor(sentimentData.regime) }]}>
                                    {(sentimentData.regime || 'neutral').toUpperCase()}
                                </Text>
                            </View>
                        </View>

                        <View style={styles.momentumBars}>
                            {[
                                { label: '1H', value: sentimentData.overall?.['1h'] || 0 },
                                { label: '6H', value: sentimentData.overall?.['6h'] || 0 },
                                { label: '24H', value: sentimentData.overall?.['24h'] || 0 },
                                { label: '3D', value: sentimentData.overall?.['3d'] || 0 },
                                { label: '7D', value: sentimentData.overall?.['7d'] || 0 },
                            ].map((item, i) => {
                                const color = item.value > 0.05 ? Colors.dark.success : item.value < -0.05 ? Colors.dark.danger : Colors.dark.warning;
                                const width = Math.min(Math.abs(item.value) * 100, 100);
                                return (
                                    <View key={i} style={styles.momentumRow}>
                                        <Text style={styles.momentumLabel}>{item.label}</Text>
                                        <View style={styles.barTrack}>
                                            <View style={[styles.barCenter]} />
                                            <View style={[
                                                styles.barFill,
                                                {
                                                    backgroundColor: color,
                                                    width: `${Math.max(width, 2)}%`,
                                                    [item.value >= 0 ? 'left' : 'right']: '50%',
                                                },
                                            ]} />
                                        </View>
                                        <Text style={[styles.momentumValue, { color }]}>
                                            {item.value >= 0 ? '+' : ''}{(item.value * 100).toFixed(1)}
                                        </Text>
                                    </View>
                                );
                            })}
                        </View>

                        {/* Momentum indicator */}
                        <View style={styles.momentumFooter}>
                            <Text style={styles.momentumIndicator}>
                                Momentum: <Text style={{ color: Colors.dark.accent, fontWeight: '700' }}>
                                    {(sentimentData.momentum || 'stable').toUpperCase()}
                                </Text>
                            </Text>
                            <Text style={styles.momentumStrength}>
                                Strength: {((sentimentData.momentum_strength || 0) * 100).toFixed(0)}%
                            </Text>
                        </View>
                    </GlassCard>
                )}

                {/* ═══ EVENTS & ALERTS ═══ */}
                {events.length > 0 && (
                    <GlassCard style={styles.eventsCard}>
                        <View style={styles.sectionHeader}>
                            <Ionicons name="alert-circle" size={18} color={Colors.dark.danger} />
                            <Text style={styles.sectionTitle}>Market Events</Text>
                            <View style={styles.eventCountBadge}>
                                <Text style={styles.eventCountText}>{events.length}</Text>
                            </View>
                        </View>

                        {events.map((event: any, i: number) => {
                            const severity = getSeverityConfig(event.severity);
                            return (
                                <View key={i} style={[styles.eventItem, { backgroundColor: severity.bg }]}>
                                    <View style={styles.eventIconWrap}>
                                        <Ionicons name={severity.icon} size={18} color={severity.color} />
                                    </View>
                                    <View style={styles.eventContent}>
                                        <View style={styles.eventTitleRow}>
                                            <Text style={styles.eventTitle} numberOfLines={2}>
                                                {event.description}
                                            </Text>
                                            <View style={[styles.severityBadge, { borderColor: severity.color }]}>
                                                <Text style={[styles.severityText, { color: severity.color }]}>
                                                    {(event.severity || '').toUpperCase()}
                                                </Text>
                                            </View>
                                        </View>
                                        {event.recommended_action && (
                                            <Text style={styles.eventAction}>
                                                Action: <Text style={{ fontWeight: '700', color: severity.color }}>
                                                    {event.recommended_action.toUpperCase()}
                                                </Text>
                                            </Text>
                                        )}
                                        {event.affected_assets?.length > 0 && (
                                            <View style={styles.eventAssets}>
                                                {event.affected_assets.slice(0, 5).map((a: string, j: number) => (
                                                    <View key={j} style={styles.miniTag}>
                                                        <Text style={styles.miniTagText}>{a}</Text>
                                                    </View>
                                                ))}
                                            </View>
                                        )}
                                    </View>
                                </View>
                            );
                        })}
                    </GlassCard>
                )}

                {/* ═══ 7-DAY NEWS FEED ═══ */}
                <View style={styles.feedHeader}>
                    <Ionicons name="layers-outline" size={18} color={Colors.dark.primaryLight} />
                    <Text style={styles.feedTitle}>Intelligence Feed</Text>
                    <Text style={styles.feedSubtitle}>Last 7 Days · {articles.length} Articles</Text>
                </View>

                {articles.map((article: any, i: number) => {
                    const isExpanded = expandedArticles.has(i);
                    const sentColor = getSentimentColor(article.sentiment?.label);
                    const impactInfo = getImpactGrade(article.impact?.impact_score || 0);
                    const modelInfo = getModelSourceLabel(article.sentiment?.model_source);

                    return (
                        <TouchableOpacity
                            key={i}
                            activeOpacity={0.85}
                            onPress={() => toggleArticle(i)}
                        >
                            <GlassCard style={styles.articleCard}>
                                {/* Top Row: Source + Impact */}
                                <View style={styles.articleTopRow}>
                                    <View style={styles.sourceRow}>
                                        <View style={styles.sourceBadge}>
                                            <Ionicons name="globe-outline" size={11} color={Colors.dark.primaryLight} />
                                            <Text style={styles.sourceText}>{(article.source || 'Unknown').toUpperCase()}</Text>
                                        </View>
                                        <Text style={styles.timeAgo}>{formatTimeAgo(article.published_at)}</Text>
                                    </View>
                                    <View style={[styles.impactBadge, { borderColor: impactInfo.color }]}>
                                        <Text style={[styles.impactLabel, { color: impactInfo.color }]}>
                                            {impactInfo.grade}
                                        </Text>
                                        <Text style={styles.impactScore}>
                                            {(article.impact?.impact_score * 10).toFixed(1)}
                                        </Text>
                                    </View>
                                </View>

                                {/* Title */}
                                <Text style={styles.articleTitle} numberOfLines={isExpanded ? undefined : 2}>
                                    {article.title}
                                </Text>

                                {/* Sentiment Row */}
                                <View style={styles.articleSentimentRow}>
                                    <View style={styles.sentimentChip}>
                                        <View style={[styles.sentimentDot, { backgroundColor: sentColor }]} />
                                        <Text style={[styles.sentimentLabel, { color: sentColor }]}>
                                            {(article.sentiment?.label || 'neutral').toUpperCase()}
                                        </Text>
                                        <Text style={styles.sentimentScore}>
                                            {((article.sentiment?.score || 0) * 100).toFixed(0)}%
                                        </Text>
                                    </View>

                                    {/* Model source badge */}
                                    <View style={[styles.modelBadge, { borderColor: modelInfo.color + '50' }]}>
                                        <View style={[styles.modelDot, { backgroundColor: modelInfo.color }]} />
                                        <Text style={[styles.modelText, { color: modelInfo.color }]}>{modelInfo.label}</Text>
                                    </View>

                                    {/* Confidence */}
                                    <Text style={styles.confText}>
                                        {((article.sentiment?.confidence || 0) * 100).toFixed(0)}% conf
                                    </Text>
                                </View>

                                {/* Entity Tags */}
                                {(article.entities?.asset_classes?.length > 0 || article.entities?.topics?.length > 0) && (
                                    <View style={styles.tagsRow}>
                                        {article.entities?.asset_classes?.slice(0, 3).map((ac: string, j: number) => (
                                            <View key={`ac-${j}`} style={styles.entityTag}>
                                                <Text style={styles.entityText}>{ac}</Text>
                                            </View>
                                        ))}
                                        {article.entities?.topics?.slice(0, 2).map((t: string, j: number) => (
                                            <View key={`tp-${j}`} style={[styles.entityTag, styles.topicTag]}>
                                                <Text style={[styles.entityText, { color: Colors.dark.accent }]}>
                                                    {t.replace(/_/g, ' ')}
                                                </Text>
                                            </View>
                                        ))}
                                    </View>
                                )}

                                {/* ═══ EXPLAINABILITY (expanded) ═══ */}
                                {isExpanded && (
                                    <View style={styles.explainBox}>
                                        <View style={styles.explainHeader}>
                                            <Ionicons name="bulb-outline" size={14} color={Colors.dark.accent} />
                                            <Text style={styles.explainTitle}>Explainability</Text>
                                        </View>

                                        <View style={styles.explainGrid}>
                                            <View style={styles.explainItem}>
                                                <Text style={styles.explainLabel}>Analysis Model</Text>
                                                <Text style={[styles.explainValue, { color: modelInfo.color }]}>
                                                    {modelInfo.label}
                                                </Text>
                                            </View>
                                            <View style={styles.explainItem}>
                                                <Text style={styles.explainLabel}>Impact Score</Text>
                                                <Text style={[styles.explainValue, { color: impactInfo.color }]}>
                                                    {(article.impact?.impact_score * 10).toFixed(2)} / 10
                                                </Text>
                                            </View>
                                            <View style={styles.explainItem}>
                                                <Text style={styles.explainLabel}>Confidence</Text>
                                                <Text style={styles.explainValue}>
                                                    {((article.sentiment?.confidence || 0) * 100).toFixed(1)}%
                                                </Text>
                                            </View>
                                            <View style={styles.explainItem}>
                                                <Text style={styles.explainLabel}>Topic Weight</Text>
                                                <Text style={styles.explainValue}>
                                                    {article.topic?.replace(/_/g, ' ') || 'general'}
                                                </Text>
                                            </View>
                                        </View>

                                        {article.summary ? (
                                            <View style={styles.summaryBox}>
                                                <Text style={styles.summaryText}>{article.summary}</Text>
                                            </View>
                                        ) : null}

                                        {/* Entities detail */}
                                        {article.entities?.mentioned_entities?.length > 0 && (
                                            <View style={styles.mentionedRow}>
                                                <Text style={styles.mentionedLabel}>Entities Detected:</Text>
                                                <View style={styles.mentionedTags}>
                                                    {article.entities.mentioned_entities.slice(0, 6).map((e: string, j: number) => (
                                                        <View key={j} style={styles.mentionTag}>
                                                            <Text style={styles.mentionText}>{e}</Text>
                                                        </View>
                                                    ))}
                                                </View>
                                            </View>
                                        )}
                                    </View>
                                )}

                                {/* Expand indicator */}
                                <View style={styles.expandRow}>
                                    <Ionicons
                                        name={isExpanded ? 'chevron-up' : 'chevron-down'}
                                        size={16}
                                        color={Colors.dark.textTertiary}
                                    />
                                </View>
                            </GlassCard>
                        </TouchableOpacity>
                    );
                })}

                {articles.length === 0 && (
                    <GlassCard style={styles.emptyCard}>
                        <View style={styles.emptyContent}>
                            <Text style={styles.emptyEmoji}>📡</Text>
                            <Text style={styles.emptyTitle}>No Intelligence Data</Text>
                            <Text style={styles.emptyDesc}>
                                Tap "Analyze" to run Agent 5 and scan live news sources
                            </Text>
                        </View>
                    </GlassCard>
                )}

                <View style={{ height: 100 }} />
            </ScrollView>
        </View>
    );
}


// ═════════════════════════════════════════════════════
//  STYLES
// ═════════════════════════════════════════════════════

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.dark.background },
    centered: { justifyContent: 'center', alignItems: 'center' },
    headerGradient: { position: 'absolute', top: 0, left: 0, right: 0, height: 220 },
    scrollContent: { paddingHorizontal: Layout.screenPadding, paddingTop: 56, paddingBottom: 40 },
    loadingText: { ...Typography.bodyMedium, color: Colors.dark.textSecondary, marginTop: Spacing.md },

    // Header
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: Spacing.lg },
    headerTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    headerTitle: { ...Typography.headlineLarge, color: Colors.dark.text },
    liveRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4, gap: 6 },
    liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: Colors.dark.success },
    liveText: { ...Typography.labelSmall, color: Colors.dark.success, fontWeight: '800', letterSpacing: 1.5 },
    timestampText: { ...Typography.bodySmall, color: Colors.dark.textTertiary },

    analyzeBtn: { borderRadius: BorderRadius.md, overflow: 'hidden' },
    analyzeBtnGradient: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 10, gap: 6, borderRadius: BorderRadius.md },
    analyzeBtnText: { ...Typography.labelMedium, color: Colors.dark.textInverse, fontWeight: '700' },

    // Signal Card
    signalCard: { marginBottom: Spacing.md },
    signalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md },
    signalRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    signalIcon: { width: 42, height: 42, borderRadius: 21, justifyContent: 'center', alignItems: 'center' },
    signalType: { ...Typography.headlineSmall, fontWeight: '800' },
    signalStrength: { ...Typography.labelSmall, color: Colors.dark.textTertiary, letterSpacing: 1 },
    confidenceBadge: { alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.05)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: BorderRadius.md },
    confidenceValue: { ...Typography.headlineSmall, color: Colors.dark.text, fontWeight: '800' },
    confidenceLabel: { ...Typography.labelSmall, color: Colors.dark.textTertiary, fontSize: 9, letterSpacing: 1.5 },

    narrativeBox: { backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: BorderRadius.md, padding: Spacing.md, marginBottom: Spacing.sm, borderLeftWidth: 3, borderLeftColor: Colors.dark.primary },
    narrativeText: { ...Typography.bodyMedium, color: Colors.dark.textSecondary, lineHeight: 22 },
    driverText: { ...Typography.bodySmall, color: Colors.dark.textSecondary, fontStyle: 'italic', marginBottom: Spacing.sm },
    driverLabel: { fontWeight: 'bold', color: Colors.dark.primary },
    metaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: Spacing.xs },
    metaBadge: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    metaText: { ...Typography.bodySmall, color: Colors.dark.textTertiary },
    assetTags: { flexDirection: 'row', gap: 4 },
    assetTag: { backgroundColor: 'rgba(108,92,231,0.15)', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
    assetTagText: { fontSize: 10, color: Colors.dark.primaryLight, fontWeight: '600' },

    // Momentum Card
    momentumCard: { marginBottom: Spacing.md },
    sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: Spacing.md },
    sectionTitle: { ...Typography.headlineSmall, color: Colors.dark.text, flex: 1 },
    regimeBadge: { borderWidth: 1, paddingHorizontal: 8, paddingVertical: 3, borderRadius: BorderRadius.full },
    regimeText: { ...Typography.labelSmall, fontWeight: '700' },
    momentumBars: { gap: 8 },
    momentumRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    momentumLabel: { ...Typography.labelSmall, color: Colors.dark.textTertiary, width: 28, textAlign: 'right' },
    barTrack: { flex: 1, height: 6, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 3, position: 'relative', overflow: 'hidden' },
    barCenter: { position: 'absolute', left: '50%', top: 0, bottom: 0, width: 1, backgroundColor: 'rgba(255,255,255,0.15)' },
    barFill: { position: 'absolute', top: 0, bottom: 0, borderRadius: 3 },
    momentumValue: { ...Typography.labelSmall, fontWeight: '700', width: 42, textAlign: 'right' },
    momentumFooter: { flexDirection: 'row', justifyContent: 'space-between', marginTop: Spacing.md, paddingTop: Spacing.sm, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.05)' },
    momentumIndicator: { ...Typography.bodySmall, color: Colors.dark.textSecondary },
    momentumStrength: { ...Typography.bodySmall, color: Colors.dark.textTertiary },

    // Events Card
    eventsCard: { marginBottom: Spacing.md },
    eventCountBadge: { backgroundColor: Colors.dark.danger + '20', width: 22, height: 22, borderRadius: 11, justifyContent: 'center', alignItems: 'center' },
    eventCountText: { ...Typography.labelSmall, color: Colors.dark.danger, fontWeight: '800' },
    eventItem: { flexDirection: 'row', padding: Spacing.sm, borderRadius: BorderRadius.sm, marginBottom: Spacing.xs },
    eventIconWrap: { width: 30, height: 30, justifyContent: 'center', alignItems: 'center' },
    eventContent: { flex: 1, marginLeft: Spacing.xs },
    eventTitleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 },
    eventTitle: { ...Typography.bodySmall, color: Colors.dark.text, flex: 1, lineHeight: 18 },
    severityBadge: { borderWidth: 1, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
    severityText: { fontSize: 9, fontWeight: '800', letterSpacing: 0.5 },
    eventAction: { ...Typography.bodySmall, color: Colors.dark.textSecondary, marginTop: 4 },
    eventAssets: { flexDirection: 'row', gap: 4, marginTop: 4 },
    miniTag: { backgroundColor: 'rgba(255,255,255,0.06)', paddingHorizontal: 5, paddingVertical: 1, borderRadius: 3 },
    miniTagText: { fontSize: 9, color: Colors.dark.textTertiary },

    // Feed Header
    feedHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: Spacing.md, marginTop: Spacing.sm },
    feedTitle: { ...Typography.headlineSmall, color: Colors.dark.text },
    feedSubtitle: { ...Typography.bodySmall, color: Colors.dark.textTertiary, marginLeft: 'auto' },

    // Article Card
    articleCard: { marginBottom: Spacing.sm },
    articleTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.xs },
    sourceRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    sourceBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(108,92,231,0.1)', paddingHorizontal: 6, paddingVertical: 3, borderRadius: 4 },
    sourceText: { fontSize: 10, color: Colors.dark.primaryLight, fontWeight: '700', letterSpacing: 0.5 },
    timeAgo: { ...Typography.bodySmall, color: Colors.dark.textTertiary },
    impactBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, borderWidth: 1, paddingHorizontal: 6, paddingVertical: 3, borderRadius: 4 },
    impactLabel: { fontSize: 9, fontWeight: '800', letterSpacing: 0.5 },
    impactScore: { ...Typography.bodySmall, color: Colors.dark.text, fontWeight: '600' },

    articleTitle: { ...Typography.bodyMedium, color: Colors.dark.text, lineHeight: 20, marginBottom: Spacing.xs, fontWeight: '600' },

    articleSentimentRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: Spacing.xs },
    sentimentChip: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    sentimentDot: { width: 6, height: 6, borderRadius: 3 },
    sentimentLabel: { fontSize: 10, fontWeight: '700' },
    sentimentScore: { ...Typography.bodySmall, color: Colors.dark.textTertiary },
    modelBadge: { flexDirection: 'row', alignItems: 'center', gap: 3, borderWidth: 1, paddingHorizontal: 5, paddingVertical: 2, borderRadius: 3 },
    modelDot: { width: 4, height: 4, borderRadius: 2 },
    modelText: { fontSize: 9, fontWeight: '700' },
    confText: { ...Typography.bodySmall, color: Colors.dark.textTertiary, marginLeft: 'auto' },

    tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginBottom: Spacing.xs },
    entityTag: { backgroundColor: 'rgba(255,255,255,0.06)', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
    topicTag: { borderWidth: 1, borderColor: Colors.dark.accent + '30' },
    entityText: { fontSize: 10, color: Colors.dark.textTertiary },

    // Explainability box
    explainBox: { marginTop: Spacing.sm, backgroundColor: 'rgba(0,217,255,0.04)', borderRadius: BorderRadius.md, padding: Spacing.md, borderWidth: 1, borderColor: 'rgba(0,217,255,0.12)' },
    explainHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: Spacing.sm },
    explainTitle: { ...Typography.labelMedium, color: Colors.dark.accent, fontWeight: '700' },
    explainGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    explainItem: { width: '47%', backgroundColor: 'rgba(0,0,0,0.2)', borderRadius: BorderRadius.sm, padding: Spacing.sm },
    explainLabel: { ...Typography.labelSmall, color: Colors.dark.textTertiary, fontSize: 9, marginBottom: 2 },
    explainValue: { ...Typography.labelMedium, color: Colors.dark.text, fontWeight: '700' },
    summaryBox: { marginTop: Spacing.sm, backgroundColor: 'rgba(0,0,0,0.15)', borderRadius: BorderRadius.sm, padding: Spacing.sm },
    summaryText: { ...Typography.bodySmall, color: Colors.dark.textSecondary, lineHeight: 18 },
    mentionedRow: { marginTop: Spacing.sm },
    mentionedLabel: { ...Typography.labelSmall, color: Colors.dark.textTertiary, marginBottom: 4 },
    mentionedTags: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
    mentionTag: { backgroundColor: 'rgba(162,155,254,0.12)', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
    mentionText: { fontSize: 10, color: Colors.dark.primaryLight },

    expandRow: { alignItems: 'center', marginTop: 4 },

    // Empty state
    emptyCard: { marginTop: Spacing.lg },
    emptyContent: { alignItems: 'center', paddingVertical: Spacing.xl },
    emptyEmoji: { fontSize: 48, marginBottom: Spacing.md },
    emptyTitle: { ...Typography.headlineMedium, color: Colors.dark.text, marginBottom: Spacing.sm },
    emptyDesc: { ...Typography.bodyMedium, color: Colors.dark.textSecondary, textAlign: 'center' },
});
