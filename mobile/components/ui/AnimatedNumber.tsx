/**
 * AnimatedNumber — Counts up/down when value changes
 */

import React, { useEffect, useState } from 'react';
import { Text, TextStyle } from 'react-native';
import Animated, {
    useSharedValue,
    useAnimatedProps,
    withTiming,
    useDerivedValue,
    runOnJS,
} from 'react-native-reanimated';
import { Colors, Typography } from '../../theme';

const AnimatedText = Animated.createAnimatedComponent(Text);

interface AnimatedNumberProps {
    value: number;
    prefix?: string;
    suffix?: string;
    decimals?: number;
    duration?: number;
    style?: TextStyle;
    format?: 'currency' | 'percent' | 'number';
}

export default function AnimatedNumber({
    value,
    prefix = '',
    suffix = '',
    decimals = 2,
    duration = 800,
    style,
    format = 'number',
}: AnimatedNumberProps) {
    const animatedValue = useSharedValue(0);
    const [displayValue, setDisplayValue] = useState('0');

    useEffect(() => {
        animatedValue.value = withTiming(value, { duration });
    }, [value]);

    useDerivedValue(() => {
        const v = animatedValue.value;
        let formatted: string;

        if (format === 'currency') {
            formatted = v.toLocaleString('en-US', {
                minimumFractionDigits: decimals,
                maximumFractionDigits: decimals,
            });
        } else if (format === 'percent') {
            formatted = (v * 100).toFixed(decimals);
        } else {
            formatted = v.toFixed(decimals);
        }

        runOnJS(setDisplayValue)(formatted);
    });

    const fullText =
        format === 'currency'
            ? `${prefix}$${displayValue}${suffix}`
            : format === 'percent'
                ? `${prefix}${displayValue}%${suffix}`
                : `${prefix}${displayValue}${suffix}`;

    return (
        <Text style={[defaultStyle, style]}>
            {fullText}
        </Text>
    );
}

const defaultStyle: TextStyle = {
    ...Typography.numberLarge,
    color: Colors.dark.text,
};
