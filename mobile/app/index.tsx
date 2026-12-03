/**
 * Splash / Index — Auto-login redirect
 */

import { useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../contexts/AuthContext';
import { Colors, Typography, Spacing } from '../theme';

export default function IndexScreen() {
    const router = useRouter();
    const { isAuthenticated, isLoading } = useAuth();

    useEffect(() => {
        if (!isLoading) {
            if (isAuthenticated) {
                router.replace('/(tabs)/dashboard');
            } else {
                router.replace('/onboarding');
            }
        }
    }, [isLoading, isAuthenticated]);

    return (
        <LinearGradient
            colors={[Colors.dark.background, '#1A1040', Colors.dark.background]}
            style={styles.container}
        >
            <View style={styles.content}>
                <Text style={styles.logo}>🧠</Text>
                <Text style={styles.title}>Hybrid Intelligence</Text>
                <Text style={styles.subtitle}>Portfolio System</Text>
                <ActivityIndicator
                    size="large"
                    color={Colors.dark.primary}
                    style={styles.loader}
                />
            </View>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    content: {
        alignItems: 'center',
    },
    logo: {
        fontSize: 64,
        marginBottom: Spacing.lg,
    },
    title: {
        ...Typography.displayMedium,
        color: Colors.dark.text,
        textAlign: 'center',
    },
    subtitle: {
        ...Typography.headlineSmall,
        color: Colors.dark.primaryLight,
        marginTop: Spacing.xs,
    },
    loader: {
        marginTop: Spacing.xxl,
    },
});
