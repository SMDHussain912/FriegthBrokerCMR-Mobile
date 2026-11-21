import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert } from 'react-native';
import { useSettingsStore, selectNotificationsSettings } from '@/store/settingsStore';
import { useButtonPress } from '@/hooks/useAnimations';
import { styles, palette } from '@/components/ui';

export default function NotificationsScreen() {
  const notificationSettings = useSettingsStore(selectNotificationsSettings);
  const { setPushEnabled, setChannelEnabled, setQuietHoursEnabled, setQuietHoursStart, setQuietHoursEnd, setVibration, setSound, setBadgeCount, setGrouping, setPreview, setCriticalAlerts, setEmailEnabled } = useSettingsStore();

  const channelMap = [
    { id: 'loadAssigned', title: 'Load Assigned', description: 'New loads assigned to you', icon: '📦' },
    { id: 'loadUpdated', title: 'Load Updated', description: 'Status changes on your loads', icon: '🔄' },
    { id: 'loadDelivered', title: 'Load Delivered', description: 'Confirmation when loads are delivered', icon: '✅' },
    { id: 'carrierVetting', title: 'Carrier Vetting', description: 'Carrier approval updates', icon: '🚛' },
    { id: 'paymentReceived', title: 'Payment Received', description: 'Incoming payment notifications', icon: '💰' },
    { id: 'paymentFailed', title: 'Payment Failed', description: 'Failed payment alerts', icon: '❌' },
    { id: 'documentExpiring', title: 'Document Expiring', description: 'Expiring document warnings', icon: '📄' },
    { id: 'systemAlerts', title: 'System Alerts', description: 'Critical system notifications', icon: '🚨' },
    { id: 'teamMentions', title: 'Team Mentions', description: 'When teammates mention you', icon: '💬' },
    { id: 'marketing', title: 'Marketing', description: 'Product updates and tips', icon: '📢' },
  ];

  const pushPress = useButtonPress();

  return (
    <ScrollView style={styles.scrollView} contentContainerStyle={styles.contentContainer}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Notifications</Text>
        <Text style={styles.headerSubtitle}>Manage how you receive updates</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Push Notifications</Text>

        <TouchableOpacity style={[styles.settingRow, pushPress.animatedStyle]} onPress={() => setPushEnabled(!notificationSettings.pushEnabled)} onPressIn={pushPress.onPressIn} onPressOut={pushPress.onPressOut}>
          <View style={styles.settingIcon}>
            <Text style={{ fontSize: 20 }}>🔔</Text>
          </View>
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>Push Notifications</Text>
            <Text style={styles.settingDescription}>
              {notificationSettings.pushEnabled ? 'Enabled' : 'Disabled'}
            </Text>
          </View>
          <Switch
            value={notificationSettings.pushEnabled}
            onValueChange={() => {}}
            onPress={() => setPushEnabled(!notificationSettings.pushEnabled)}
            thumbColor={notificationSettings.pushEnabled ? palette.brand500 : palette.ink700}
            trackColor={{ false: palette.ink700, true: palette.brand500 + '40' }}
          />
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Notification Channels</Text>

        {channelMap.map((channel) => {
          const channelConfig = notificationSettings.channels[channel.id as keyof typeof notificationSettings.channels];
          const channelPress = useButtonPress();
          return (
            <TouchableOpacity key={channel.id} style={[styles.settingRow, channelPress.animatedStyle]} onPress={() => setChannelEnabled(channel.id, !channelConfig.enabled)} onPressIn={channelPress.onPressIn} onPressOut={channelPress.onPressOut}>
              <View style={styles.settingIcon}>
                <Text style={{ fontSize: 20 }}>{channel.icon}</Text>
              </View>
              <View style={styles.settingText}>
                <Text style={styles.settingTitle}>{channel.title}</Text>
                <Text style={styles.settingDescription}>{channel.description}</Text>
              </View>
              <Switch
                value={channelConfig.enabled}
                onValueChange={() => {}}
                onPress={() => setChannelEnabled(channel.id, !channelConfig.enabled)}
                thumbColor={channelConfig.enabled ? palette.brand500 : palette.ink700}
                trackColor={{ false: palette.ink700, true: palette.brand500 + '40' }}
              />
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quiet Hours</Text>

        <TouchableOpacity style={styles.settingRow}>
          <View style={styles.settingIcon}>
            <Text style={{ fontSize: 20 }}>🌙</Text>
          </View>
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>Quiet Hours</Text>
            <Text style={styles.settingDescription}>
              {notificationSettings.quietHours.enabled ? `Active ${notificationSettings.quietHours.start} - ${notificationSettings.quietHours.end}` : 'Disabled'}
            </Text>
          </View>
          <Switch
            value={notificationSettings.quietHours.enabled}
            onValueChange={() => {}}
            onPress={() => setQuietHoursEnabled(!notificationSettings.quietHours.enabled)}
            thumbColor={notificationSettings.quietHours.enabled ? palette.brand500 : palette.ink700}
            trackColor={{ false: palette.ink700, true: palette.brand500 + '40' }}
          />
        </TouchableOpacity>

        {notificationSettings.quietHours.enabled && (
          <>
            <TouchableOpacity style={styles.settingRow}>
              <View style={styles.settingIcon}>
                <Text style={{ fontSize: 20 }}>🕐</Text>
              </View>
              <View style={styles.settingText}>
                <Text style={styles.settingTitle}>Start Time</Text>
                <Text style={styles.settingDescription}>
                  {notificationSettings.quietHours.start}
                </Text>
              </View>
              <Text style={styles.chevron}>›</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.settingRow}>
              <View style={styles.settingIcon}>
                <Text style={{ fontSize: 20 }}>🕐</Text>
              </View>
              <View style={styles.settingText}>
                <Text style={styles.settingTitle}>End Time</Text>
                <Text style={styles.settingDescription}>
                  {notificationSettings.quietHours.end}
                </Text>
              </View>
              <Text style={styles.chevron}>›</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.settingRow}>
              <View style={styles.settingIcon}>
                <Text style={{ fontSize: 20 }}>🌍</Text>
              </View>
              <View style={styles.settingText}>
                <Text style={styles.settingTitle}>Timezone</Text>
                <Text style={styles.settingDescription}>
                  {notificationSettings.quietHours.timezone}
                </Text>
              </View>
              <Text style={styles.chevron}>›</Text>
            </TouchableOpacity>
          </>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Advanced</Text>

        <TouchableOpacity style={styles.settingRow}>
          <View style={styles.settingIcon}>
            <Text style={{ fontSize: 20 }}>📧</Text>
          </View>
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>Email Notifications</Text>
            <Text style={styles.settingDescription}>
              Also send notifications via email
            </Text>
          </View>
          <Switch
            value={notificationSettings.emailEnabled}
            onValueChange={() => {}}
            thumbColor={notificationSettings.emailEnabled ? palette.brand500 : palette.ink700}
            trackColor={{ false: palette.ink700, true: palette.brand500 + '40' }}
          />
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingRow}>
          <View style={styles.settingIcon}>
            <Text style={{ fontSize: 20 }}>🔊</Text>
          </View>
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>Sound</Text>
            <Text style={styles.settingDescription}>
              {notificationSettings.sound === 'default' ? 'Default' : notificationSettings.sound === 'custom' ? 'Custom' : 'None'}
            </Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingRow}>
          <View style={styles.settingIcon}>
            <Text style={{ fontSize: 20 }}>📳</Text>
          </View>
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>Vibration</Text>
            <Text style={styles.settingDescription}>
              {notificationSettings.vibration ? 'Enabled' : 'Disabled'}
            </Text>
          </View>
          <Switch
            value={notificationSettings.vibration}
            onValueChange={() => {}}
            thumbColor={notificationSettings.vibration ? palette.brand500 : palette.ink700}
            trackColor={{ false: palette.ink700, true: palette.brand500 + '40' }}
          />
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingRow}>
          <View style={styles.settingIcon}>
            <Text style={{ fontSize: 20 }}>🎯</Text>
          </View>
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>Badge Count</Text>
            <Text style={styles.settingDescription}>
              {notificationSettings.badgeCount ? 'Enabled' : 'Disabled'}
            </Text>
          </View>
          <Switch
            value={notificationSettings.badgeCount}
            onValueChange={() => {}}
            thumbColor={notificationSettings.badgeCount ? palette.brand500 : palette.ink700}
            trackColor={{ false: palette.ink700, true: palette.brand500 + '40' }}
          />
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingRow}>
          <View style={styles.settingIcon}>
            <Text style={{ fontSize: 20 }}>📑</Text>
          </View>
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>Group Notifications</Text>
            <Text style={styles.settingDescription}>
              {notificationSettings.grouping ? 'Enabled' : 'Disabled'}
            </Text>
          </View>
          <Switch
            value={notificationSettings.grouping}
            onValueChange={() => {}}
            thumbColor={notificationSettings.grouping ? palette.brand500 : palette.ink700}
            trackColor={{ false: palette.ink700, true: palette.brand500 + '40' }}
          />
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingRow}>
          <View style={styles.settingIcon}>
            <Text style={{ fontSize: 20 }}>👁️</Text>
          </View>
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>Preview</Text>
            <Text style={styles.settingDescription}>
              {notificationSettings.preview.charAt(0).toUpperCase() + notificationSettings.preview.slice(1).replace('-', ' ')}
            </Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingRow}>
          <View style={styles.settingIcon}>
            <Text style={{ fontSize: 20 }}>🚨</Text>
          </View>
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>Critical Alerts</Text>
            <Text style={styles.settingDescription}>
              {notificationSettings.criticalAlerts ? 'Enabled - bypass quiet hours' : 'Disabled'}
            </Text>
          </View>
          <Switch
            value={notificationSettings.criticalAlerts}
            onValueChange={() => {}}
            thumbColor={notificationSettings.criticalAlerts ? palette.brand500 : palette.ink700}
            trackColor={{ false: palette.ink700, true: palette.brand500 + '40' }}
          />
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
