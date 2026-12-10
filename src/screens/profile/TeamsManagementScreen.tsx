import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, Plus, UserPlus, Users } from 'lucide-react-native';
import { AppScreen } from '@/components/common/AppScreen';
import { GlassCard } from '@/components/common/GlassCard';
import { PrimaryButton } from '@/components/common/PrimaryButton';
import { SectionHeader, StatusBadge } from '@/components/common/SectionHeader';
import { EmptyStateView, ErrorStateView, LoadingSkeleton } from '@/components/common/StateViews';
import { AppInput } from '@/components/forms/AppInput';
import { ChipSelector } from '@/components/forms/ChipSelector';
import { authService } from '@/api/services/authService';
import { useAuthStore } from '@/store/authStore';
import { FootballPosition, UserRole } from '@/types/api';
import { POSITION_LABELS, USER_ROLE_LABELS } from '@/utils/arabicLabels';
import { extractApiErrorMessage, todayIsoDate } from '@/utils/formatters';
import { colors, radii, spacing, typography } from '@/theme/tokens';

const POSITION_OPTIONS: { value: FootballPosition; label: string }[] = (
  Object.keys(POSITION_LABELS) as FootballPosition[]
).map((key) => ({ value: key, label: key }));

const ROLE_OPTIONS: { value: UserRole; label: string }[] = [
  { value: 'player', label: USER_ROLE_LABELS.player },
  { value: 'coach', label: USER_ROLE_LABELS.coach },
  { value: 'specialist', label: USER_ROLE_LABELS.specialist },
];

