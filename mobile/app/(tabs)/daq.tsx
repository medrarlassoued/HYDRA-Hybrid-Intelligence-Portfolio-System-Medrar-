/**
 * DAQ (AI Advisor) Tab — Start questionnaire flow
 */

import React, { useState } from 'react';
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
import GlassCard from '../../components/ui/GlassCard';
import AnimatedButton from '../../components/ui/AnimatedButton';
import AgentCard from '../../components/ui/AgentCard';
import { daqService } from '../../services/daqService';
import apiClient from '../../services/apiClient';
import { Colors, Typography, Spacing, Layout, BorderRadius } from '../../theme';
import type { DAQStartResponse } from '../../types/api';

export default function DAQScreen() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [connectionStatus, setConnectionStatus] = useState<'checking' | 'ok' | 'error'>('checking');

    // Check backend connectivity on mount (with retries)
    React.useEffect(() => {
        checkConnection();
    }, []);

    async function checkConnection() {
        for (let attempt = 1; attempt <= 3; attempt++) {
            try {
                const data = await apiClient.get<{ status: string }>('/api/health');
                if (data?.status === 'healthy') {
                    setConnectionStatus('ok');
                    return;
                }
            } catch {
                // Wait 1s before retry
                if (attempt < 3) await new Promise(r => setTimeout(r, 1000));
            }
        }
        setConnectionStatus('error');
    }

    async function startSession(isMock: boolean = false) {
        setLoading(true);
        try {
            const response: DAQStartResponse = await daqService.startSession(isMock);
            // Navigate to questions with session data
            router.push({
                pathname: '/daq/questions',
                params: {
                    sessionId: response.session_id,
                    questions: JSON.stringify(response.questions),
                    marketContext: JSON.stringify(response.market_context),
                },
            });
        } catch (error: any) {
            let errorTitle = 'AI Analysis Failed';
            let errorMsg = 'An unexpected error occurred.';

            if (error.code === 'ERR_NETWORK' || error.code === 'ECONNREFUSED') {
                errorTitle = '🔌 Cannot Connect to Server';
                errorMsg = 'The AI backend is not reachable.\n\n'
                    + '1. Make sure the backend is running:\n'
                    + '   python -m uvicorn api.server:app --host 0.0.0.0 --port 8000\n\n'
                    + '2. Make sure your phone and PC are on the same WiFi network\n\n'
                    + '3. Check the IP address in mobile/services/apiClient.ts';
            } else if (error.code === 'ECONNABORTED') {
                errorTitle = '⏰ Request Timed Out';
                errorMsg = 'The AI pipeline is taking too long. This could mean:\n\n'
                    + '1. The backend server is overloaded\n'
                    + '2. Your phone cannot reach the server IP\n'
                    + '3. The API keys (Gemini, etc.) might be invalid';
            } else if (error.response?.status === 401) {
                errorTitle = '🔒 Authentication Error';
                errorMsg = 'Your session has expired. Please log in again.';
            } else if (error.response?.data?.detail) {
                errorMsg = error.response.data.detail;
            }

            Alert.alert(errorTitle, errorMsg);
            setConnectionStatus('error');
        } finally {
            setLoading(false);
        }
    }

    return (
        <View style={styles.container}>
            <LinearGradient
                colors={[Colors.dark.primary + '25', Colors.dark.background]}
                style={styles.headerGradient}
            />
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                <Text style={styles.screenTitle}>AI Advisor</Text>
                <Text style={styles.screenSubtitle}>
                    HYDRA 5-Agent Intelligence Pipeline
                </Text>

                {/* Pipeline visualization */}
                <View style={styles.pipelineSection}>
                    <AgentCard
                        name="Agent 1: Macro Intelligence"
                        description="Market regime detection, volatility analysis"
                        agentNumber={1}
                        status="pending"
                    />
                    <View style={styles.connector} />
                    <AgentCard
                        name="Agent 2: Behavioral Profiling"
                        description="Dynamic risk assessment questions"
                        agentNumber={2}
                        status="pending"
                    />
                    <View style={styles.connector} />
                    <View style={styles.connector} />
                    <AgentCard
                        name="Agent 3: News Intelligence"
                        description="Real-time news analysis and sentiment tracking"
                        agentNumber={3}
                        status="pending"
                    />
                    <View style={styles.connector} />
                    <AgentCard
                        name="Agent 4: Portfolio Optimizer"
                        description="Mean-variance optimization + Monte Carlo"
                        agentNumber={4}
                        status="pending"
                    />
                    <View style={styles.connector} />
                    <AgentCard
                        name="Agent 5: Risk Supervisor"
                        description="CRO-level safety validation"
                        agentNumber={5}
                        status="pending"
                    />
                </View>

                {/* How it works */}
                <GlassCard style={styles.infoCard}>
                    <Text style={styles.infoTitle}>How It Works</Text>
                    <View style={styles.step}>
                        <View style={styles.stepBadge}>
                            <Text style={styles.stepNum}>1</Text>
                        </View>
                        <Text style={styles.stepText}>
                            Agent 1 analyzes the current market — regime, volatility, macro environment
                        </Text>
                    </View>
                    <View style={styles.step}>
                        <View style={styles.stepBadge}>
                            <Text style={styles.stepNum}>2</Text>
                        </View>
                        <Text style={styles.stepText}>
                            Agent 2 generates dynamic scenario-based questions based on the market state
                        </Text>
                    </View>
                    <View style={styles.step}>
                        <View style={styles.stepBadge}>
                            <Text style={styles.stepNum}>3</Text>
                        </View>
                        <Text style={styles.stepText}>
                            Agent 3 curates actionable market news and sentiment
                        </Text>
                    </View>
                    <View style={styles.step}>
                        <View style={styles.stepBadge}>
                            <Text style={styles.stepNum}>4</Text>
                        </View>
                        <Text style={styles.stepText}>
                            You answer 4 behavioral questions to determine your risk profile
                        </Text>
                    </View>
                    <View style={styles.step}>
                        <View style={styles.stepBadge}>
                            <Text style={styles.stepNum}>5</Text>
                        </View>
                        <Text style={styles.stepText}>
                            Agents 4 & 5 optimize and validate your personalized portfolio
                        </Text>
                    </View>
                </GlassCard>

                {/* Connection Status */}
                {connectionStatus === 'error' && (
                    <View style={styles.connectionBanner}>
                        <Ionicons name="warning" size={18} color={Colors.dark.warning} />
                        <Text style={styles.connectionText}>
                            Cannot reach backend server
                        </Text>
                        <AnimatedButton
                            title="Retry"
                            variant="outline"
                            size="sm"
                            onPress={checkConnection}
                        />
                    </View>
                )}

                {connectionStatus === 'ok' && (
                    <View style={styles.connectedBanner}>
                        <Ionicons name="checkmark-circle" size={16} color={Colors.dark.success} />
                        <Text style={styles.connectedText}>Backend connected</Text>
                    </View>
                )}

                {/* Start button */}
                <AnimatedButton
                    title="Start AI Analysis"
                    variant="primary"
                    size="lg"
                    fullWidth
                    loading={loading}
                    icon={<Ionicons name="sparkles" size={20} color={Colors.dark.textInverse} style={{ marginRight: 6 }} />}
                    onPress={() => startSession(false)}
                    style={styles.startBtn}
                />
                <AnimatedButton
                    title="Start Fast Mock Analysis"
                    variant="outline"
                    size="md"
                    fullWidth
                    icon={<Ionicons name="speedometer-outline" size={18} color={Colors.dark.primary} style={{ marginRight: 6 }} />}
                    onPress={() => startSession(true)}
                    style={{ marginBottom: Spacing.xl }}
                />

                <Text style={styles.disclaimer}>
                    ⏱ Analysis takes 30-60 seconds. HYDRA's 5 AI agents will work sequentially to produce a hedge-fund-grade portfolio recommendation.
                </Text>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.dark.background },
    headerGradient: { position: 'absolute', top: 0, left: 0, right: 0, height: 250 },
    scrollContent: { paddingHorizontal: Layout.screenPadding, paddingTop: 60, paddingBottom: 100 },
    screenTitle: { ...Typography.displayMedium, color: Colors.dark.text },
    screenSubtitle: { ...Typography.bodyLarge, color: Colors.dark.primaryLight, marginTop: 4, marginBottom: Spacing.xl },
    pipelineSection: { marginBottom: Spacing.xl },
    connector: {
        width: 2,
        height: 16,
        backgroundColor: Colors.dark.glassBorder,
        alignSelf: 'center',
        marginVertical: -4,
    },
    infoCard: { marginBottom: Spacing.xl },
    infoTitle: { ...Typography.headlineSmall, color: Colors.dark.text, marginBottom: Spacing.md },
    step: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: Spacing.md },
    stepBadge: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: Colors.dark.primary + '30',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: Spacing.md,
        marginTop: 2,
    },
    stepNum: { ...Typography.labelMedium, color: Colors.dark.primary },
    stepText: { ...Typography.bodyMedium, color: Colors.dark.textSecondary, flex: 1, lineHeight: 20 },
    connectionBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.dark.warning + '15',
        borderWidth: 1,
        borderColor: Colors.dark.warning + '40',
        borderRadius: BorderRadius.md,
        padding: Spacing.md,
        marginBottom: Spacing.md,
        gap: Spacing.sm,
    },
    connectionText: { ...Typography.bodySmall, color: Colors.dark.warning, flex: 1 },
    connectedBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.xs,
        marginBottom: Spacing.md,
        justifyContent: 'center',
    },
    connectedText: { ...Typography.labelSmall, color: Colors.dark.success },
    startBtn: { marginBottom: Spacing.md },
    disclaimer: { ...Typography.bodySmall, color: Colors.dark.textTertiary, textAlign: 'center', lineHeight: 18 },
});
