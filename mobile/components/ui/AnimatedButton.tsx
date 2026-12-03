/**
 * AnimatedButton — HYDRA premium button system
 * Gold gradient primary, navy secondary, all with haptic feedback.
 */

import React, { ReactNode } from 'react';
import {
    Pressable,
    StyleSheet,
    Text,
    ViewStyle,
    TextStyle,
    ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withSpring,
} from 'react-native-reanimated';
import { Colors, Typography, BorderRadius, Spacing } from '../../theme';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface AnimatedButtonProps {
    onPress: () => void;
    title?: string;
    children?: ReactNode;
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
    size?: 'sm' | 'md' | 'lg';
    loading?: boolean;
    disabled?: boolean;
    style?: ViewStyle;
    textStyle?: TextStyle;
    icon?: ReactNode;
    fullWidth?: boolean;
}

export default function AnimatedButton({
    onPress,
    title,
    children,
    variant = 'primary',
    size = 'md',
    loading = false,
    disabled = false,
    style,
    textStyle,
    icon,
    fullWidth = false,
}: AnimatedButtonProps) {
    const scale = useSharedValue(1);

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }],
    }));

    function handlePressIn() {
        scale.value = withSpring(0.96, { damping: 15, stiffness: 300 });
    }

    function handlePressOut() {
        scale.value = withSpring(1, { damping: 15, stiffness: 300 });
    }

    function handlePress() {
        if (!loading && !disabled) {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            onPress();
        }
    }

    const sizeStyles = sizes[size];
    const isDisabled = disabled || loading;

    const content = (
        <>
            {loading ? (
                <ActivityIndicator
                    size="small"
                    color={variant === 'outline' ? Colors.dark.primary : '#FFF'}
                />
            ) : (
                <>
                    {icon}
                    {title && (
                        <Text
                            style={[
                                styles.text,
                                sizeStyles.text,
                                variantTextColors[variant],
                                icon ? { marginLeft: 8 } : undefined,
                                textStyle,
                            ]}
                        >
                            {title}
                        </Text>
                    )}
                    {children}
                </>
            )}
        </>
    );

    return (
        <AnimatedPressable
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            onPress={handlePress}
            disabled={isDisabled}
            style={[
                animatedStyle,
                styles.base,
                sizeStyles.container,
                fullWidth && styles.fullWidth,
                isDisabled && styles.disabled,
                style,
            ]}
        >
            {variant === 'primary' ? (
                <LinearGradient
                    colors={[Colors.dark.primary, Colors.dark.primaryDark]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={[styles.gradient, sizeStyles.container]}
                >
                    {content}
                </LinearGradient>
            ) : (
                <Animated.View
                    style={[
                        styles.innerContainer,
                        sizeStyles.container,
                        variant === 'outline' && styles.outline,
                        variant === 'secondary' && styles.secondary,
                    ]}
                >
                    {content}
                </Animated.View>
            )}
        </AnimatedPressable>
    );
}

const sizes = {
    sm: {
        container: { height: 36, paddingHorizontal: Spacing.md, borderRadius: BorderRadius.sm },
        text: { fontSize: 13, fontWeight: '600' as const },
    },
    md: {
        container: { height: 48, paddingHorizontal: Spacing.lg, borderRadius: BorderRadius.md },
        text: { fontSize: 15, fontWeight: '600' as const },
    },
    lg: {
        container: { height: 56, paddingHorizontal: Spacing.xl, borderRadius: BorderRadius.lg },
        text: { fontSize: 17, fontWeight: '700' as const },
    },
};

const variantTextColors: Record<string, TextStyle> = {
    primary: { color: Colors.dark.textInverse },
    secondary: { color: Colors.dark.text },
    outline: { color: Colors.dark.primary },
    ghost: { color: Colors.dark.textSecondary },
};

const styles = StyleSheet.create({
    base: {
        overflow: 'hidden',
    },
    fullWidth: {
        width: '100%',
    },
    gradient: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    innerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    outline: {
        borderWidth: 1.5,
        borderColor: Colors.dark.primary,
        backgroundColor: 'transparent',
    },
    secondary: {
        backgroundColor: Colors.dark.surfaceElevated,
    },
    text: {
        letterSpacing: 0.3,
    },
    disabled: {
        opacity: 0.5,
    },
});
