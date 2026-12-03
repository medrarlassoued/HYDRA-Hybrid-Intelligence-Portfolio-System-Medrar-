/**
 * Register Screen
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
} from 'react-native';
import { useRouter, Link } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import AnimatedButton from '../../components/ui/AnimatedButton';
import GlassCard from '../../components/ui/GlassCard';
import { useAuth } from '../../contexts/AuthContext';
import { Colors, Typography, Spacing, BorderRadius } from '../../theme';

export default function RegisterScreen() {
    const router = useRouter();
    const { register } = useAuth();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);

    async function handleRegister() {
        if (!email || !password || !name) {
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }
        if (password !== confirmPassword) {
            Alert.alert('Error', 'Passwords do not match');
            return;
        }
        if (password.length < 6) {
            Alert.alert('Error', 'Password must be at least 6 characters');
            return;
        }

        setLoading(true);
        try {
            await register({ email, password, name });
            router.replace('/(tabs)/dashboard');
        } catch (error: any) {
            Alert.alert(
                'Registration Failed',
                error.response?.data?.detail || 'Could not create account'
            );
        } finally {
            setLoading(false);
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
                    <View style={styles.header}>
                        <Text style={styles.brandName}>HYDRA</Text>
                        <Text style={styles.title}>Create Account</Text>
                        <Text style={styles.subtitle}>
                            Join HYDRA — Portfolio Management AI
                        </Text>
                    </View>

                    <GlassCard style={styles.formCard}>
                        {/* Name */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Full Name</Text>
                            <View style={styles.inputWrap}>
                                <Ionicons name="person-outline" size={20} color={Colors.dark.textSecondary} style={styles.inputIcon} />
                                <TextInput
                                    style={styles.input}
                                    placeholder="Your name"
                                    placeholderTextColor={Colors.dark.textTertiary}
                                    value={name}
                                    onChangeText={setName}
                                    autoCapitalize="words"
                                />
                            </View>
                        </View>

                        {/* Email */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Email</Text>
                            <View style={styles.inputWrap}>
                                <Ionicons name="mail-outline" size={20} color={Colors.dark.textSecondary} style={styles.inputIcon} />
                                <TextInput
                                    style={styles.input}
                                    placeholder="investor@example.com"
                                    placeholderTextColor={Colors.dark.textTertiary}
                                    value={email}
                                    onChangeText={setEmail}
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                />
                            </View>
                        </View>

                        {/* Password */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Password</Text>
                            <View style={styles.inputWrap}>
                                <Ionicons name="lock-closed-outline" size={20} color={Colors.dark.textSecondary} style={styles.inputIcon} />
                                <TextInput
                                    style={styles.input}
                                    placeholder="Min 6 characters"
                                    placeholderTextColor={Colors.dark.textTertiary}
                                    value={password}
                                    onChangeText={setPassword}
                                    secureTextEntry
                                />
                            </View>
                        </View>

                        {/* Confirm */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Confirm Password</Text>
                            <View style={styles.inputWrap}>
                                <Ionicons name="shield-checkmark-outline" size={20} color={Colors.dark.textSecondary} style={styles.inputIcon} />
                                <TextInput
                                    style={styles.input}
                                    placeholder="Repeat password"
                                    placeholderTextColor={Colors.dark.textTertiary}
                                    value={confirmPassword}
                                    onChangeText={setConfirmPassword}
                                    secureTextEntry
                                />
                            </View>
                        </View>

                        <AnimatedButton
                            title="Create Account"
                            variant="primary"
                            size="lg"
                            fullWidth
                            loading={loading}
                            onPress={handleRegister}
                            style={{ marginTop: Spacing.md }}
                        />
                    </GlassCard>

                    <View style={styles.loginRow}>
                        <Text style={styles.loginText}>Already have an account? </Text>
                        <Link href="/(auth)/login" style={styles.loginLink}>Sign In</Link>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    keyboardView: { flex: 1 },
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
        paddingHorizontal: Spacing.xl,
        paddingVertical: Spacing.xxl,
    },
    header: { alignItems: 'center', marginBottom: Spacing.xxl },
    brandName: { fontSize: 28, fontWeight: '800', color: Colors.dark.primary, letterSpacing: 6, marginBottom: Spacing.sm },
    title: { ...Typography.displayMedium, color: Colors.dark.text },
    subtitle: {
        ...Typography.bodyMedium,
        color: Colors.dark.textSecondary,
        marginTop: Spacing.xs,
        textAlign: 'center',
    },
    formCard: { marginBottom: Spacing.lg },
    inputGroup: { marginBottom: Spacing.md },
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
    inputIcon: { marginRight: Spacing.sm },
    input: {
        flex: 1,
        height: 48,
        ...Typography.bodyLarge,
        color: Colors.dark.text,
    },
    loginRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
    loginText: { ...Typography.bodyMedium, color: Colors.dark.textSecondary },
    loginLink: { ...Typography.labelLarge, color: Colors.dark.primary },
});
