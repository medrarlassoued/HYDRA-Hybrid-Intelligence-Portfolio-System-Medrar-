/**
 * Login Screen — HYDRA Premium Login
 * Features the HYDRA logo, navy-gold branding, biometric auth.
 */

import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Alert,
    Image,
} from 'react-native';
import { useRouter, Link } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import * as LocalAuthentication from 'expo-local-authentication';
import { Ionicons } from '@expo/vector-icons';
import AnimatedButton from '../../components/ui/AnimatedButton';
import GlassCard from '../../components/ui/GlassCard';
import { useAuth } from '../../contexts/AuthContext';
import { Colors, Typography, Spacing, BorderRadius } from '../../theme';

export default function LoginScreen() {
    const router = useRouter();
    const { login } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    async function handleLogin() {
        if (!email || !password) {
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }

        setLoading(true);
        try {
            await login({ email, password });
            router.replace('/(tabs)/dashboard');
        } catch (error: any) {
            Alert.alert(
                'Login Failed',
                error.response?.data?.detail || 'Invalid credentials'
            );
        } finally {
            setLoading(false);
        }
    }

    async function handleBiometric() {
        const hasHardware = await LocalAuthentication.hasHardwareAsync();
        if (!hasHardware) return;

        const result = await LocalAuthentication.authenticateAsync({
            promptMessage: 'Authenticate to continue',
            fallbackLabel: 'Use password',
        });

        if (result.success) {
            Alert.alert('Biometric', 'Biometric login requires saved credentials');
        }
    }

    return (
        <LinearGradient
            colors={[Colors.dark.background, '#0B1426', Colors.dark.background]}
            style={styles.container}
        >
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.keyboardView}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                >
                    {/* HYDRA Logo & Header */}
                    <View style={styles.header}>
                        <View style={styles.logoContainer}>
                            <Image
                                source={require('../../assets/images/hydra-logo.png')}
                                style={styles.logoImage}
                                resizeMode="contain"
                            />
                        </View>
                        <Text style={styles.brandName}>HYDRA</Text>
                        <Text style={styles.subtitle}>
                            Portfolio Management AI
                        </Text>
                    </View>

                    {/* Form */}
                    <GlassCard style={styles.formCard}>
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Email</Text>
                            <View style={styles.inputWrap}>
                                <Ionicons
                                    name="mail-outline"
                                    size={20}
                                    color={Colors.dark.textSecondary}
                                    style={styles.inputIcon}
                                />
                                <TextInput
                                    style={styles.input}
                                    placeholder="investor@example.com"
                                    placeholderTextColor={Colors.dark.textTertiary}
                                    value={email}
                                    onChangeText={setEmail}
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                    autoCorrect={false}
                                />
                            </View>
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Password</Text>
                            <View style={styles.inputWrap}>
                                <Ionicons
                                    name="lock-closed-outline"
                                    size={20}
                                    color={Colors.dark.textSecondary}
                                    style={styles.inputIcon}
                                />
                                <TextInput
                                    style={styles.input}
                                    placeholder="••••••••"
                                    placeholderTextColor={Colors.dark.textTertiary}
                                    value={password}
                                    onChangeText={setPassword}
                                    secureTextEntry={!showPassword}
                                />
                                <Ionicons
                                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                                    size={20}
                                    color={Colors.dark.textSecondary}
                                    onPress={() => setShowPassword(!showPassword)}
                                    style={styles.eyeIcon}
                                />
                            </View>
                        </View>

                        <AnimatedButton
                            title="Sign In"
                            variant="primary"
                            size="lg"
                            fullWidth
                            loading={loading}
                            onPress={handleLogin}
                            style={styles.loginBtn}
                        />

                        {/* Divider */}
                        <View style={styles.divider}>
                            <View style={styles.dividerLine} />
                            <Text style={styles.dividerText}>or</Text>
                            <View style={styles.dividerLine} />
                        </View>

                        {/* Biometric */}
                        <AnimatedButton
                            title="Use Biometrics"
                            variant="outline"
                            size="lg"
                            fullWidth
                            icon={
                                <Ionicons
                                    name="finger-print-outline"
                                    size={22}
                                    color={Colors.dark.primary}
                                />
                            }
                            onPress={handleBiometric}
                        />

                        {/* Bypass Login for Testing */}
                        <AnimatedButton
                            title="Bypass Login"
                            variant="outline"
                            size="lg"
                            fullWidth
                            style={{ marginTop: Spacing.md }}
                            icon={
                                <Ionicons
                                    name="log-in-outline"
                                    size={22}
                                    color={Colors.dark.primary}
                                />
                            }
                            onPress={() => router.replace('/(tabs)/dashboard')}
                        />
                    </GlassCard>

                    {/* Register link */}
                    <View style={styles.registerRow}>
                        <Text style={styles.registerText}>Don't have an account? </Text>
                        <Link href="/(auth)/register" style={styles.registerLink}>
                            Create Account
                        </Link>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    keyboardView: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
        paddingHorizontal: Spacing.xl,
        paddingVertical: Spacing.xxl,
    },
    header: {
        alignItems: 'center',
        marginBottom: Spacing.xl,
    },
    logoContainer: {
        width: 120,
        height: 120,
        borderRadius: 28,
        overflow: 'hidden',
        marginBottom: Spacing.md,
        backgroundColor: Colors.dark.surfaceElevated,
        alignItems: 'center',
        justifyContent: 'center',
    },
    logoImage: {
        width: 110,
        height: 110,
    },
    brandName: {
        fontSize: 36,
        fontWeight: '800',
        color: Colors.dark.primary,
        letterSpacing: 6,
        marginBottom: 4,
    },
    subtitle: {
        ...Typography.bodyMedium,
        color: Colors.dark.textSecondary,
        textAlign: 'center',
        letterSpacing: 1,
    },
    formCard: {
        marginBottom: Spacing.lg,
    },
    inputGroup: {
        marginBottom: Spacing.md,
    },
    label: {
        ...Typography.labelMedium,
        color: Colors.dark.textSecondary,
        marginBottom: Spacing.xs,
    },
    inputWrap: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.dark.surface,
        borderRadius: BorderRadius.md,
        borderWidth: 1,
        borderColor: Colors.dark.glassBorder,
        paddingHorizontal: Spacing.md,
    },
    inputIcon: {
        marginRight: Spacing.sm,
    },
    input: {
        flex: 1,
        height: 48,
        ...Typography.bodyLarge,
        color: Colors.dark.text,
    },
    eyeIcon: {
        padding: Spacing.xs,
    },
    loginBtn: {
        marginTop: Spacing.md,
    },
    divider: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: Spacing.lg,
    },
    dividerLine: {
        flex: 1,
        height: 1,
        backgroundColor: Colors.dark.glassBorder,
    },
    dividerText: {
        ...Typography.labelMedium,
        color: Colors.dark.textTertiary,
        paddingHorizontal: Spacing.md,
    },
    registerRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
    registerText: {
        ...Typography.bodyMedium,
        color: Colors.dark.textSecondary,
    },
    registerLink: {
        ...Typography.labelLarge,
        color: Colors.dark.primary,
    },
});
