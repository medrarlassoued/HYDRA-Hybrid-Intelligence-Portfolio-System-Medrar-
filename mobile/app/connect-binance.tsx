/**
 * Connect Binance Screen — API key entry & validation
 */

import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    StyleSheet,
    ScrollView,
    Alert,
    KeyboardAvoidingView,
    Platform,
    Switch,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import GlassCard from '../components/ui/GlassCard';
import AnimatedButton from '../components/ui/AnimatedButton';
import { useAuth } from '../contexts/AuthContext';
import { portfolioService } from '../services/portfolioService';
import { Colors, Typography, Spacing, Layout, BorderRadius } from '../theme';

export default function ConnectBinanceScreen() {
    const router = useRouter();
    const { updateUser } = useAuth();
    const [apiKey, setApiKey] = useState('');
    const [apiSecret, setApiSecret] = useState('');
    const [testnet, setTestnet] = useState(true);
    const [loading, setLoading] = useState(false);
    const [step, setStep] = useState<'input' | 'validating' | 'success'>('input');

    async function handleConnect() {
        if (!apiKey || !apiSecret) {
            Alert.alert('Error', 'Please enter both API Key and Secret');
            return;
        }

        setLoading(true);
        setStep('validating');
        try {
            const result = await portfolioService.connectBinance({
                api_key: apiKey,
                api_secret: apiSecret,
                testnet,
            });

            setStep('success');
            updateUser({ binance_connected: true });

            setTimeout(() => {
                router.back();
            }, 2000);
        } catch (error: any) {
            setStep('input');
            Alert.alert(
                'Connection Failed',
                error.response?.data?.detail || 'Invalid Binance API keys'
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <LinearGradient
            colors={[Colors.dark.background, '#0B1426']}
            style={styles.container}
        >
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    {/* Close */}
                    <View style={styles.topBar}>
                        <Ionicons
                            name="close"
                            size={28}
                            color={Colors.dark.textSecondary}
                            onPress={() => router.back()}
                        />
                    </View>

                    {step === 'success' ? (
                        // Success state
                        <View style={styles.successContent}>
                            <LinearGradient
                                colors={[Colors.dark.success, Colors.dark.successDim]}
                                style={styles.successIcon}
                            >
                                <Ionicons name="checkmark" size={48} color="#FFF" />
                            </LinearGradient>
                            <Text style={styles.successTitle}>Connected! 🎉</Text>
                            <Text style={styles.successDesc}>
                                Your Binance account is now linked.{'\n'}Returning to the app...
                            </Text>
                        </View>
                    ) : (
                        <>
                            {/* Header */}
                            <View style={styles.header}>
                                <Text style={styles.emoji}>🔐</Text>
                                <Text style={styles.title}>Connect Binance</Text>
                                <Text style={styles.subtitle}>
                                    Link your Binance account to enable real portfolio tracking and AI-powered rebalancing
                                </Text>
                            </View>

                            {/* Instructions */}
                            <GlassCard style={styles.infoCard}>
                                <Text style={styles.infoTitle}>How to get API keys:</Text>
                                <Text style={styles.infoStep}>1. Log in to Binance.com</Text>
                                <Text style={styles.infoStep}>2. Go to API Management</Text>
                                <Text style={styles.infoStep}>3. Create a new API key</Text>
                                <Text style={styles.infoStep}>4. Enable "Read" permission (required)</Text>
                                <Text style={styles.infoStep}>5. Enable "Spot Trading" (optional, for rebalancing)</Text>
                            </GlassCard>

                            {/* Form */}
                            <GlassCard>
                                {/* Testnet toggle */}
                                <View style={styles.toggleRow}>
                                    <View style={styles.toggleInfo}>
                                        <Text style={styles.toggleLabel}>Use Testnet</Text>
                                        <Text style={styles.toggleDesc}>Safe mode with fake money</Text>
                                    </View>
                                    <Switch
                                        value={testnet}
                                        onValueChange={setTestnet}
                                        trackColor={{ false: Colors.dark.glass, true: Colors.dark.primary + '60' }}
                                        thumbColor={testnet ? Colors.dark.primary : Colors.dark.textTertiary}
                                    />
                                </View>

                                {/* API Key */}
                                <View style={styles.inputGroup}>
                                    <Text style={styles.label}>API Key</Text>
                                    <View style={styles.inputWrap}>
                                        <Ionicons name="key-outline" size={18} color={Colors.dark.textSecondary} style={styles.inputIcon} />
                                        <TextInput
                                            style={styles.input}
                                            placeholder="Enter your Binance API key"
                                            placeholderTextColor={Colors.dark.textTertiary}
                                            value={apiKey}
                                            onChangeText={setApiKey}
                                            autoCapitalize="none"
                                            autoCorrect={false}
                                        />
                                    </View>
                                </View>

                                {/* API Secret */}
                                <View style={styles.inputGroup}>
                                    <Text style={styles.label}>API Secret</Text>
                                    <View style={styles.inputWrap}>
                                        <Ionicons name="lock-closed-outline" size={18} color={Colors.dark.textSecondary} style={styles.inputIcon} />
                                        <TextInput
                                            style={styles.input}
                                            placeholder="Enter your Binance API secret"
                                            placeholderTextColor={Colors.dark.textTertiary}
                                            value={apiSecret}
                                            onChangeText={setApiSecret}
                                            autoCapitalize="none"
                                            autoCorrect={false}
                                            secureTextEntry
                                        />
                                    </View>
                                </View>

                                <AnimatedButton
                                    title={step === 'validating' ? 'Validating...' : 'Connect Account'}
                                    variant="primary"
                                    size="lg"
                                    fullWidth
                                    loading={loading}
                                    icon={<Ionicons name="link" size={18} color="#FFF" style={{ marginRight: 6 }} />}
                                    onPress={handleConnect}
                                    style={{ marginTop: Spacing.md }}
                                />
                            </GlassCard>

                            {/* Security note */}
                            <View style={styles.securityNote}>
                                <Ionicons name="shield-checkmark" size={16} color={Colors.dark.success} />
                                <Text style={styles.securityText}>
                                    Keys are encrypted with AES-256 and never shared. We recommend read-only keys.
                                </Text>
                            </View>
                        </>
                    )}
                </ScrollView>
            </KeyboardAvoidingView>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    scrollContent: { paddingHorizontal: Layout.screenPadding, paddingTop: 20, paddingBottom: 40 },
    topBar: { alignItems: 'flex-end', paddingTop: 40, marginBottom: Spacing.md },
    header: { alignItems: 'center', marginBottom: Spacing.xl },
    emoji: { fontSize: 48, marginBottom: Spacing.md },
    title: { ...Typography.displayMedium, color: Colors.dark.text },
    subtitle: { ...Typography.bodyMedium, color: Colors.dark.textSecondary, textAlign: 'center', marginTop: Spacing.sm, lineHeight: 22 },
    infoCard: { marginBottom: Spacing.lg },
    infoTitle: { ...Typography.labelLarge, color: Colors.dark.text, marginBottom: Spacing.sm },
    infoStep: { ...Typography.bodySmall, color: Colors.dark.textSecondary, marginBottom: 4, lineHeight: 18 },
    toggleRow: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.lg, paddingBottom: Spacing.md, borderBottomWidth: 1, borderBottomColor: Colors.dark.glassBorder },
    toggleInfo: { flex: 1 },
    toggleLabel: { ...Typography.labelLarge, color: Colors.dark.text },
    toggleDesc: { ...Typography.bodySmall, color: Colors.dark.textSecondary },
    inputGroup: { marginBottom: Spacing.md },
    label: { ...Typography.labelMedium, color: Colors.dark.textSecondary, marginBottom: Spacing.xs },
    inputWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.dark.surface, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.dark.glassBorder, paddingHorizontal: Spacing.md },
    inputIcon: { marginRight: Spacing.sm },
    input: { flex: 1, height: 48, ...Typography.bodyLarge, color: Colors.dark.text },
    securityNote: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginTop: Spacing.lg, paddingHorizontal: Spacing.sm },
    securityText: { ...Typography.bodySmall, color: Colors.dark.textSecondary, flex: 1, lineHeight: 18 },
    successContent: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 120 },
    successIcon: { width: 96, height: 96, borderRadius: 48, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.xl },
    successTitle: { ...Typography.displayMedium, color: Colors.dark.text, marginBottom: Spacing.sm },
    successDesc: { ...Typography.bodyLarge, color: Colors.dark.textSecondary, textAlign: 'center', lineHeight: 24 },
});
