import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Users } from 'lucide-react-native';
import { useAuthStore } from '@/store/authStore';
import { RootStackParamList } from '@/navigation/types';
import { colors, radii, spacing, typography } from '@/theme/tokens';

/**
 * Displays which player ID is currently targeted by queries (own ID for players,
 * or selected squad player for coaches/specialists/admins).
 */
export function PlayerTargetBanner() {
  const profile = useAuthStore((s) => s.profile);
  const selectedPlayerId = useAuthStore((s) => s.selectedPlayerId);
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  if (!profile || profile.role === 'player') {
    return null;
  }

  const targetId = selectedPlayerId || profile.id;
  const isSelf = targetId === profile.id;

  return (
    <View style={styles.banner}>
      <TouchableOpacity
        onPress={() => navigation.navigate('TeamsManagement')}
        style={styles.changeBtn}
      >
        <Text style={styles.changeText}>تغيير اللاعب</Text>
      </TouchableOpacity>
      <View style={styles.info}>
        <Users size={15} color={colors.goldBright} />
        <Text style={styles.text} numberOfLines={1}>
          {isSelf
            ? 'المعرف النشط: حسابك الشخصي'
            : `اللاعب المحدد: ${targetId.slice(0, 8)}...`}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.md,
    backgroundColor: colors.goldMuted,
    borderWidth: 1,
    borderColor: colors.goldBorder,
  },
  info: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  text: {
    color: colors.textPrimary,
    fontFamily: typography.fontArabicMedium,
    fontSize: 12,
    textAlign: 'right',
  },
  changeBtn: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radii.sm,
    backgroundColor: colors.surfaceGlassStrong,
  },
  changeText: {
    color: colors.goldBright,
    fontFamily: typography.fontArabicBold,
    fontSize: 11,
  },
});
