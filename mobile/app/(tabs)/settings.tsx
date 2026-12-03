/**
 * Settings Screen
 */

import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Alert,
    Pressable,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import GlassCard from '../../components/ui/GlassCard';
import AnimatedButton from '../../components/ui/AnimatedButton';
import { useAuth } from '../../contexts/AuthContext';
import { Colors, Typography, Spacing, Layout, BorderRadius } from '../../theme';

export default function SettingsScreen() {
    const router = useRouter();
    const { user, logout } = useAuth();

    async function handleLogout() {
        Alert.alert('Logout', 'Are you sure you want to sign out?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Sign Out',
                style: 'destructive',
                onPress: async () => {
                    await logout();
                    router.replace('/(auth)/login');
                },
            },
        ]);
    }

    return (
        <View style={styles.container}>
            <LinearGradient
                colors={[Colors.dark.surfaceElevated, Colors.dark.background]}
                style={styles.headerGradient}
            />
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                <Text style={styles.screenTitle}>Settings</Text>

                {/* Profile */}
                <GlassCard style={styles.profileCard}>
                    <View style={styles.profileRow}>
                        <LinearGradient
                            colors={['#1A2D54', Colors.dark.primary]}
                            style={styles.avatar}
                        >
                            <Text style={styles.avatarText}>
                                {(user?.name || 'U').charAt(0).toUpperCase()}
                            </Text>
                        </LinearGradient>
                        <View style={styles.profileInfo}>
                            <Text style={styles.profileName}>{user?.name || 'Investor'}</Text>
                            <Text style={styles.profileEmail}>{user?.email || ''}</Text>
                        </View>
                    </View>
                </GlassCard>

                {/* Binance */}
                <Text style={styles.sectionTitle}>Binance Connection</Text>
                <GlassCard style={styles.settingCard} gradient={false} padding={0}>
                    <SettingRow
                        icon="link-outline"
                        iconColor={Colors.dark.accent}
                        label="Connect Binance"
                        value={user?.binance_connected ? 'Connected ✅' : 'Not connected'}
                        onPress={() => router.push('/connect-binance')}
                    />
                </GlassCard>

                {/* Account */}
                <Text style={styles.sectionTitle}>Account</Text>
                <GlassCard style={styles.settingCard} gradient={false} padding={0}>
                    <SettingRow icon="person-outline" iconColor={Colors.dark.primaryLight} label="Profile" value={user?.name || ''} />
                    <SettingRow icon="finger-print-outline" iconColor={Colors.dark.success} label="Biometric Lock" value="Enabled" />
                    <SettingRow icon="notifications-outline" iconColor={Colors.dark.warning} label="Notifications" value="On" />
                </GlassCard>

                {/* About */}
                <Text style={styles.sectionTitle}>About</Text>
                <GlassCard style={styles.settingCard} gradient={false} padding={0}>
                    <SettingRow icon="information-circle-outline" iconColor={Colors.dark.textSecondary} label="Version" value="1.0.0" />
                    <SettingRow icon="code-slash-outline" iconColor={Colors.dark.textSecondary} label="Build" value="HYDRA Edition" />
                    <SettingRow icon="shield-checkmark-outline" iconColor={Colors.dark.textSecondary} label="Security" value="AES-256 Encryption" />
                </GlassCard>

                {/* Logout */}
                <AnimatedButton
                    title="Sign Out"
                    variant="outline"
                    size="lg"
                    fullWidth
                    icon={<Ionicons name="log-out-outline" size={18} color={Colors.dark.danger} />}
                    textStyle={{ color: Colors.dark.danger }}
                    onPress={handleLogout}
                    style={styles.logoutBtn}
                />

                <Text style={styles.footer}>
                    HYDRA — Portfolio Management AI\n© 2026
                </Text>
            </ScrollView>
        </View>
    );
}

function SettingRow({
    icon,
    iconColor,
    label,
    value,
    onPress,
}: {
    icon: keyof typeof Ionicons.glyphMap;
    iconColor: string;
    label: string;
    value: string;
    onPress?: () => void;
}) {
    return (
        <Pressable style={styles.settingRow} onPress={onPress}>
            <View style={[styles.settingIcon, { backgroundColor: iconColor + '20' }]}>
                <Ionicons name={icon} size={18} color={iconColor} />
            </View>
            <Text style={styles.settingLabel}>{label}</Text>
            <Text style={styles.settingValue}>{value}</Text>
            {onPress && (
                <Ionicons name="chevron-forward" size={16} color={Colors.dark.textTertiary} />
            )}
        </Pressable>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.dark.background },
    headerGradient: { position: 'absolute', top: 0, left: 0, right: 0, height: 150 },
    scrollContent: { paddingHorizontal: Layout.screenPadding, paddingTop: 60, paddingBottom: 100 },
    screenTitle: { ...Typography.displayMedium, color: Colors.dark.text, marginBottom: Spacing.xl },
    profileCard: { marginBottom: Spacing.xl },
    profileRow: { flexDirection: 'row', alignItems: 'center' },
    avatar: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', marginRight: Spacing.md },
    avatarText: { ...Typography.headlineLarge, color: '#FFF' },
    profileInfo: { flex: 1 },
    profileName: { ...Typography.headlineMedium, color: Colors.dark.text },
    profileEmail: { ...Typography.bodyMedium, color: Colors.dark.textSecondary, marginTop: 2 },
    sectionTitle: { ...Typography.labelSmall, color: Colors.dark.textTertiary, marginBottom: Spacing.sm, marginTop: Spacing.md },
    settingCard: { marginBottom: Spacing.sm },
    settingRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: Spacing.md, borderBottomWidth: 1, borderBottomColor: Colors.dark.glassBorder },
    settingIcon: { width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center', marginRight: Spacing.md },
    settingLabel: { ...Typography.bodyLarge, color: Colors.dark.text, flex: 1 },
    settingValue: { ...Typography.bodySmall, color: Colors.dark.textSecondary, marginRight: Spacing.xs },
    logoutBtn: { marginTop: Spacing.xl, borderColor: Colors.dark.danger },
    footer: { ...Typography.bodySmall, color: Colors.dark.textTertiary, textAlign: 'center', marginTop: Spacing.xl, lineHeight: 18 },
});
