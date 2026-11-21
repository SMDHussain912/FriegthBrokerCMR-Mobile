import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert } from 'react-native';
import { useSettingsStore, selectPrivacySettings } from '@/store/settingsStore';
import { useButtonPress } from '@/hooks/useAnimations';
import { styles, palette } from '@/components/ui';

export default function PrivacyScreen() {
  const privacySettings = useSettingsStore(selectPrivacySettings);
  const { setAnalytics, setCrashReporting, setPersonalization, setDataSharing, requestDataDeletion, downloadData } = useSettingsStore();

  const analyticsOptions = ['none', 'basic', 'full'] as const;
  const analyticsLabels = { none: 'None', basic: 'Basic', full: 'Full' };

  const analyticsPress = useButtonPress();
  const crashPress = useButtonPress();
  const personalPress = useButtonPress();
  const sharePress = useButtonPress();
  const deletePress = useButtonPress();
  const downloadPress = useButtonPress();

  const cycleOption = (current: string, options: readonly string[]) => {
    const idx = options.indexOf(current);
    return options[(idx + 1) % options.length];
  };

  return (
    <ScrollView style={styles.scrollView} contentContainerStyle={styles.contentContainer}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Privacy</Text>
        <Text style={styles.headerSubtitle}>Control your data and privacy preferences</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Analytics & Usage</Text>

        <TouchableOpacity style={[styles.settingRow, analyticsPress.animatedStyle]} onPress={() => setAnalytics(cycleOption(privacySettings.analytics, analyticsOptions))} onPressIn={analyticsPress.onPressIn} onPressOut={analyticsPress.onPressOut}>
          <View style={styles.settingIcon}>
            <Text style={{ fontSize: 20 }}>📊</Text>
          </View>
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>Analytics Level</Text>
            <Text style={styles.settingDescription}>
              {analyticsLabels[privacySettings.analytics as keyof typeof analyticsLabels]}
            </Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.settingRow, crashPress.animatedStyle]} onPress={() => setCrashReporting(!privacySettings.crashReporting)} onPressIn={crashPress.onPressIn} onPressOut={crashPress.onPressOut}>
          <View style={styles.settingIcon}>
            <Text style={{ fontSize: 20 }}>🐛</Text>
          </View>
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>Crash Reporting</Text>
            <Text style={styles.settingDescription}>
              {privacySettings.crashReporting ? 'Enabled - helps fix bugs' : 'Disabled'}
            </Text>
          </View>
          <Switch
            value={privacySettings.crashReporting}
            onValueChange={() => {}}
            onPress={() => setCrashReporting(!privacySettings.crashReporting)}
            thumbColor={privacySettings.crashReporting ? palette.brand500 : palette.ink700}
            trackColor={{ false: palette.ink700, true: palette.brand500 + '40' }}
          />
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Personalization</Text>

        <TouchableOpacity style={[styles.settingRow, personalPress.animatedStyle]} onPress={() => setPersonalization(!privacySettings.personalization)} onPressIn={personalPress.onPressIn} onPressOut={personalPress.onPressOut}>
          <View style={styles.settingIcon}>
            <Text style={{ fontSize: 20 }}>🎯</Text>
          </View>
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>Personalized Experience</Text>
            <Text style={styles.settingDescription}>
              {privacySettings.personalization ? 'Enabled - tailored recommendations' : 'Disabled'}
            </Text>
          </View>
          <Switch
            value={privacySettings.personalization}
            onValueChange={() => {}}
            onPress={() => setPersonalization(!privacySettings.personalization)}
            thumbColor={privacySettings.personalization ? palette.brand500 : palette.ink700}
            trackColor={{ false: palette.ink700, true: palette.brand500 + '40' }}
          />
        </TouchableOpacity>

        <TouchableOpacity style={[styles.settingRow, sharePress.animatedStyle]} onPress={() => setDataSharing(!privacySettings.dataSharing)} onPressIn={sharePress.onPressIn} onPressOut={sharePress.onPressOut}>
          <View style={styles.settingIcon}>
            <Text style={{ fontSize: 20 }}>🤝</Text>
          </View>
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>Data Sharing</Text>
            <Text style={styles.settingDescription}>
              {privacySettings.dataSharing ? 'Enabled - share anonymized data with partners' : 'Disabled'}
            </Text>
          </View>
          <Switch
            value={privacySettings.dataSharing}
            onValueChange={() => {}}
            onPress={() => setDataSharing(!privacySettings.dataSharing)}
            thumbColor={privacySettings.dataSharing ? palette.brand500 : palette.ink700}
            trackColor={{ false: palette.ink700, true: palette.brand500 + '40' }}
          />
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Your Rights</Text>

        <TouchableOpacity style={[styles.settingRow, downloadPress.animatedStyle]} onPress={() => {
          Alert.alert('Download Data', 'Request a copy of all your data?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Request', onPress: downloadData },
          ]);
        }} onPressIn={downloadPress.onPressIn} onPressOut={downloadPress.onPressOut}>
          <View style={styles.settingIcon}>
            <Text style={{ fontSize: 20 }}>📥</Text>
          </View>
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>Download My Data</Text>
            <Text style={styles.settingDescription}>
              Get a copy of all your data
            </Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.settingRow, deletePress.animatedStyle]} onPress={() => {
          Alert.alert(
            'Delete Account',
            'This will permanently delete your account and all data. This cannot be undone.',
            [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Delete', style: 'destructive', onPress: requestDataDeletion },
            ]
          );
        }} onPressIn={deletePress.onPressIn} onPressOut={deletePress.onPressOut}>
          <View style={styles.settingIcon}>
            <Text style={{ fontSize: 20 }}>🗑️</Text>
          </View>
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>Delete Account</Text>
            <Text style={styles.settingDescription}>
              Permanently delete all your data
            </Text>
          </View>
          <Text style={[styles.chevron, { color: palette.fail400 }]}>›</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Legal</Text>

        <TouchableOpacity style={styles.settingRow}>
          <View style={styles.settingIcon}>
            <Text style={{ fontSize: 20 }}>📜</Text>
          </View>
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>Privacy Policy</Text>
            <Text style={styles.settingDescription}>
              Read our privacy policy
            </Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingRow}>
          <View style={styles.settingIcon}>
            <Text style={{ fontSize: 20 }}>📋</Text>
          </View>
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>Terms of Service</Text>
            <Text style={styles.settingDescription}>
              Read our terms of service
            </Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingRow}>
          <View style={styles.settingIcon}>
            <Text style={{ fontSize: 20 }}>🍪</Text>
          </View>
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>Cookie Policy</Text>
            <Text style={styles.settingDescription}>
              Manage cookie preferences
            </Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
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
  section: {
    padding: 20,
    paddingTop: 16,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: palette.mist500,
    marginBottom: 12,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: palette.ink850,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: palette.ink700,
    padding: 16,
    marginBottom: 12,
  },
  settingIcon: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: palette.ink700,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  settingText: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: palette.mist100,
  },
  settingDescription: {
    fontSize: 13,
    color: palette.mist400,
    marginTop: 2,
  },
  chevron: {
    fontSize: 20,
    color: palette.mist500,
    marginLeft: 8,
  },
});
