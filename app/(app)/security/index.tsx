import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert } from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';
import { useSettingsStore, selectAccountSettings } from '@/store/settingsStore';
import { SecureStorage } from '@/components/SecureStorage';
import { useButtonPress } from '@/hooks/useAnimations';
import { palette } from '@/components/ui';

export default function SecurityScreen() {
  const accountSettings = useSettingsStore(selectAccountSettings);
  const { setBiometricAuth, setTwoFactorAuth, enablePasscode, setLoginAlerts, setPasskeyEnabled } = useSettingsStore();

  const [showPasscodeModal, setShowPasscodeModal] = useState(false);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [passcodeConfirm, setPasscodeConfirm] = useState('');
  const [passcodeStep, setPasscodeStep] = useState<'create' | 'confirm'>('create');

  const biometricPress = useButtonPress();
  const twoFAPress = useButtonPress();
  const passcodePress = useButtonPress();

  const handleBiometricToggle = async () => {
    if (!accountSettings.biometricAuth) {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = hasHardware ? await LocalAuthentication.isEnrolledAsync() : false;
      if (!hasHardware || !isEnrolled) {
        Alert.alert(
          'Biometrics Unavailable',
          'This device does not have enrolled biometric hardware (Face ID / Touch ID / Fingerprint).'
        );
        return;
      }
      const authResult = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Verify your identity to enable biometric unlock',
      });
      if (authResult.success) {
        await SecureStorage.setBiometricEnabled(true);
        setBiometricAuth(true);
      }
    } else {
      await SecureStorage.setBiometricEnabled(false);
      setBiometricAuth(false);
    }
  };

  const handleTwoFAChange = () => {
    const options = ['off', 'totp', 'sms'] as const;
    const currentIndex = options.indexOf(accountSettings.twoFactorAuth);
    const nextIndex = (currentIndex + 1) % options.length;
    setTwoFactorAuth(options[nextIndex]);
  };

  const handlePasscodeToggle = () => {
    if (!accountSettings.passcodeEnabled) {
      setPasscodeStep('create');
      setPasscodeInput('');
      setPasscodeConfirm('');
      setShowPasscodeModal(true);
    } else {
      Alert.alert(
        'Disable Passcode',
        'Are you sure you want to disable the app passcode?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Disable',
            style: 'destructive',
            onPress: async () => {
              await SecureStorage.clearAppPasscode();
              enablePasscode(false);
            },
          },
        ]
      );
    }
  };

  const handleKeyPress = async (key: string) => {
    if (!key) return;
    if (passcodeStep === 'create') {
      if (key === '⌫') {
        setPasscodeInput((prev) => prev.slice(0, -1));
        return;
      }
      const next = passcodeInput + key;
      if (next.length >= 6) {
        setPasscodeConfirm(next);
        setPasscodeInput('');
        setPasscodeStep('confirm');
      } else {
        setPasscodeInput(next);
      }
    } else {
      if (key === '⌫') {
        setPasscodeInput((prev) => prev.slice(0, -1));
        return;
      }
      const next = passcodeInput + key;
      if (next.length >= 6) {
        if (next === passcodeConfirm) {
          await SecureStorage.setAppPasscode(next);
          enablePasscode(true);
          setShowPasscodeModal(false);
          setPasscodeInput('');
          setPasscodeConfirm('');
        } else {
          Alert.alert('Passcode Mismatch', 'Passcodes did not match. Please try again.');
          setPasscodeStep('create');
          setPasscodeInput('');
          setPasscodeConfirm('');
        }
      } else {
        setPasscodeInput(next);
      }
    }
  };

  return (
    <ScrollView style={styles.scrollView} contentContainerStyle={styles.contentContainer}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Security</Text>
        <Text style={styles.headerSubtitle}>Protect your account and data</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Authentication</Text>

        <TouchableOpacity style={[styles.settingRow, biometricPress.animatedStyle]} onPress={handleBiometricToggle} onPressIn={biometricPress.onPressIn} onPressOut={biometricPress.onPressOut} activeOpacity={1}>
          <View style={styles.settingIcon}>
            <Text style={{ fontSize: 20 }}>🔐</Text>
          </View>
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>Biometric Authentication</Text>
            <Text style={styles.settingDescription}>
              Use Face ID, Touch ID, or Fingerprint to unlock
            </Text>
          </View>
          <Switch
            value={accountSettings.biometricAuth}
            onValueChange={() => { void handleBiometricToggle(); }}
            thumbColor={accountSettings.biometricAuth ? palette.brand500 : palette.ink700}
            trackColor={{ false: palette.ink700, true: palette.brand500 + '40' }}
          />
        </TouchableOpacity>

        <TouchableOpacity style={[styles.settingRow, twoFAPress.animatedStyle]} onPress={handleTwoFAChange} onPressIn={twoFAPress.onPressIn} onPressOut={twoFAPress.onPressOut}>
          <View style={styles.settingIcon}>
            <Text style={{ fontSize: 20 }}>🔑</Text>
          </View>
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>Two-Factor Authentication</Text>
            <Text style={styles.settingDescription}>
              {accountSettings.twoFactorAuth === 'off' ? 'Disabled' :
               accountSettings.twoFactorAuth === 'totp' ? 'Authenticator App (TOTP)' :
               'SMS Codes'}
            </Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.settingRow, passcodePress.animatedStyle]} onPress={handlePasscodeToggle} onPressIn={passcodePress.onPressIn} onPressOut={passcodePress.onPressOut} activeOpacity={1}>
          <View style={styles.settingIcon}>
            <Text style={{ fontSize: 20 }}>🔢</Text>
          </View>
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>App Passcode</Text>
            <Text style={styles.settingDescription}>
              {accountSettings.passcodeEnabled ? 'Enabled (SecureStore)' : 'Disabled'}
            </Text>
          </View>
          <Switch
            value={accountSettings.passcodeEnabled}
            onValueChange={() => handlePasscodeToggle()}
            thumbColor={accountSettings.passcodeEnabled ? palette.brand500 : palette.ink700}
            trackColor={{ false: palette.ink700, true: palette.brand500 + '40' }}
          />
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Session Management</Text>

        <TouchableOpacity style={styles.settingRow}>
          <View style={styles.settingIcon}>
            <Text style={{ fontSize: 20 }}>⏱️</Text>
          </View>
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>Auto-Lock Timeout</Text>
            <Text style={styles.settingDescription}>
              Lock after {accountSettings.sessionTimeout} minutes of inactivity
            </Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingRow} activeOpacity={1}>
          <View style={styles.settingIcon}>
            <Text style={{ fontSize: 20 }}>🔔</Text>
          </View>
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>Login Alerts</Text>
            <Text style={styles.settingDescription}>
              Get notified when a new device logs in
            </Text>
          </View>
          <Switch
            value={accountSettings.loginAlerts}
            onValueChange={(value) => setLoginAlerts(value)}
            thumbColor={accountSettings.loginAlerts ? palette.brand500 : palette.ink700}
            trackColor={{ false: palette.ink700, true: palette.brand500 + '40' }}
          />
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingRow}>
          <View style={styles.settingIcon}>
            <Text style={{ fontSize: 20 }}>📱</Text>
          </View>
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>Trusted Devices</Text>
            <Text style={styles.settingDescription}>
              {accountSettings.trustedDeviceCount} trusted device(s)
            </Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Advanced Security</Text>

        <TouchableOpacity style={styles.settingRow} activeOpacity={1}>
          <View style={styles.settingIcon}>
            <Text style={{ fontSize: 20 }}>🔐</Text>
          </View>
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>Passkeys (WebAuthn)</Text>
            <Text style={styles.settingDescription}>
              Passwordless authentication with security keys
            </Text>
          </View>
          <Switch
            value={accountSettings.passkeyEnabled}
            onValueChange={(value) => setPasskeyEnabled(value)}
            thumbColor={accountSettings.passkeyEnabled ? palette.brand500 : palette.ink700}
            trackColor={{ false: palette.ink700, true: palette.brand500 + '40' }}
          />
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingRow}>
          <View style={styles.settingIcon}>
            <Text style={{ fontSize: 20 }}>🔑</Text>
          </View>
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>Recovery Codes</Text>
            <Text style={styles.settingDescription}>
              {accountSettings.backupCodeCount} backup codes available
            </Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingRow}>
          <View style={styles.settingIcon}>
            <Text style={{ fontSize: 20 }}>🔒</Text>
          </View>
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>API Key Management</Text>
            <Text style={styles.settingDescription}>
              Manage API keys for integrations
            </Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>
      </View>

      {showPasscodeModal && (
        <View style={styles.modalOverlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>
              {passcodeStep === 'create' ? 'Create Passcode' : 'Confirm Passcode'}
            </Text>
            <Text style={styles.modalSubtitle}>
              {passcodeStep === 'create' ? 'Enter a 6 digit passcode' : 'Re-enter your passcode to confirm'}
            </Text>
            <View style={styles.passcodeInput}>
              {[...passcodeInput].map((_, i) => (
                <Text key={i} style={styles.passcodeDot}>&bull;</Text>
              ))}
              {[...Array(Math.max(0, 6 - passcodeInput.length))].map((_, i) => (
                <Text key={i} style={[styles.passcodeDot, styles.passcodeDotEmpty]}>&bull;</Text>
              ))}
            </View>
            <View style={styles.keypad}>
              {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].map((key, idx) => (
                <TouchableOpacity key={`${key}-${idx}`} style={styles.key} onPress={() => { void handleKeyPress(key); }}>
                  <Text style={styles.keyText}>{key}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      )}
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
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modal: {
    backgroundColor: palette.ink850,
    borderRadius: 20,
    padding: 24,
    width: '100%',
    maxWidth: 320,
    borderWidth: 1,
    borderColor: palette.ink700,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: palette.mist100,
    textAlign: 'center',
    marginBottom: 4,
  },
  modalSubtitle: {
    fontSize: 14,
    color: palette.mist400,
    textAlign: 'center',
    marginBottom: 24,
  },
  passcodeInput: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  passcodeDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: palette.brand500,
  },
  passcodeDotEmpty: {
    borderColor: palette.ink700,
  },
  keypad: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  key: {
    width: 72,
    height: 72,
    borderRadius: 12,
    backgroundColor: palette.ink700,
    alignItems: 'center',
    justifyContent: 'center',
    margin: 4,
  },
  keyText: {
    fontSize: 24,
    fontWeight: '600',
    color: palette.mist100,
  },
});