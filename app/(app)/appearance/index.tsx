import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch } from 'react-native';
import { useSettingsStore, selectAppearanceSettings } from '@/store/settingsStore';
import { useButtonPress } from '@/hooks/useAnimations';
import { styles as uiStyles, palette } from '@/components/ui';

export default function AppearanceScreen() {
  const appearanceSettings = useSettingsStore(selectAppearanceSettings);
  const { setTheme, setDensity, setFontSize, setReducedMotion, setHighContrast } = useSettingsStore();

  const themeOptions = ['system', 'light', 'dark'] as const;
  const densityOptions = ['compact', 'comfortable', 'spacious'] as const;
  const fontSizeOptions = ['small', 'medium', 'large'] as const;

  const themePress = useButtonPress();
  const densityPress = useButtonPress();
  const fontSizePress = useButtonPress();

  const cycleOption = <T extends string>(current: T, options: readonly T[]): T => {
    const idx = options.indexOf(current);
    return options[(idx + 1) % options.length];
  };

  return (
    <ScrollView style={styles.scrollView} contentContainerStyle={styles.contentContainer}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Appearance</Text>
        <Text style={styles.headerSubtitle}>Customize how the app looks</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Theme</Text>

        <TouchableOpacity
          style={[styles.settingRow, themePress.animatedStyle]}
          onPress={() => setTheme(cycleOption(appearanceSettings.theme, themeOptions))}
          onPressIn={themePress.onPressIn}
          onPressOut={themePress.onPressOut}
          activeOpacity={1}>
          <View style={styles.settingIcon}>
            <Text style={{ fontSize: 20 }}>🎨</Text>
          </View>
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>Color Theme</Text>
            <Text style={styles.settingDescription}>
              {appearanceSettings.theme === 'system' ? 'System Default' :
               appearanceSettings.theme === 'light' ? 'Light' : 'Dark'}
            </Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingRow} activeOpacity={1}>
          <View style={styles.settingIcon}>
            <Text style={{ fontSize: 20 }}>🌙</Text>
          </View>
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>Dark Mode</Text>
            <Text style={styles.settingDescription}>
              Uses dark theme when system is in dark mode
            </Text>
          </View>
          <Switch
            value={appearanceSettings.theme === 'dark' || (appearanceSettings.theme === 'system' && true)}
            onValueChange={() => {}}
            thumbColor={palette.brand500}
            trackColor={{ false: palette.ink700, true: palette.brand500 + '40' }}
          />
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Layout & Density</Text>

        <TouchableOpacity
          style={[styles.settingRow, densityPress.animatedStyle]}
          onPress={() => setDensity(cycleOption(appearanceSettings.density, densityOptions))}
          onPressIn={densityPress.onPressIn}
          onPressOut={densityPress.onPressOut}
          activeOpacity={1}>
          <View style={styles.settingIcon}>
            <Text style={{ fontSize: 20 }}>📐</Text>
          </View>
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>Content Density</Text>
            <Text style={styles.settingDescription}>
              {appearanceSettings.density.charAt(0).toUpperCase() + appearanceSettings.density.slice(1)}
            </Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.settingRow, fontSizePress.animatedStyle]}
          onPress={() => setFontSize(cycleOption(appearanceSettings.fontSize, fontSizeOptions))}
          onPressIn={fontSizePress.onPressIn}
          onPressOut={fontSizePress.onPressOut}
          activeOpacity={1}>
          <View style={styles.settingIcon}>
            <Text style={{ fontSize: 20 }}>🔤</Text>
          </View>
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>Font Size</Text>
            <Text style={styles.settingDescription}>
              {appearanceSettings.fontSize.charAt(0).toUpperCase() + appearanceSettings.fontSize.slice(1)}
            </Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Accessibility</Text>

        <TouchableOpacity style={styles.settingRow} onPress={() => setReducedMotion(!appearanceSettings.reducedMotion)} activeOpacity={1}>
          <View style={styles.settingIcon}>
            <Text style={{ fontSize: 20 }}>♿</Text>
          </View>
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>Reduce Motion</Text>
            <Text style={styles.settingDescription}>
              Minimize animations and transitions
            </Text>
          </View>
          <Switch
            value={appearanceSettings.reducedMotion}
            onValueChange={(value) => setReducedMotion(value)}
            thumbColor={appearanceSettings.reducedMotion ? palette.brand500 : palette.ink700}
            trackColor={{ false: palette.ink700, true: palette.brand500 + '40' }}
          />
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingRow} onPress={() => setHighContrast(!appearanceSettings.highContrast)} activeOpacity={1}>
          <View style={styles.settingIcon}>
            <Text style={{ fontSize: 20 }}>🌈</Text>
          </View>
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>High Contrast</Text>
            <Text style={styles.settingDescription}>
              Increase color contrast for readability
            </Text>
          </View>
          <Switch
            value={appearanceSettings.highContrast}
            onValueChange={(value) => setHighContrast(value)}
            thumbColor={appearanceSettings.highContrast ? palette.brand500 : palette.ink700}
            trackColor={{ false: palette.ink700, true: palette.brand500 + '40' }}
          />
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Customization</Text>

        <TouchableOpacity style={styles.settingRow} activeOpacity={1}>
          <View style={styles.settingIcon}>
            <Text style={{ fontSize: 20 }}>🎯</Text>
          </View>
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>Accent Color</Text>
            <Text style={styles.settingDescription}>
              {appearanceSettings.accentColor}
            </Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingRow} activeOpacity={1}>
          <View style={styles.settingIcon}>
            <Text style={{ fontSize: 20 }}>🏠</Text>
          </View>
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>Home Screen Layout</Text>
            <Text style={styles.settingDescription}>
              Customize dashboard widgets
            </Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingRow} activeOpacity={1}>
          <View style={styles.settingIcon}>
            <Text style={{ fontSize: 20 }}>📊</Text>
          </View>
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>Default List View</Text>
            <Text style={styles.settingDescription}>
              {appearanceSettings.defaultListView === 'cards' ? 'Cards' : 'Table'}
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
