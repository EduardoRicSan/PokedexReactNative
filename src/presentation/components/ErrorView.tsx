import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppError } from '../../domain/errors/AppError';
import { colors } from '../theme/colors';
import { radius, spacing } from '../theme/spacing';
import { typography } from '../theme/typography';

interface ErrorViewProps {
  readonly error: AppError;
  readonly onRetry: () => void;
}

/**
 * Centralized error -> copy mapping (bonus: "centralized error handling
 * and friendly messages"). Every screen renders errors through this one
 * component instead of writing its own ad-hoc message, so the copy stays
 * consistent and only needs to be updated in one place.
 */
export function ErrorView({ error, onRetry }: ErrorViewProps): React.JSX.Element {
  const { title, description } = describeError(error);

  return (
    <View style={styles.container}>
      <Text style={styles.emoji} accessibilityElementsHidden>
        ⚠️
      </Text>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
      <Pressable
        onPress={onRetry}
        style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
        accessibilityRole="button"
        accessibilityLabel="Retry"
      >
        <Text style={styles.buttonLabel}>Try again</Text>
      </Pressable>
    </View>
  );
}

function describeError(error: AppError): { title: string; description: string } {
  switch (error.kind) {
    case 'network':
      return {
        title: 'No connection',
        description: 'Check your internet connection and try again.',
      };
    case 'timeout':
      return {
        title: 'Taking too long',
        description: 'The request timed out. Please try again.',
      };
    case 'notFound':
      return {
        title: 'Not found',
        description: "We couldn't find that Pokémon.",
      };
    case 'storage':
      return {
        title: 'Storage issue',
        description: "We couldn't read your saved data.",
      };
    default:
      return {
        title: 'Something went wrong',
        description: 'An unexpected error occurred. Please try again.',
      };
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.xs,
  },
  emoji: { fontSize: 40, marginBottom: spacing.sm },
  title: { ...typography.heading, color: colors.textPrimary },
  description: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
  },
  button: {
    backgroundColor: colors.accent,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
  },
  buttonPressed: { opacity: 0.8 },
  buttonLabel: { ...typography.subheading, color: colors.textOnDark },
});
