import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert } from 'react-native';
import { useSettingsStore, selectAdvancedSettings } from '@/store/settingsStore';
import { useButtonPress } from '@/hooks/useAnimations';
import { styles, palette } from '@/components/ui';

export default function AdvancedScreen() {
  const advancedSettings = useSettingsStore(selectAdvancedSettings);
  const { setDeveloperMode, toggleFeatureFlag, setApiEndpoint, setLogLevel, resetSettings, runDiagnostics } = useSettingsStore();

  const devPress = useButtonPress();
  const logPress = useButtonPress();
  const resetPress = useButtonPress();
  const diagPress = useButtonPress();

  const endpointOptions = ['production', 'staging', 'development'] as const;
  const logOptions = ['error', 'warn', 'info', 'debug'] as const;

  const cycleOption = (current: string, options: readonly string[]) => {
    const idx = options.indexOf(current);
    return options[(idx + 1) % options.length];
  };

  return (
    <ScrollView style={styles.scrollView} contentContainerStyle={styles.contentContainer}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Advanced</Text>
        <Text style={styles.headerSubtitle}>Developer options and experimental features</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Developer Options</Text>

        <TouchableOpacity style={[styles.settingRow, devPress.animatedStyle]} onPress={() => setDeveloperMode(!advancedSettings.developerMode)} onPressIn={devPress.onPressIn} onPressOut={devPress.onPressOut}>
          <View style={styles.settingIcon}>
            <Text style={{ fontSize: 20 }}>👨‍💻</Text>
          </View>
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>Developer Mode</Text>
            <Text style={styles.settingDescription}>
              {advancedSettings.developerMode ? 'Enabled - experimental features visible' : 'Disabled'}
            </Text>
          </View>
          <Switch
            value={advancedSettings.developerMode}
            onValueChange={() => {}}
            onPress={() => setDeveloperMode(!advancedSettings.developerMode)}
            thumbColor={advancedSettings.developerMode ? palette.brand500 : palette.ink700}
            trackColor={{ false: palette.ink700, true: palette.brand500 + '40' }}
          />
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingRow}>
          <View style={styles.settingIcon}>
            <Text style={{ fontSize: 20 }}>🔧</Text>
          </View>
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>Feature Flags</Text>
            <Text style={styles.settingDescription}>
              {Object.values(advancedSettings.featureFlags).filter(Boolean).length} / {Object.keys(advancedSettings.featureFlags).length} enabled
            </Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingRow}>
          <View style={styles.settingIcon}>
            <Text style={{ fontSize: 20 }}>🌐</Text>
          </View>
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>API Endpoint</Text>
            <Text style={styles.settingDescription}>
              {advancedSettings.apiEndpoint.charAt(0).toUpperCase() + advancedSettings.apiEndpoint.slice(1)}
            </Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.settingRow, logPress.animatedStyle]} onPress={() => setLogLevel(cycleOption(advancedSettings.logLevel, logOptions))} onPressIn={logPress.onPressIn} onPressOut={logPress.onPressOut}>
          <View style={styles.settingIcon}>
            <Text style={{ fontSize: 20 }}>📝</Text>
          </View>
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>Log Level</Text>
            <Text style={styles.settingDescription}>
              {advancedSettings.logLevel.charAt(0).toUpperCase() + advancedSettings.logLevel.slice(1)}
            </Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Experimental Features</Text>

        {Object.entries(advancedSettings.featureFlags).map(([key, enabled]) => (
          <TouchableOpacity key={key} style={styles.settingRow}>
            <View style={styles.settingIcon}>
              <Text style={{ fontSize: 20 }}>🧪</Text>
            </View>
            <View style={styles.settingText}>
              <Text style={styles.settingTitle}>{key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}</Text>
              <Text style={styles.settingDescription}>
                {enabled ? 'Enabled' : 'Disabled'}
              </Text>
            </View>
            <Switch
              value={enabled}
              onValueChange={() => {}}
              onPress={() => toggleFeatureFlag(key)}
              thumbColor={enabled ? palette.brand500 : palette.ink700}
              trackColor={{ false: palette.ink700, true: palette.brand500 + '40' }}
            />
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Debug Tools</Text>

        <TouchableOpacity style={[styles.settingRow, diagPress.animatedStyle]} onPress={() => {
          Alert.alert('Run Diagnostics', 'This will run system diagnostics and generate a report.', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Run', onPress: runDiagnostics },
          ]);
        }} onPressIn={diagPress.onPressIn} onPressOut={diagPress.onPressOut}>
          <View style={styles.settingIcon}>
            <Text style={{ fontSize: 20 }}>🔍</Text>
          </View>
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>Run Diagnostics</Text>
            <Text style={styles.settingDescription}>
              Check system health and connectivity
            </Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingRow}>
          <View style={styles.settingIcon}>
            <Text style={{ fontSize: 20 }}>📋</Text>
          </View>
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>View Logs</Text>
            <Text style={styles.settingDescription}>
              View application logs
            </Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingRow}>
          <View style={styles.settingIcon}>
            <Text style={{ fontSize: 20 }}>📊</Text>
          </View>
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>Performance Monitor</Text>
            <Text style={styles.settingDescription}>
              View real-time performance metrics
            </Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Danger Zone</Text>

        <TouchableOpacity style={[styles.settingRow, resetPress.animatedStyle]} onPress={() => {
          Alert.alert(
            'Reset All Settings',
            'This will reset all settings to their default values. This cannot be undone.',
            [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Reset', style: 'destructive', onPress: resetSettings },
            ]
          );
        }} onPressIn={resetPress.onPressIn} onPressOut={resetPress.onPressOut}>
          <View style={styles.settingIcon}>
            <Text style={{ fontSize: 20 }}>⚠️</Text>
          </View>
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>Reset All Settings</Text>
            <Text style={styles.settingDescription}>
              Restore all settings to defaults
            </Text>
          </View>
          <Text style={[styles.chevron, { color: palette.fail400 }]}>›</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>App Info</Text>

        <TouchableOpacity style={styles.settingRow}>
          <View style={styles.settingIcon}>
            <Text style={{ fontSize: 20 }}>📱</Text>
          </View>
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>Version</Text>
            <Text style={styles.settingDescription}>
              1.0.0 (Build 2024.11.21)
            </Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingRow}>
          <View style={styles.settingIcon}>
            <Text style={{ fontSize: 20 }}>🆔</Text>
          </View>
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>Device ID</Text>
            <Text style={styles.settingDescription}>
              {advancedSettings.deviceId.slice(0, 8)}...
            </Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingRow}>
          <View style={styles.settingIcon}>
            <Text style={{ fontSize: 20 }}>📄</Text>
          </View>
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>Licenses</Text>
            <Text style={styles.settingDescription}>
              View open source licenses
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
