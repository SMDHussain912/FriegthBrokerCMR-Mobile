import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert } from 'react-native';
import { useSettingsStore, selectDataSettings } from '@/store/settingsStore';
import { useAuth } from '@/components/AuthContext';
import { request } from '@/components/api';
import { clearOfflineQueue, flushOfflineQueue, listQueuedMutations } from '@/services/offlineSync';
import { useButtonPress } from '@/hooks/useAnimations';
import { styles as uiStyles, palette } from '@/components/ui';

export default function DataScreen() {
  const { token } = useAuth();
  const dataSettings = useSettingsStore(selectDataSettings);
  const { setAutoSync, setSyncInterval, setWifiOnly, setImageQuality, setCacheSize, setOfflineRetention, clearCache, exportData } = useSettingsStore();
  const [queueCount, setQueueCount] = useState(0);
  const [conflictCount, setConflictCount] = useState(0);
  const [syncing, setSyncing] = useState(false);

  const refreshQueue = useCallback(async () => {
    const items = await listQueuedMutations();
    setQueueCount(items.length);
    setConflictCount(items.filter((i) => i.status === 'conflict').length);
  }, []);

  useEffect(() => {
    refreshQueue();
  }, [refreshQueue]);

  async function handleSyncNow() {
    if (!token || syncing) return;
    setSyncing(true);
    try {
      const outcome = await flushOfflineQueue(async (item) => {
        await request(item.path, {
          method: item.method,
          body: item.body,
          token,
          idempotencyKey: item.idempotencyKey,
        });
      });
      await refreshQueue();
      Alert.alert('Offline Sync', `Synced: ${outcome.synced}, Conflicts: ${outcome.conflicts}, Remaining: ${outcome.remaining}`);
    } finally {
      setSyncing(false);
    }
  }

  const syncOptions = ['realtime', 5, 15, 30, 60] as const;
  const cacheOptions = ['small', 'medium', 'large', 'unlimited'] as const;
  const retentionOptions = [7, 30, 90, 365] as const;
  const qualityOptions = ['low', 'medium', 'high'] as const;

  const autoSyncPress = useButtonPress();
  const wifiPress = useButtonPress();
  const clearCachePress = useButtonPress();
  const exportPress = useButtonPress();

  const cycleOption = (current: any, options: readonly any[]) => {
    const idx = options.indexOf(current);
    return options[(idx + 1) % options.length];
  };

  return (
    <ScrollView style={styles.scrollView} contentContainerStyle={styles.contentContainer}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Data & Sync</Text>
        <Text style={styles.headerSubtitle}>Manage data synchronization and storage</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Synchronization</Text>

        <TouchableOpacity style={[styles.settingRow, autoSyncPress.animatedStyle]} onPress={() => setAutoSync(!dataSettings.autoSync)} onPressIn={autoSyncPress.onPressIn} onPressOut={autoSyncPress.onPressOut} activeOpacity={1}>
          <View style={styles.settingIcon}>
            <Text style={{ fontSize: 20 }}>☁️</Text>
          </View>
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>Auto Sync</Text>
            <Text style={styles.settingDescription}>
              {dataSettings.autoSync ? 'Enabled' : 'Disabled'}
            </Text>
          </View>
          <Switch
            value={dataSettings.autoSync}
            onValueChange={(value) => setAutoSync(value)}
            thumbColor={dataSettings.autoSync ? palette.brand500 : palette.ink700}
            trackColor={{ false: palette.ink700, true: palette.brand500 + '40' }}
          />
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingRow} onPress={() => setSyncInterval(cycleOption(dataSettings.syncInterval, syncOptions))}>
          <View style={styles.settingIcon}>
            <Text style={{ fontSize: 20 }}>🔄</Text>
          </View>
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>Sync Interval</Text>
            <Text style={styles.settingDescription}>
              {dataSettings.syncInterval === 'realtime' ? 'Real-time' : `Every ${dataSettings.syncInterval} min`}
            </Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingRow} onPress={handleSyncNow}>
          <View style={styles.settingIcon}>
            <Text style={{ fontSize: 20 }}>📤</Text>
          </View>
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>{syncing ? 'Syncing Queue…' : 'Sync Offline Queue Now'}</Text>
            <Text style={styles.settingDescription}>
              {queueCount} queued · {conflictCount} conflicts
            </Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.settingRow, wifiPress.animatedStyle]} onPress={() => setWifiOnly(!dataSettings.wifiOnly)} onPressIn={wifiPress.onPressIn} onPressOut={wifiPress.onPressOut} activeOpacity={1}>
          <View style={styles.settingIcon}>
            <Text style={{ fontSize: 20 }}>📶</Text>
          </View>
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>Wi-Fi Only</Text>
            <Text style={styles.settingDescription}>
              {dataSettings.wifiOnly ? 'Sync only on Wi-Fi' : 'Sync on any network'}
            </Text>
          </View>
          <Switch
            value={dataSettings.wifiOnly}
            onValueChange={(value) => setWifiOnly(value)}
            thumbColor={dataSettings.wifiOnly ? palette.brand500 : palette.ink700}
            trackColor={{ false: palette.ink700, true: palette.brand500 + '40' }}
          />
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Storage</Text>

        <TouchableOpacity style={styles.settingRow} onPress={() => setCacheSize(cycleOption(dataSettings.cacheSize, cacheOptions))}>
          <View style={styles.settingIcon}>
            <Text style={{ fontSize: 20 }}>📦</Text>
          </View>
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>Cache Size</Text>
            <Text style={styles.settingDescription}>
              {dataSettings.cacheSize.charAt(0).toUpperCase() + dataSettings.cacheSize.slice(1)}
            </Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingRow} onPress={() => setImageQuality(cycleOption(dataSettings.imageQuality, qualityOptions))}>
          <View style={styles.settingIcon}>
            <Text style={{ fontSize: 20 }}>🖼️</Text>
          </View>
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>Image Quality</Text>
            <Text style={styles.settingDescription}>
              {dataSettings.imageQuality.charAt(0).toUpperCase() + dataSettings.imageQuality.slice(1)}
            </Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingRow} onPress={() => setOfflineRetention(cycleOption(dataSettings.offlineRetention, retentionOptions))}>
          <View style={styles.settingIcon}>
            <Text style={{ fontSize: 20 }}>📅</Text>
          </View>
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>Offline Retention</Text>
            <Text style={styles.settingDescription}>
              Keep offline data for {dataSettings.offlineRetention} days
            </Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Data Management</Text>

        <TouchableOpacity style={[styles.settingRow, clearCachePress.animatedStyle]} onPress={() => {
          Alert.alert('Clear Cache', 'This will remove cached data and clear any queued offline operations. Continue?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Clear', style: 'destructive', onPress: async () => { await clearCache(); await clearOfflineQueue(); await refreshQueue(); } },
          ]);
        }} onPressIn={clearCachePress.onPressIn} onPressOut={clearCachePress.onPressOut}>
          <View style={styles.settingIcon}>
            <Text style={{ fontSize: 20 }}>🗑️</Text>
          </View>
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>Clear Cache</Text>
            <Text style={styles.settingDescription}>
              Free up storage space
            </Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.settingRow, exportPress.animatedStyle]} onPress={() => {
          Alert.alert('Export Data', 'Export all your data as JSON?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Export', onPress: exportData },
          ]);
        }} onPressIn={exportPress.onPressIn} onPressOut={exportPress.onPressOut}>
          <View style={styles.settingIcon}>
            <Text style={{ fontSize: 20 }}>📤</Text>
          </View>
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>Export Data</Text>
            <Text style={styles.settingDescription}>
              Download all your data
            </Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Current Usage</Text>

        <TouchableOpacity style={styles.settingRow}>
          <View style={styles.settingIcon}>
            <Text style={{ fontSize: 20 }}>💾</Text>
          </View>
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>App Storage</Text>
            <Text style={styles.settingDescription}>
              ~{dataSettings.cacheSize === 'unlimited' ? '∞' : dataSettings.cacheSize} used
            </Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingRow}>
          <View style={styles.settingIcon}>
            <Text style={{ fontSize: 20 }}>📱</Text>
          </View>
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>Offline Records</Text>
            <Text style={styles.settingDescription}>
              {dataSettings.offlineRetention} days of data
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
