import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform, UIManager, LayoutAnimation } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import GlassCard from './GlassCard';
import { Colors, Typography, Spacing, BorderRadius } from '../../theme';
import type { NewsIntelligence, NewsArticle, NewsEvent } from '../../types/api';

if (
    Platform.OS === 'android' &&
    UIManager.setLayoutAnimationEnabledExperimental
) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

interface NewsIntelligenceWidgetProps {
    data: NewsIntelligence;
}

export default function NewsIntelligenceWidget({ data }: NewsIntelligenceWidgetProps) {
    const [expanded, setExpanded] = useState(false);

    const toggleExpand = () => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setExpanded(!expanded);
    };

    const getSignalColor = (signal: string) => {
        switch (signal.toLowerCase()) {
            case 'bullish': return Colors.dark.success;
            case 'bearish': return Colors.dark.danger;
            default: return Colors.dark.warning;
        }
    };

    const getSignalIcon = (signal: string) => {
        switch (signal.toLowerCase()) {
            case 'bullish': return 'trending-up';
            case 'bearish': return 'trending-down';
            default: return 'remove';
        }
    };

    const signalColor = getSignalColor(data.signal_type);

    return (
        <GlassCard style={styles.container} intensity={25} borderColor={signalColor}>
            {/* Header */}
            <View style={styles.header}>
                <View style={styles.headerTitleRow}>
                    <LinearGradient
                        colors={[signalColor, signalColor + '80']}
                        style={styles.iconContainer}
                    >
                        <Ionicons name="planet" size={18} color="#FFF" />
                    </LinearGradient>
                    <Text style={styles.title}>AI News Intelligence</Text>
                    <Text style={styles.timeframeBadge}>7-Day Trailing</Text>
                </View>

                {/* Signal Badge */}
                <View style={[styles.signalBadge, { borderColor: signalColor }]}>
                    <Ionicons name={getSignalIcon(data.signal_type)} size={16} color={signalColor} />
                    <Text style={[styles.signalText, { color: signalColor }]}>
                        {data.signal_type.toUpperCase()}
                    </Text>
                    <Text style={styles.confidenceText}>
                        {(data.confidence * 100).toFixed(0)}% Conf
                    </Text>
                </View>
            </View>

            {/* Narrative (The GS Morning Brief) */}
            <View style={styles.narrativeContainer}>
                <Text style={styles.narrativeText}>
                    {data.narrative || "Aggregating multi-source market news to generate institutional-grade narrative..."}
                </Text>
                {data.primary_driver && (
                    <Text style={styles.primaryDriver}>
                        <Text style={styles.driverLabel}>Primary Driver: </Text>
                        {data.primary_driver}
                    </Text>
                )}
            </View>

            {/* Macro Events / Risk Alert */}
            {data.events && data.events.length > 0 && (
                <View style={styles.eventsContainer}>
                    {data.events.map((event, index) => (
                        <View key={index} style={styles.eventRow}>
                            <Ionicons name="warning-outline" size={16} color={Colors.dark.danger} />
                            <Text style={styles.eventText} numberOfLines={2}>
                                {event.description}
                                <Text style={styles.eventSeverity}> ({event.severity.toUpperCase()})</Text>
                            </Text>
                        </View>
                    ))}
                </View>
            )}

            {/* Explainability Accordion */}
            <TouchableOpacity style={styles.accordionHeader} onPress={toggleExpand} activeOpacity={0.7}>
                <View style={styles.accordionTitleRow}>
                    <Ionicons name="analytics-outline" size={18} color={Colors.dark.primary} />
                    <Text style={styles.accordionTitle}>Explainability: Key Drivers</Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Text style={styles.articlesCount}>{data.articles.length} sources analyzed</Text>
                    <Ionicons name={expanded ? "chevron-up" : "chevron-down"} size={20} color={Colors.dark.textSecondary} style={{ marginLeft: 4 }} />
                </View>
            </TouchableOpacity>

            {expanded && (
                <View style={styles.articlesContainer}>
                    {data.articles.slice(0, 5).map((article, index) => (
                        <View key={index} style={styles.articleCard}>
                            <View style={styles.articleHeader}>
                                <Text style={styles.articleSource}>{article.source.toUpperCase()}</Text>
                                <View style={styles.impactBadge}>
                                    <Text style={styles.impactText}>Impact {(article.impact.impact_score * 10).toFixed(1)}</Text>
                                </View>
                            </View>
                            <Text style={styles.articleTitle} numberOfLines={2}>{article.title}</Text>

                            <View style={styles.articleFooter}>
                                <View style={styles.sentimentRow}>
                                    <View style={[styles.sentimentDot, { backgroundColor: getSignalColor(article.sentiment.label) }]} />
                                    <Text style={styles.articleSentiment}>
                                        {article.sentiment.label.toUpperCase()} {(article.sentiment.score * 100).toFixed(0)}%
                                    </Text>
                                </View>

                                {article.entities.mentioned_entities && article.entities.mentioned_entities.length > 0 && (
                                    <View style={styles.entitiesContainer}>
                                        {article.entities.mentioned_entities.slice(0, 3).map((entity, idx) => (
                                            <View key={idx} style={styles.entityTag}>
                                                <Text style={styles.entityText}>{entity}</Text>
                                            </View>
                                        ))}
                                    </View>
                                )}
                            </View>
                        </View>
                    ))}
                    {data.articles.length > 5 && (
                        <Text style={styles.moreArticlesText}>+ {data.articles.length - 5} more articles analyzed in the last 7 days</Text>
                    )}
                </View>
            )}
        </GlassCard>
    );
}

