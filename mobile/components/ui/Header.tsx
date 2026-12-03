/**
 * Header — Screen header with back button + title
 */

import React, { ReactNode } from 'react';
import { View, Text, StyleSheet, Pressable, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, Layout } from '../../theme';

interface HeaderProps {
    title: string;
    subtitle?: string;
    showBack?: boolean;
    rightAction?: ReactNode;
    transparent?: boolean;
}

export default function Header({
    title,
    subtitle,
    showBack = false,
    rightAction,
    transparent = false,
}: HeaderProps) {
    const router = useRouter();

    return (
        <View style={[styles.container, transparent && styles.transparent]}>
            <View style={styles.left}>
                {showBack && (
                    <Pressable onPress={() => router.back()} style={styles.backBtn}>
                        <Ionicons name="chevron-back" size={24} color={Colors.dark.text} />
                    </Pressable>
                )}
            </View>

            <View style={styles.center}>
                <Text style={styles.title} numberOfLines={1}>{title}</Text>
                {subtitle && (
                    <Text style={styles.subtitle} numberOfLines={1}>{subtitle}</Text>
                )}
            </View>

            <View style={styles.right}>
                {rightAction}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: Layout.screenPadding,
        paddingTop: Platform.OS === 'ios' ? 56 : 40,
        paddingBottom: Spacing.sm,
        backgroundColor: Colors.dark.background,
    },
    transparent: {
        backgroundColor: 'transparent',
    },
    left: {
        width: 48,
        alignItems: 'flex-start',
    },
    center: {
        flex: 1,
        alignItems: 'center',
    },
    right: {
        width: 48,
        alignItems: 'flex-end',
    },
    backBtn: {
        width: 36,
        height: 36,
        borderRadius: 12,
        backgroundColor: Colors.dark.glass,
        alignItems: 'center',
        justifyContent: 'center',
    },
    title: {
        ...Typography.headlineSmall,
        color: Colors.dark.text,
    },
    subtitle: {
        ...Typography.bodySmall,
        color: Colors.dark.textSecondary,
        marginTop: 1,
    },
});