export function TeamsManagementScreen() {
  const queryClient = useQueryClient();
  const selectedTeamId = useAuthStore((s) => s.selectedTeamId);
  const setSelectedTeamId = useAuthStore((s) => s.setSelectedTeamId);
  const selectedPlayerId = useAuthStore((s) => s.selectedPlayerId);
  const setSelectedPlayerId = useAuthStore((s) => s.setSelectedPlayerId);

  const [activePanel, setActivePanel] = useState<'none' | 'team' | 'season' | 'membership' | 'profile'>('none');

  // Team form
  const [teamName, setTeamName] = useState('');
  const [clubName, setClubName] = useState('');
  const [category, setCategory] = useState('Senior');
  const [country, setCountry] = useState('DZ');

  // Season form
  const [seasonName, setSeasonName] = useState('2026-2027 Season');
  const [startDate, setStartDate] = useState(todayIsoDate());
  const [endDate, setEndDate] = useState('2027-06-30');

  // Membership form
  const [memberPlayerId, setMemberPlayerId] = useState('');
  const [memberSeasonId, setMemberSeasonId] = useState('');
  const [jerseyNumber, setJerseyNumber] = useState('10');
  const [position, setPosition] = useState<FootballPosition>('CM');

  // Create Profile form (POST /api/v1/auth/profiles)
  const [newEmail, setNewEmail] = useState('');
  const [newFullName, setNewFullName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newRole, setNewRole] = useState<UserRole>('player');

  const teamsQuery = useQuery({
    queryKey: ['auth', 'teams'],
    queryFn: () => authService.listTeams(),
  });

  const activeTeamId = selectedTeamId ?? teamsQuery.data?.[0]?.id ?? null;

  const playersQuery = useQuery({
    queryKey: ['auth', 'team-players', activeTeamId],
    queryFn: () => authService.listTeamPlayers(activeTeamId!),
    enabled: Boolean(activeTeamId),
  });

  const createTeamMutation = useMutation({
    mutationFn: () =>
      authService.createTeam({
        name: teamName.trim(),
        club_name: clubName.trim(),
        category: category.trim() || 'Senior',
        country: country.trim() || 'DZ',
      }),
    onSuccess: async (team) => {
      await setSelectedTeamId(team.id);
      queryClient.invalidateQueries({ queryKey: ['auth', 'teams'] });
      setTeamName('');
      setClubName('');
      setActivePanel('none');
      Alert.alert('تم الإنشاء', `تم إنشاء فريق ${team.name} بنجاح.`);
    },
    onError: (err) => Alert.alert('خطأ', extractApiErrorMessage(err)),
  });

  const createSeasonMutation = useMutation({
    mutationFn: () =>
      authService.createSeason({
        team_id: activeTeamId!,
        name: seasonName.trim(),
        start_date: startDate.trim(),
        end_date: endDate.trim(),
        is_active: true,
      }),
    onSuccess: (season) => {
      setMemberSeasonId(season.id);
      setActivePanel('none');
      Alert.alert('تم الإنشاء', `تم إنشاء الموسم (${season.name}) — معرف الموسم: ${season.id}`);
    },
    onError: (err) => Alert.alert('خطأ', extractApiErrorMessage(err)),
  });

  const addMembershipMutation = useMutation({
    mutationFn: () =>
      authService.addMembership({
        team_id: activeTeamId!,
        player_id: memberPlayerId.trim(),
        season_id: memberSeasonId.trim() || null,
        jersey_number: jerseyNumber ? Number(jerseyNumber) : null,
        position,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['auth', 'team-players', activeTeamId] });
      setMemberPlayerId('');
      setActivePanel('none');
      Alert.alert('تمت الإضافة', 'تم إسناد اللاعب إلى الفريق والموسم بنجاح.');
    },
    onError: (err) => Alert.alert('خطأ', extractApiErrorMessage(err)),
  });

  const createProfileMutation = useMutation({
    mutationFn: () =>
      authService.createProfile({
        email: newEmail.trim(),
        full_name: newFullName.trim(),
        role: newRole,
        phone: newPhone.trim() || null,
        preferred_language: 'ar',
      }),
    onSuccess: (created) => {
      setMemberPlayerId(created.id);
      setNewEmail('');
      setNewFullName('');
      setNewPhone('');
      setActivePanel('none');
      Alert.alert('تم إنشاء الملف', `معرف الملف الجديد: ${created.id}`);
    },
    onError: (err) => Alert.alert('خطأ', extractApiErrorMessage(err)),
  });

  return (
    <AppScreen
      refreshing={teamsQuery.isRefetching || playersQuery.isRefetching}
      onRefresh={() => {
        teamsQuery.refetch();
        if (activeTeamId) playersQuery.refetch();
      }}
    >
      <View style={styles.actionsRow}>
        <PrimaryButton
          title="فريق جديد"
          compact
          onPress={() => setActivePanel(activePanel === 'team' ? 'none' : 'team')}
          icon={<Plus size={14} color={colors.bgDeep} />}
          style={styles.actionBtn}
        />
        <PrimaryButton
          title="موسم جديد"
          variant="secondary"
          compact
          disabled={!activeTeamId}
          onPress={() => setActivePanel(activePanel === 'season' ? 'none' : 'season')}
          style={styles.actionBtn}
        />
        <PrimaryButton
          title="تسجيل لاعب"
          variant="secondary"
          compact
          disabled={!activeTeamId}
          onPress={() => setActivePanel(activePanel === 'membership' ? 'none' : 'membership')}
          style={styles.actionBtn}
        />
        <PrimaryButton
          title="إنشاء ملف"
          variant="outline"
          compact
          onPress={() => setActivePanel(activePanel === 'profile' ? 'none' : 'profile')}
          icon={<UserPlus size={14} color={colors.goldBright} />}
          style={styles.actionBtn}
        />
      </View>

      {activePanel === 'team' ? (
        <GlassCard variant="gold" style={styles.panel}>
          <Text style={styles.panelTitle}>إنشاء فريق كرة قدم (POST /api/v1/auth/teams)</Text>
          <AppInput label="اسم الفريق" value={teamName} onChangeText={setTeamName} placeholder="الفريق الأول" />
          <AppInput label="اسم النادي" value={clubName} onChangeText={setClubName} placeholder="نادي المولودية" />
          <View style={styles.twoCol}>
            <View style={styles.half}>
              <AppInput label="الفئة" value={category} onChangeText={setCategory} ltr />
            </View>
            <View style={styles.half}>
              <AppInput label="الدولة" value={country} onChangeText={setCountry} ltr />
            </View>
          </View>
          <PrimaryButton
            title="حفظ الفريق"
            loading={createTeamMutation.isPending}
            onPress={() => {
              if (teamName.trim().length < 2 || clubName.trim().length < 2) {
                Alert.alert('تنبيه', 'أدخل اسم الفريق واسم النادي (حرفين على الأقل)');
                return;
              }
              createTeamMutation.mutate();
            }}
          />
        </GlassCard>
      ) : null}

      {activePanel === 'season' && activeTeamId ? (
        <GlassCard variant="gold" style={styles.panel}>
          <Text style={styles.panelTitle}>إضافة موسم رياضي (POST /api/v1/auth/seasons)</Text>
          <AppInput label="اسم الموسم" value={seasonName} onChangeText={setSeasonName} ltr />
          <View style={styles.twoCol}>
            <View style={styles.half}>
              <AppInput label="تاريخ البداية" value={startDate} onChangeText={setStartDate} ltr />
            </View>
            <View style={styles.half}>
              <AppInput label="تاريخ النهاية" value={endDate} onChangeText={setEndDate} ltr />
            </View>
          </View>
          <PrimaryButton
            title="إنشاء الموسم"
            loading={createSeasonMutation.isPending}
            onPress={() => createSeasonMutation.mutate()}
          />
        </GlassCard>
      ) : null}

      {activePanel === 'membership' && activeTeamId ? (
        <GlassCard variant="gold" style={styles.panel}>
          <Text style={styles.panelTitle}>إسناد لاعب للفريق (POST /api/v1/auth/memberships)</Text>
          <AppInput
            label="معرف اللاعب (Player UUID)"
            value={memberPlayerId}
            onChangeText={setMemberPlayerId}
            placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
            ltr
          />
          <AppInput
            label="معرف الموسم (اختياري)"
            value={memberSeasonId}
            onChangeText={setMemberSeasonId}
            placeholder="UUID الموسم"
            ltr
          />
          <AppInput
            label="رقم القميص (1-99)"
            value={jerseyNumber}
            onChangeText={setJerseyNumber}
            keyboardType="number-pad"
            ltr
          />
          <ChipSelector
            label="المركز"
            options={POSITION_OPTIONS}
            value={position}
            onChange={setPosition}
          />
          <PrimaryButton
            title="إسناد اللاعب للفريق"
            loading={addMembershipMutation.isPending}
            onPress={() => {
              if (!memberPlayerId.trim()) {
                Alert.alert('تنبيه', 'أدخل معرف اللاعب UUID');
                return;
              }
              addMembershipMutation.mutate();
            }}
          />
        </GlassCard>
      ) : null}

      {activePanel === 'profile' ? (
        <GlassCard variant="gold" style={styles.panel}>
          <Text style={styles.panelTitle}>إنشاء ملف مستخدم جديد (POST /api/v1/auth/profiles)</Text>
          <AppInput label="الاسم الكامل" value={newFullName} onChangeText={setNewFullName} />
          <AppInput label="البريد الإلكتروني" value={newEmail} onChangeText={setNewEmail} keyboardType="email-address" ltr />
          <AppInput label="رقم الهاتف (اختياري)" value={newPhone} onChangeText={setNewPhone} keyboardType="phone-pad" ltr />
          <ChipSelector label="الدور" options={ROLE_OPTIONS} value={newRole} onChange={setNewRole} />
          <PrimaryButton
            title="إنشاء الملف"
            loading={createProfileMutation.isPending}
            onPress={() => {
              if (!newFullName.trim() || !newEmail.trim()) {
                Alert.alert('تنبيه', 'الاسم والبريد مطلوبان');
                return;
              }
              createProfileMutation.mutate();
            }}
          />
        </GlassCard>
      ) : null}

      <SectionHeader title="الفرق المسجلة" subtitle="اختر فريقاً لعرض لاعبيه" />
      {teamsQuery.isLoading ? (
        <LoadingSkeleton count={2} />
      ) : teamsQuery.isError ? (
        <ErrorStateView
          message={extractApiErrorMessage(teamsQuery.error)}
          onRetry={() => teamsQuery.refetch()}
        />
      ) : !teamsQuery.data?.length ? (
        <EmptyStateView
          title="لا توجد فرق مسجلة"
          message="أنشئ فريقك الأول للبدء بإدارة اللاعبين والمواسم."
        />
      ) : (
        <View style={styles.list}>
          {teamsQuery.data.map((team) => {
            const active = team.id === activeTeamId;
            return (
              <TouchableOpacity
                key={team.id}
                onPress={() => setSelectedTeamId(team.id)}
                activeOpacity={0.85}
              >
                <GlassCard variant={active ? 'hero' : 'default'} style={styles.itemCard}>
                  <View style={styles.rowBetween}>
                    <StatusBadge
                      label={active ? 'الفريق النشط' : team.category}
                      color={active ? colors.goldBright : colors.textMuted}
                      bgColor={active ? colors.goldMuted : colors.surfaceGlassStrong}
                    />
                    <View style={styles.alignRight}>
                      <Text style={styles.itemTitle}>{team.name}</Text>
                      <Text style={styles.itemSub}>
                        {team.club_name} • {team.country}
                      </Text>
                    </View>
                  </View>
                </GlassCard>
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      {activeTeamId ? (
        <>
          <SectionHeader
            title="قائمة لاعبي الفريق"
            subtitle="اضغط على أي لاعب لتحديده كهدف للبيانات"
          />
          {playersQuery.isLoading ? (
            <LoadingSkeleton count={2} />
          ) : playersQuery.isError ? (
            <ErrorStateView
              message={extractApiErrorMessage(playersQuery.error)}
              onRetry={() => playersQuery.refetch()}
            />
          ) : !playersQuery.data?.length ? (
            <EmptyStateView
              title="لا يوجد لاعبون في هذا الفريق"
              message="استخدم زر «تسجيل لاعب» لإسناد اللاعبين إلى الفريق والموسم."
            />
          ) : (
            <View style={styles.list}>
              {playersQuery.data.map((player) => {
                const isSelected = player.id === selectedPlayerId;
                return (
                  <TouchableOpacity
                    key={player.id}
                    onPress={() => setSelectedPlayerId(player.id)}
                    activeOpacity={0.85}
                  >
                    <GlassCard
                      variant={isSelected ? 'gold' : 'default'}
                      style={styles.itemCard}
                    >
                      <View style={styles.rowBetween}>
                        {isSelected ? (
                          <CheckCircle2 size={20} color={colors.goldBright} />
                        ) : (
                          <Users size={18} color={colors.textSecondary} />
                        )}
                        <View style={styles.alignRight}>
                          <Text style={styles.itemTitle}>{player.full_name}</Text>
                          <Text style={styles.itemSub}>
                            {player.email} • {USER_ROLE_LABELS[player.role]}
                          </Text>
                        </View>
                      </View>
                    </GlassCard>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </>
      ) : null}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  actionsRow: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  actionBtn: {
    flexGrow: 1,
  },
  panel: {
    gap: spacing.md,
  },
  panelTitle: {
    color: colors.goldBright,
    fontFamily: typography.fontArabicBold,
    fontSize: 14,
    textAlign: 'right',
  },
  twoCol: {
    flexDirection: 'row-reverse',
    gap: spacing.sm,
  },
  half: {
    flex: 1,
  },
  list: {
    gap: spacing.sm,
  },
  itemCard: {
    padding: spacing.md,
  },
  rowBetween: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  alignRight: {
    flex: 1,
    alignItems: 'flex-end',
  },
  itemTitle: {
    color: colors.textPrimary,
    fontFamily: typography.fontArabicBold,
    fontSize: 15,
    textAlign: 'right',
  },
  itemSub: {
    color: colors.textSecondary,
    fontFamily: typography.fontArabicRegular,
    fontSize: 12,
    textAlign: 'right',
  },
});