const styles = StyleSheet.create({
    container: {
        marginBottom: Spacing.lg,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: Spacing.md,
    },
    headerTitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    iconContainer: {
        width: 32,
        height: 32,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: Spacing.sm,
    },
    title: {
        ...Typography.headlineSmall,
        color: Colors.dark.text,
        marginRight: Spacing.sm,
    },
    timeframeBadge: {
        ...Typography.labelSmall,
        color: Colors.dark.textTertiary,
        backgroundColor: 'rgba(255,255,255,0.05)',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
    },
    signalBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderRadius: BorderRadius.full,
        paddingHorizontal: Spacing.sm,
        paddingVertical: 4,
        backgroundColor: 'rgba(0,0,0,0.2)',
    },
    signalText: {
        ...Typography.labelMedium,
        marginLeft: 4,
        marginRight: 6,
        fontWeight: '700',
    },
    confidenceText: {
        ...Typography.bodySmall,
        color: Colors.dark.textTertiary,
    },
    narrativeContainer: {
        backgroundColor: 'rgba(255,255,255,0.03)',
        borderRadius: BorderRadius.md,
        padding: Spacing.md,
        marginBottom: Spacing.md,
        borderLeftWidth: 3,
        borderLeftColor: Colors.dark.primary,
    },
    narrativeText: {
        ...Typography.bodyMedium,
        color: Colors.dark.textSecondary,
        lineHeight: 22,
    },
    primaryDriver: {
        ...Typography.bodySmall,
        color: Colors.dark.textSecondary,
        marginTop: Spacing.sm,
        fontStyle: 'italic',
    },
    driverLabel: {
        fontWeight: 'bold',
        color: Colors.dark.primary,
    },
    eventsContainer: {
        backgroundColor: 'rgba(255, 71, 87, 0.1)',
        borderRadius: BorderRadius.md,
        padding: Spacing.sm,
        marginBottom: Spacing.md,
        borderWidth: 1,
        borderColor: 'rgba(255, 71, 87, 0.3)',
    },
    eventRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: 4,
    },
    eventText: {
        ...Typography.bodySmall,
        color: Colors.dark.text,
        marginLeft: Spacing.xs,
        flex: 1,
    },
    eventSeverity: {
        color: Colors.dark.danger,
        fontWeight: '700',
    },
    accordionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: Spacing.sm,
        borderTopWidth: 1,
        borderTopColor: 'rgba(255,255,255,0.05)',
    },
    accordionTitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    accordionTitle: {
        ...Typography.labelMedium,
        color: Colors.dark.text,
        marginLeft: Spacing.xs,
    },
    articlesCount: {
        ...Typography.bodySmall,
        color: Colors.dark.textTertiary,
    },
    articlesContainer: {
        marginTop: Spacing.sm,
    },
    articleCard: {
        backgroundColor: 'rgba(0,0,0,0.2)',
        borderRadius: BorderRadius.sm,
        padding: Spacing.sm,
        marginBottom: Spacing.sm,
    },
    articleHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 4,
    },
    articleSource: {
        ...Typography.bodySmall,
        color: Colors.dark.primaryLight,
        fontWeight: '700',
    },
    impactBadge: {
        backgroundColor: 'rgba(255,255,255,0.1)',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
    },
    impactText: {
        ...Typography.bodySmall,
        color: Colors.dark.text,
    },
    articleTitle: {
        ...Typography.bodySmall,
        color: Colors.dark.text,
        lineHeight: 18,
        marginBottom: Spacing.xs,
    },
    articleFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 4,
    },
    sentimentRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    sentimentDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        marginRight: 4,
    },
    articleSentiment: {
        ...Typography.bodySmall,
        color: Colors.dark.textSecondary,
    },
    entitiesContainer: {
        flexDirection: 'row',
        gap: 4,
    },
    entityTag: {
        backgroundColor: 'rgba(255,255,255,0.05)',
        paddingHorizontal: 4,
        paddingVertical: 2,
        borderRadius: 4,
    },
    entityText: {
        fontSize: 10,
        color: Colors.dark.textTertiary,
    },
    moreArticlesText: {
        ...Typography.bodySmall,
        color: Colors.dark.textTertiary,
        textAlign: 'center',
        marginTop: Spacing.xs,
        fontStyle: 'italic',
    }
});
