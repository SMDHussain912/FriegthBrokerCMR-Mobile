import React, { useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useSettingsStore, selectAccountSettings, selectNotificationsSettings, selectAppearanceSettings, selectDataSettings, selectPrivacySettings, selectAdvancedSettings } from '@/store/settingsStore';
import { useButtonPress } from '@/hooks/useAnimations';
import { styles as uiStyles, palette } from '@/components/ui';
import { Link } from 'expo-router';

const settingsSections = [
  { id: 'security', title: 'Account & Security', icon: '🔐', color: palette.brand500 },
  { id: 'notifications', title: 'Notifications', icon: '🔔', color: palette.warn400 },
  { id: 'appearance', title: 'Appearance', icon: '🎨', color: palette.pass400 },
  { id: 'data', title: 'Data & Sync', icon: '☁️', color: palette.brand500 },
  { id: 'privacy', title: 'Privacy', icon: '🛡️', color: palette.fail400 },
  { id: 'advanced', title: 'Advanced', icon: '⚙️', color: palette.mist500 },
];

export default function SettingsScreen() {
  const accountSettings = useSettingsStore(selectAccountSettings);
  const notificationSettings = useSettingsStore(selectNotificationsSettings);
  const appearanceSettings = useSettingsStore(selectAppearanceSettings);
  const dataSettings = useSettingsStore(selectDataSettings);
  const privacySettings = useSettingsStore(selectPrivacySettings);
  const advancedSettings = useSettingsStore(selectAdvancedSettings);

  const scrollRef = useRef<ScrollView>(null);

  return (
    <ScrollView ref={scrollRef} style={styles.scrollView} contentContainerStyle={styles.contentContainer}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Settings</Text>
        <Text style={styles.headerSubtitle}>Manage your account and preferences</Text>
      </View>

      <View style={styles.sectionContainer}>
        {settingsSections.map((section) => (
          <Link key={section.id} href={`/settings/${section.id}`} asChild>
            <TouchableOpacity
              style={styles.sectionCard}
              activeOpacity={0.8}
            >
              <View style={[styles.sectionIcon, { backgroundColor: section.color + '20' }]}>
                <Text style={{ fontSize: 24 }}>{section.icon}</Text>
              </View>
              <View style={styles.sectionText}>
                <Text style={styles.sectionTitle}>{section.title}</Text>
                <Text style={styles.sectionDescription}>
                  {getSectionDescription(section.id, {
                    accountSettings,
                    notificationSettings,
                    appearanceSettings,
                    dataSettings,
                    privacySettings,
                    advancedSettings,
                  })}
                </Text>
              </View>
              <Text style={styles.chevron}>›</Text>
            </TouchableOpacity>
          </Link>
        ))}
      </View>

      <View style={styles.footer}>
        <Text style={styles.versionText}>FreightBrokerCMR v1.0.0</Text>
        <Text style={styles.versionText}>Build 2024.11.21</Text>
      </View>
    </ScrollView>
  );
}

function getSectionDescription(id: string, settings: any): string {
  switch (id) {
    case 'security':
      return settings.accountSettings.biometricAuth
        ? 'Biometric auth enabled'
        : 'Configure login security';
    case 'notifications':
      return settings.notificationSettings.pushEnabled
        ? `${Object.values(settings.notificationSettings.channels).filter((c: any) => c.enabled).length} channels active`
        : 'Push notifications disabled';
    case 'appearance':
      return `${settings.appearanceSettings.theme} theme, ${settings.appearanceSettings.density} density`;
    case 'data':
      return settings.dataSettings.autoSync
        ? `Auto-sync ${settings.dataSettings.syncInterval === 'realtime' ? 'realtime' : `every ${settings.dataSettings.syncInterval}min`}`
        : 'Manual sync only';
    case 'privacy':
      return `Analytics: ${settings.privacySettings.analytics}, Crash reporting: ${settings.privacySettings.crashReporting ? 'on' : 'off'}`;
    case 'advanced':
      return settings.advancedSettings.developerMode
        ? 'Developer mode active'
        : 'Advanced options';
    default:
      return '';
  }
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
    backgroundColor: palette.ink900,
  },
  contentContainer: {
    paddingBottom: 40,
  },
  header: {
    padding: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: palette.ink700,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: palette.mist100,
  },
  headerSubtitle: {
    fontSize: 14,
    color: palette.mist400,
    marginTop: 4,
  },
  sectionContainer: {
    padding: 20,
    paddingTop: 16,
  },
  sectionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: palette.ink850,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: palette.ink700,
    padding: 16,
    marginBottom: 12,
  },
  sectionIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  sectionText: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: palette.mist100,
  },
  sectionDescription: {
    fontSize: 12,
    color: palette.mist500,
    marginTop: 2,
  },
  chevron: {
    fontSize: 20,
    color: palette.mist500,
    marginLeft: 8,
  },
  footer: {
    alignItems: 'center',
    paddingTop: 24,
    paddingBottom: 16,
  },
  versionText: {
    fontSize: 12,
    color: palette.mist500,
    marginBottom: 2,
  },
});