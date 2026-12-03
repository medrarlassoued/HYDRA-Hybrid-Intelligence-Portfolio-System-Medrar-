/**
 * GradientText — Text with linear gradient fill
 * Uses a simple approach that works without @react-native-masked-view
 */

import React from 'react';
import { Text, StyleSheet, TextStyle, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Typography } from '../../theme';

interface GradientTextProps {
    text: string;
    colors?: [string, string, ...string[]];
    style?: TextStyle;
}

/**
 * Since MaskedView requires a native module that might not be installed,
 * we use a simulated gradient approach: render the gradient behind text
 * with a semi-transparent overlay. For true gradient text, install
 * @react-native-masked-view/masked-view.
 */
export default function GradientText({
    text,
    colors = [Colors.dark.primary, Colors.dark.accent],
    style,
}: GradientTextProps) {
    return (
        <View style={styles.container}>
            <LinearGradient
                colors={colors}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={StyleSheet.absoluteFill}
            />
            <Text style={[styles.text, style, { opacity: 0.85 }]}>
                {text}
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        overflow: 'hidden',
        borderRadius: 4,
        alignSelf: 'flex-start',
    },
    text: {
        ...Typography.displayMedium,
        color: '#FFF',
        paddingHorizontal: 2,
    },
});
