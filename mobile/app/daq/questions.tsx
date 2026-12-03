/**
 * DAQ Questions Screen — Swipeable question cards
 */

import React, { useState, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    Dimensions,
    Pressable,
    Alert,
    ScrollView,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withSpring,
} from 'react-native-reanimated';
import GlassCard from '../../components/ui/GlassCard';
import AnimatedButton from '../../components/ui/AnimatedButton';
import { Colors, Typography, Spacing, Layout, BorderRadius } from '../../theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function QuestionsScreen() {
    const router = useRouter();
    const params = useLocalSearchParams();
    const flatListRef = useRef<FlatList>(null);

    const sessionId = params.sessionId as string;
    const questions = JSON.parse((params.questions as string) || '[]');
    const marketContext = JSON.parse((params.marketContext as string) || '{}');

    const [currentIndex, setCurrentIndex] = useState(0);
    const [answers, setAnswers] = useState<Record<string, string>>({});

    function selectAnswer(questionId: string, value: string) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        setAnswers((prev) => ({ ...prev, [questionId]: value }));

        // Auto-advance after a short delay
        setTimeout(() => {
            if (currentIndex < questions.length - 1) {
                const next = currentIndex + 1;
                setCurrentIndex(next);
                flatListRef.current?.scrollToIndex({ index: next, animated: true });
            }
        }, 400);
    }

    function handleSubmit(isMock = false) {
        if (!isMock && Object.keys(answers).length < questions.length) {
            Alert.alert('Incomplete', 'Please answer all questions before submitting.');
            return;
        }

        const formattedAnswers = isMock ? [] : Object.entries(answers).map(([qId, val]) => ({
            question_id: qId,
            selected_value: val,
        }));

        router.push({
            pathname: '/daq/pipeline',
            params: {
                sessionId,
                isMock: isMock ? 'true' : 'false',
                answers: JSON.stringify(formattedAnswers),
            },
        });
    }

    const allAnswered = Object.keys(answers).length >= questions.length;

    return (
        <View style={styles.container}>
            <LinearGradient
                colors={[Colors.dark.primary + '30', Colors.dark.background]}
                style={styles.headerGradient}
            />

            {/* Progress */}
            <View style={styles.progressSection}>
                <Pressable onPress={() => router.back()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={24} color={Colors.dark.text} />
                </Pressable>
                <View style={styles.progressBar}>
                    <View
                        style={[
                            styles.progressFill,
                            { width: `${((currentIndex + 1) / questions.length) * 100}%` },
                        ]}
                    />
                </View>
                <Text style={styles.progressText}>
                    {currentIndex + 1}/{questions.length}
                </Text>
            </View>

            {/* Questions */}
            <FlatList
                ref={flatListRef}
                data={questions}
                keyExtractor={(item: any, i) => item.id || String(i)}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                scrollEnabled={false}
                renderItem={({ item, index }: { item: any; index: number }) => (
                    <View style={styles.questionSlide}>
                        <ScrollView
                            style={styles.questionContent}
                            contentContainerStyle={{ paddingBottom: 40 }}
                            showsVerticalScrollIndicator={false}
                        >
                            <Text style={styles.category}>
                                {item.category || 'Behavioral Assessment'}
                            </Text>
                            {item.scenario ? (
                                <Text style={styles.scenarioText}>{item.scenario}</Text>
                            ) : null}
                            <Text style={styles.questionText}>{item.question}</Text>

                            {/* Options */}
                            <View style={styles.optionsContainer}>
                                {(item.options || []).map((opt: any, oi: number) => {
                                    const isSelected = answers[item.id] === opt.value;
                                    return (
                                        <QuestionOption
                                            key={oi}
                                            label={opt.label}
                                            isSelected={isSelected}
                                            onPress={() => selectAnswer(item.id || String(index), opt.value)}
                                            index={oi}
                                        />
                                    );
                                })}
                            </View>
                        </ScrollView>
                    </View>
                )}
            />

            {/* Submit */}
            {allAnswered && (
                <View style={styles.submitSection}>
                    <AnimatedButton
                        title="Run AI Pipeline →"
                        variant="primary"
                        size="lg"
                        fullWidth
                        icon={<Ionicons name="rocket" size={18} color={Colors.dark.textInverse} style={{ marginRight: 6 }} />}
                        onPress={() => handleSubmit(false)}
                    />
                </View>
            )}
        </View>
    );
}

function QuestionOption({
    label,
    isSelected,
    onPress,
    index,
}: {
    label: string;
    isSelected: boolean;
    onPress: () => void;
    index: number;
}) {
    const scale = useSharedValue(1);

    const animStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }],
    }));

    return (
        <Animated.View style={animStyle}>
            <Pressable
                onPressIn={() => { scale.value = withSpring(0.97); }}
                onPressOut={() => { scale.value = withSpring(1); }}
                onPress={onPress}
                style={[
                    styles.option,
                    isSelected && styles.optionSelected,
                ]}
            >
                <View style={[styles.optionRadio, isSelected && styles.optionRadioSelected]}>
                    {isSelected && <View style={styles.optionRadioDot} />}
                </View>
                <Text style={[styles.optionLabel, isSelected && styles.optionLabelSelected]}>
                    {label}
                </Text>
            </Pressable>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.dark.background },
    headerGradient: { position: 'absolute', top: 0, left: 0, right: 0, height: 200 },
    progressSection: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: Layout.screenPadding,
        paddingTop: 56,
        gap: Spacing.md,
    },
    backBtn: { padding: 4 },
    progressBar: {
        flex: 1,
        height: 4,
        backgroundColor: Colors.dark.glass,
        borderRadius: 2,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        backgroundColor: Colors.dark.primary,
        borderRadius: 2,
    },
    progressText: {
        ...Typography.labelMedium,
        color: Colors.dark.textSecondary,
        minWidth: 30,
        textAlign: 'right',
    },
    questionSlide: {
        width: SCREEN_WIDTH,
        paddingHorizontal: Layout.screenPadding,
        paddingTop: Spacing.xxl,
    },
    questionContent: { flex: 1 },
    category: {
        ...Typography.labelSmall,
        color: Colors.dark.primary,
        marginBottom: Spacing.sm,
    },
    scenarioText: {
        ...Typography.bodyLarge,
        color: Colors.dark.textSecondary,
        marginBottom: Spacing.md,
        lineHeight: 24,
    },
    questionText: {
        ...Typography.headlineLarge,
        color: Colors.dark.text,
        lineHeight: 32,
        marginBottom: Spacing.xl,
    },
    optionsContainer: { gap: Spacing.sm },
    option: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: Spacing.md,
        backgroundColor: Colors.dark.glass,
        borderRadius: BorderRadius.md,
        borderWidth: 1,
        borderColor: Colors.dark.glassBorder,
    },
    optionSelected: {
        borderColor: Colors.dark.primary,
        backgroundColor: Colors.dark.primary + '15',
    },
    optionRadio: {
        width: 22,
        height: 22,
        borderRadius: 11,
        borderWidth: 2,
        borderColor: Colors.dark.textTertiary,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: Spacing.md,
    },
    optionRadioSelected: {
        borderColor: Colors.dark.primary,
    },
    optionRadioDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: Colors.dark.primary,
    },
    optionLabel: {
        ...Typography.bodyLarge,
        color: Colors.dark.textSecondary,
        flex: 1,
    },
    optionLabelSelected: {
        color: Colors.dark.text,
        fontWeight: '600',
    },
    submitSection: {
        paddingHorizontal: Layout.screenPadding,
        paddingBottom: Spacing.xxl,
        paddingTop: Spacing.md,
    },
});
