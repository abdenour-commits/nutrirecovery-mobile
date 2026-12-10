import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, spacing } from '@/theme/tokens';

interface AppScreenProps {
  children: React.ReactNode;
  scroll?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
  contentStyle?: ViewStyle;
  header?: React.ReactNode;
  noPadding?: boolean;
}

export function AppScreen({
  children,
  scroll = true,
  refreshing = false,
  onRefresh,
  contentStyle,
  header,
  noPadding = false,
}: AppScreenProps) {
  return (
    <LinearGradient
      colors={[colors.bgPrimary, colors.bgDeep, '#140B0E']}
      locations={[0, 0.55, 1]}
      style={styles.root}
    >
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          {header}
          {scroll ? (
            <ScrollView
              style={styles.flex}
              contentContainerStyle={[
                styles.scrollContent,
                noPadding && styles.noPadding,
                contentStyle,
              ]}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              refreshControl={
                onRefresh ? (
                  <RefreshControl
                    refreshing={refreshing}
                    onRefresh={onRefresh}
                    tintColor={colors.goldBright}
                    colors={[colors.goldBright]}
                  />
                ) : undefined
              }
            >
              {children}
            </ScrollView>
          ) : (
            <View style={[styles.flex, !noPadding && styles.padded, contentStyle]}>
              {children}
            </View>
          )}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  safeArea: { flex: 1 },
  flex: { flex: 1 },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxxl + 24,
    gap: spacing.md,
  },
  padded: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  noPadding: {
    paddingHorizontal: 0,
    paddingTop: 0,
  },
});
