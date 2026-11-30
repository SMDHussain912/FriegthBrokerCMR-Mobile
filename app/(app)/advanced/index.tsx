import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert, ViewStyle, TextStyle } from 'react-native';
import { useSettingsStore, selectAdvancedSettings } from '@/store/settingsStore';
import { useButtonPress } from '@/hooks/useAnimations';
import { styles as uiStyles, palette } from '@/components/ui';

export default function AdvancedScreen() {
  const advancedSettings = useSettingsStore(selectAdvancedSettings);
  const { setDeveloperMode, toggleFeatureFlag, setApiEndpoint, setLogLevel, resetSettings, runDiagnostics } = useSettingsStore();

  const devPress = useButtonPress();
  const logPress = useButtonPress();
  const resetPress = useButtonPress();
  const diagPress = useButtonPress();

  const endpointOptions = ['production', 'staging', 'development'] as const;
  const logOptions = ['error', 'warn', 'info', 'debug'] as const;

  const cycleOption = <T extends string>(current: T, options: readonly T[]): T => {
    const idx = options.indexOf(current);
    return options[(idx + 1) % options.length];
  };

  return (
    <ScrollView style={localStyles.scrollView} contentContainerStyle={localStyles.contentContainer}>
      <View style={localStyles.header}>
        <Text style={localStyles.headerTitle}>Advanced</Text>
        <Text style={localStyles.headerSubtitle}>Developer options and experimental features</Text>
      </View>

      <View style={localStyles.section}>
        <Text style={localStyles.sectionTitle}>Developer Options</Text>

        <TouchableOpacity style={[localStyles.settingRow, devPress.animatedStyle]} onPress={() => setDeveloperMode(!advancedSettings.developerMode)} onPressIn={devPress.onPressIn} onPressOut={devPress.onPressOut}>
          <View style={localStyles.settingIcon}>
            <Text style={{ fontSize: 20 }}>👨‍💻</Text>
          </View>
          <View style={localStyles.settingText}>
            <Text style={localStyles.settingTitle}>Developer Mode</Text>
            <Text style={localStyles.settingDescription}>
              {advancedSettings.developerMode ? 'Enabled - experimental features visible' : 'Disabled'}
            </Text>
          </View>
          <Switch
            value={advancedSettings.developerMode}
            onValueChange={(value) => setDeveloperMode(value)}
            thumbColor={advancedSettings.developerMode ? palette.brand500 : palette.ink700}
            trackColor={{ false: palette.ink700, true: palette.brand500 + '40' }}
          />
        </TouchableOpacity>

        <TouchableOpacity style={localStyles.settingRow}>
          <View style={localStyles.settingIcon}>
            <Text style={{ fontSize: 20 }}>🔧</Text>
          </View>
          <View style={localStyles.settingText}>
            <Text style={localStyles.settingTitle}>Feature Flags</Text>
            <Text style={localStyles.settingDescription}>
              {Object.values(advancedSettings.featureFlags).filter(Boolean).length} / {Object.keys(advancedSettings.featureFlags).length} enabled
            </Text>
          </View>
          <Text style={localStyles.chevron}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity style={localStyles.settingRow}>
          <View style={localStyles.settingIcon}>
            <Text style={{ fontSize: 20 }}>🌐</Text>
          </View>
          <View style={localStyles.settingText}>
            <Text style={localStyles.settingTitle}>API Endpoint</Text>
            <Text style={localStyles.settingDescription}>
              {advancedSettings.apiEndpoint.charAt(0).toUpperCase() + advancedSettings.apiEndpoint.slice(1)}
            </Text>
          </View>
          <Text style={localStyles.chevron}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[localStyles.settingRow, logPress.animatedStyle]} onPress={() => setLogLevel(cycleOption(advancedSettings.logLevel, logOptions))} onPressIn={logPress.onPressIn} onPressOut={logPress.onPressOut}>
          <View style={localStyles.settingIcon}>
            <Text style={{ fontSize: 20 }}>📝</Text>
          </View>
          <View style={localStyles.settingText}>
            <Text style={localStyles.settingTitle}>Log Level</Text>
            <Text style={localStyles.settingDescription}>
              {advancedSettings.logLevel.charAt(0).toUpperCase() + advancedSettings.logLevel.slice(1)}
            </Text>
          </View>
          <Text style={localStyles.chevron}>›</Text>
        </TouchableOpacity>
      </View>

      <View style={localStyles.section}>
        <Text style={localStyles.sectionTitle}>Experimental Features</Text>

        {Object.entries(advancedSettings.featureFlags as Record<string, boolean>).map(([key, enabled]) => (
          <TouchableOpacity key={key} style={localStyles.settingRow}>
            <View style={localStyles.settingIcon}>
              <Text style={{ fontSize: 20 }}>🧪</Text>
            </View>
            <View style={localStyles.settingText}>
              <Text style={localStyles.settingTitle}>{key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}</Text>
              <Text style={localStyles.settingDescription}>
                {enabled ? 'Enabled' : 'Disabled'}
              </Text>
            </View>
            <Switch
              value={enabled}
              onValueChange={(value) => toggleFeatureFlag(key)}
              thumbColor={enabled ? palette.brand500 : palette.ink700}
              trackColor={{ false: palette.ink700, true: palette.brand500 + '40' }}
            />
          </TouchableOpacity>
        ))}
      </View>

      <View style={localStyles.section}>
        <Text style={localStyles.sectionTitle}>Debug Tools</Text>

        <TouchableOpacity style={[localStyles.settingRow, diagPress.animatedStyle]} onPress={() => {
          Alert.alert('Run Diagnostics', 'This will run system diagnostics and generate a report.', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Run', onPress: runDiagnostics },
          ]);
        }} onPressIn={diagPress.onPressIn} onPressOut={diagPress.onPressOut}>
          <View style={localStyles.settingIcon}>
            <Text style={{ fontSize: 20 }}>🔍</Text>
          </View>
          <View style={localStyles.settingText}>
            <Text style={localStyles.settingTitle}>Run Diagnostics</Text>
            <Text style={localStyles.settingDescription}>
              Check system health and connectivity
            </Text>
          </View>
          <Text style={localStyles.chevron}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity style={localStyles.settingRow}>
          <View style={localStyles.settingIcon}>
            <Text style={{ fontSize: 20 }}>📋</Text>
          </View>
          <View style={localStyles.settingText}>
            <Text style={localStyles.settingTitle}>View Logs</Text>
            <Text style={localStyles.settingDescription}>
              View application logs
            </Text>
          </View>
          <Text style={localStyles.chevron}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity style={localStyles.settingRow}>
          <View style={localStyles.settingIcon}>
            <Text style={{ fontSize: 20 }}>📊</Text>
          </View>
          <View style={localStyles.settingText}>
            <Text style={localStyles.settingTitle}>Performance Monitor</Text>
            <Text style={localStyles.settingDescription}>
              View real-time performance metrics
            </Text>
          </View>
          <Text style={localStyles.chevron}>›</Text>
        </TouchableOpacity>
      </View>

      <View style={localStyles.section}>
        <Text style={localStyles.sectionTitle}>Danger Zone</Text>

        <TouchableOpacity style={[localStyles.settingRow, resetPress.animatedStyle]} onPress={() => {
          Alert.alert(
            'Reset All Settings',
            'This will reset all settings to their default values. This cannot be undone.',
            [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Reset', style: 'destructive', onPress: resetSettings },
            ]
          );
        }} onPressIn={resetPress.onPressIn} onPressOut={resetPress.onPressOut}>
          <View style={localStyles.settingIcon}>
            <Text style={{ fontSize: 20 }}>⚠️</Text>
          </View>
          <View style={localStyles.settingText}>
            <Text style={localStyles.settingTitle}>Reset All Settings</Text>
            <Text style={localStyles.settingDescription}>
              Restore all settings to defaults
            </Text>
          </View>
          <Text style={[localStyles.chevron, { color: palette.fail400 }]}>›</Text>
        </TouchableOpacity>
      </View>

      <View style={localStyles.section}>
        <Text style={localStyles.sectionTitle}>App Info</Text>

        <TouchableOpacity style={localStyles.settingRow}>
          <View style={localStyles.settingIcon}>
            <Text style={{ fontSize: 20 }}>📱</Text>
          </View>
          <View style={localStyles.settingText}>
            <Text style={localStyles.settingTitle}>Version</Text>
            <Text style={localStyles.settingDescription}>
              1.0.0 (Build 2024.11.21)
            </Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity style={localStyles.settingRow}>
          <View style={localStyles.settingIcon}>
            <Text style={{ fontSize: 20 }}>🆔</Text>
          </View>
          <View style={localStyles.settingText}>
            <Text style={localStyles.settingTitle}>Device ID</Text>
            <Text style={localStyles.settingDescription}>
              {advancedSettings.logLevel.toUpperCase()} diagnostics
            </Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity style={localStyles.settingRow}>
          <View style={localStyles.settingIcon}>
            <Text style={{ fontSize: 20 }}>📄</Text>
          </View>
          <View style={localStyles.settingText}>
            <Text style={localStyles.settingTitle}>Licenses</Text>
            <Text style={localStyles.settingDescription}>
              View open source licenses
            </Text>
          </View>
          <Text style={localStyles.chevron}>›</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const localStyles = StyleSheet.create<{
  scrollView: ViewStyle;
  contentContainer: ViewStyle;
  header: ViewStyle;
  headerTitle: TextStyle;
  headerSubtitle: TextStyle;
  section: ViewStyle;
  sectionTitle: TextStyle;
  settingRow: ViewStyle;
  settingIcon: ViewStyle;
  settingText: ViewStyle;
  settingTitle: TextStyle;
  settingDescription: TextStyle;
  chevron: TextStyle;
}>({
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
