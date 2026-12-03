/**
 * Pipeline Execution Screen — Real-time 4-agent progress
 * The HERO screen of the app.
 */

import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withRepeat,
    withTiming,
    Easing,
} from 'react-native-reanimated';
import AgentCard, { AgentStatus } from '../../components/ui/AgentCard';
import { daqService } from '../../services/daqService';
import { Colors, Typography, Spacing, Layout } from '../../theme';
import type { PipelineResult } from '../../types/api';

const AGENTS = [
    { num: 1, name: 'Agent 1: Macro Intelligence', desc: 'Analyzing market regime, volatility, macro environment...' },
    { num: 2, name: 'Agent 2: Behavioral Profiling', desc: 'Processing your answers, classifying risk profile...' },
    { num: 3, name: 'Agent 3: News Intelligence', desc: 'Fetching real-time market news and sentiment...' },
    { num: 4, name: 'Agent 4: Portfolio Optimizer', desc: 'Running Mean-Variance optimization + Monte Carlo...' },
    { num: 5, name: 'Agent 5: Risk Supervisor', desc: 'Auditing allocation, checking risk constraints...' },
];

export default function PipelineScreen() {
    const router = useRouter();
    const params = useLocalSearchParams();

    const sessionId = params.sessionId as string;
    const isMock = params.isMock === 'true';
    const answers = JSON.parse((params.answers as string) || '[]');

    const [agentStatuses, setAgentStatuses] = useState<AgentStatus[]>([
        'pending', 'pending', 'pending', 'pending', 'pending'
    ]);
    const [agentOutputs, setAgentOutputs] = useState<(string | undefined)[]>([
        undefined, undefined, undefined, undefined, undefined
    ]);
    const [error, setError] = useState<string | null>(null);
    const [elapsed, setElapsed] = useState(0);

    const pulseAnim = useSharedValue(0.6);

    useEffect(() => {
        pulseAnim.value = withRepeat(
            withTiming(1, { duration: 1000, easing: Easing.inOut(Easing.ease) }),
            -1,
            true
        );
    }, []);

    const pulseStyle = useAnimatedStyle(() => ({
        opacity: pulseAnim.value,
    }));

    // Timer
    useEffect(() => {
        const timer = setInterval(() => setElapsed((e) => e + 1), 1000);
        return () => clearInterval(timer);
    }, []);

    // Simulate sequential agent execution
    useEffect(() => {
        runPipeline();
    }, []);

    async function runPipeline() {
        // Animate agents sequentially while the API runs
        const animateAgent = (index: number, delay: number) =>
            new Promise<void>((resolve) => {
                setTimeout(() => {
                    setAgentStatuses((prev) => {
                        const next = [...prev];
                        next[index] = 'running';
                        return next;
                    });
                    resolve();
                }, delay);
            });

        const completeAgent = (index: number, output: string, delay: number) =>
            new Promise<void>((resolve) => {
                setTimeout(() => {
                    setAgentStatuses((prev) => {
                        const next = [...prev];
                        next[index] = 'complete';
                        return next;
                    });
                    setAgentOutputs((prev) => {
                        const next = [...prev];
                        next[index] = output;
                        return next;
                    });
                    resolve();
                }, delay);
            });

        // Start animation sequence
        await animateAgent(0, 500);

        try {
            // Fire the actual API call
            const payload = {
                session_id: sessionId,
                answers,
            };

            const resultPromise = isMock
                ? daqService.submitMockAnswers(payload)
                : daqService.submitAnswers(payload);

            // Animate while waiting
            await completeAgent(0, 'Market regime analyzed', 3000);
            await animateAgent(1, 200);
            await completeAgent(1, 'Risk profile classified', 4000);
            await animateAgent(2, 200);
            await completeAgent(2, 'News insights gathered', 1500);

            // Wait for actual result
            const result: PipelineResult = await resultPromise;

            await animateAgent(3, 200);
            await completeAgent(3, 'Portfolio optimized', 1500);

            await animateAgent(4, 200);
            await completeAgent(4, 'Risk audit complete', 1500);

            // Navigate to results
            setTimeout(() => {
                router.replace({
                    pathname: '/daq/results',
                    params: { result: JSON.stringify(result) },
                });
            }, 1000);
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Pipeline execution failed');
            setAgentStatuses((prev) =>
                prev.map((s) => (s === 'running' ? 'error' : s === 'pending' ? 'error' : s))
            );
        }
    }

    return (
        <View style={styles.container}>
            <LinearGradient
                colors={[Colors.dark.primary + '20', Colors.dark.background]}
                style={styles.headerGradient}
            />

            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                {/* Header */}
                <Animated.View style={pulseStyle}>
                    <Text style={styles.title}>🐉 HYDRA Pipeline Running</Text>
                </Animated.View>
                <Text style={styles.subtitle}>
                    HYDRA agents working sequentially to build your portfolio
                </Text>
                <Text style={styles.timer}>⏱ {elapsed}s elapsed</Text>

                {/* Agent Cards */}
                <View style={styles.agentsSection}>
                    {AGENTS.map((agent, i) => (
                        <React.Fragment key={agent.num}>
                            <AgentCard
                                name={agent.name}
                                description={agent.desc}
                                agentNumber={agent.num}
                                status={agentStatuses[i]}
                                output={agentOutputs[i]}
                            />
                            {i < AGENTS.length - 1 && (
                                <View style={styles.connector}>
                                    <View style={[
                                        styles.connectorDot,
                                        agentStatuses[i] === 'complete' && styles.connectorDotActive,
                                    ]} />
                                    <View style={[
                                        styles.connectorLine,
                                        agentStatuses[i] === 'complete' && styles.connectorLineActive,
                                    ]} />
                                    <View style={[
                                        styles.connectorDot,
                                        agentStatuses[i + 1] !== 'pending' && styles.connectorDotActive,
                                    ]} />
                                </View>
                            )}
                        </React.Fragment>
                    ))}
                </View>

                {/* Error */}
                {error && (
                    <View style={styles.errorBox}>
                        <Text style={styles.errorText}>❌ {error}</Text>
                    </View>
                )}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.dark.background },
    headerGradient: { position: 'absolute', top: 0, left: 0, right: 0, height: 200 },
    scrollContent: { paddingHorizontal: Layout.screenPadding, paddingTop: 60, paddingBottom: 100 },
    title: { ...Typography.displayMedium, color: Colors.dark.text, textAlign: 'center' },
    subtitle: { ...Typography.bodyMedium, color: Colors.dark.textSecondary, textAlign: 'center', marginTop: Spacing.sm, marginBottom: Spacing.sm },
    timer: { ...Typography.labelLarge, color: Colors.dark.accent, textAlign: 'center', marginBottom: Spacing.xl },
    agentsSection: { marginTop: Spacing.md },
    connector: { alignItems: 'center', height: 24, justifyContent: 'center' },
    connectorDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: Colors.dark.textTertiary },
    connectorDotActive: { backgroundColor: Colors.dark.success },
    connectorLine: { width: 2, height: 12, backgroundColor: Colors.dark.textTertiary },
    connectorLineActive: { backgroundColor: Colors.dark.success },
    errorBox: { marginTop: Spacing.lg, padding: Spacing.md, backgroundColor: Colors.dark.danger + '20', borderRadius: 12 },
    errorText: { ...Typography.bodyMedium, color: Colors.dark.danger, textAlign: 'center' },
});
