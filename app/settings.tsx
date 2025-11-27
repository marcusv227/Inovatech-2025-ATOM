import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { THEME } from '../constants/theme';

const SectionTitle = ({ title }: { title: string }) => (
  <Text style={styles.sectionTitle}>{title}</Text>
);

const SettingRow = ({ 
  icon, 
  label, 
  isSwitch = false, 
  value = false, 
  onValueChange, 
  onPress 
}: any) => (
  <TouchableOpacity 
    style={styles.row} 
    onPress={onPress} 
    disabled={isSwitch}
    activeOpacity={0.7}
  >
    <View style={styles.rowLeft}>
      <View style={styles.iconContainer}>
        <MaterialIcons name={icon} size={22} color={THEME.colors.textLight} />
      </View>
      <Text style={styles.rowLabel}>{label}</Text>
    </View>

    <View style={styles.rowRight}>
      {isSwitch ? (
        <Switch
          trackColor={{ false: THEME.colors.border, true: THEME.colors.primary }}
          thumbColor={'#FFFFFF'}
          onValueChange={onValueChange}
          value={value}
        />
      ) : (
        <MaterialIcons name="chevron-right" size={24} color={THEME.colors.textLight} />
      )}
    </View>
  </TouchableOpacity>
);

export default function SettingsScreen() {
  const router = useRouter();

  const [notifications, setNotifications] = useState(true);
  const [reminders, setReminders] = useState(true);
  const [lowMedAlerts, setLowMedAlerts] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <MaterialIcons name="arrow-back" size={24} color={THEME.colors.textDark} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        
        <View style={styles.profileSummary}>
          <View style={styles.avatarContainer}>
             <MaterialIcons name="person" size={40} color={THEME.colors.primary} />
          </View>
          <View>
            <Text style={styles.profileName}>Jane Doe</Text>
            <Text style={styles.profileEmail}>jane.doe@email.com</Text>
          </View>
        </View>

        <View style={styles.section}>
          <SectionTitle title="Account" />
          <View style={styles.card}>
            <SettingRow icon="lock" label="Change Password" onPress={() => {}} />
          </View>
        </View>

        <View style={styles.section}>
          <SectionTitle title="ATOM Device" />
          <View style={styles.card}>
            <SettingRow icon="wifi" label="Connectivity" onPress={() => router.push('/connectivity')} />
            <View style={styles.divider} />
            <SettingRow icon="system-update" label="Firmware Update" onPress={() => {}} />
            <View style={styles.divider} />
            <SettingRow icon="info-outline" label="Device Information" onPress={() => {}} />
          </View>
        </View>

        <View style={styles.section}>
          <SectionTitle title="Notifications" />
          <View style={styles.card}>
            <SettingRow 
              icon="notifications-none" 
              label="Push Notifications" 
              isSwitch 
              value={notifications} 
              onValueChange={setNotifications} 
            />
            <View style={styles.divider} />
            <SettingRow 
              icon="medication" 
              label="Dispensing Reminders" 
              isSwitch 
              value={reminders} 
              onValueChange={setReminders} 
            />
            <View style={styles.divider} />
            <SettingRow 
              icon="warning-amber" 
              label="Low Medication Alerts" 
              isSwitch 
              value={lowMedAlerts} 
              onValueChange={setLowMedAlerts} 
            />
          </View>
        </View>

        <View style={styles.section}>
          <SectionTitle title="App Settings" />
          <View style={styles.card}>
            <SettingRow 
              icon="dark-mode" 
              label="Dark Mode" 
              isSwitch 
              value={darkMode} 
              onValueChange={setDarkMode} 
            />
            <View style={styles.divider} />
            <SettingRow icon="help-outline" label="Help & Support" onPress={() => {}} />
            <View style={styles.divider} />
            <SettingRow icon="privacy-tip" label="Privacy Policy" onPress={() => {}} />
          </View>
        </View>

        <TouchableOpacity style={styles.logoutButton} activeOpacity={0.8}>
          <Text style={styles.logoutButtonText}>Log Out</Text>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.colors.background },
  
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: THEME.colors.background,
  },
  backButton: { padding: 4 },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: THEME.colors.textDark },

  content: { padding: 20, paddingBottom: 40 },

  profileSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  avatarContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: THEME.colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  profileName: { fontSize: 18, fontWeight: 'bold', color: THEME.colors.textDark },
  profileEmail: { fontSize: 14, color: THEME.colors.textLight },

  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: THEME.colors.textDark, marginBottom: 12 },
  card: {
    backgroundColor: THEME.colors.cardBg,
    borderRadius: 16,
    paddingHorizontal: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
  },
  rowLeft: { flexDirection: 'row', alignItems: 'center' },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: THEME.colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  rowLabel: { fontSize: 15, color: THEME.colors.textDark, fontWeight: '500' },
  rowRight: { flexDirection: 'row', alignItems: 'center' },
  
  divider: { height: 1, backgroundColor: THEME.colors.border },

  logoutButton: {
    backgroundColor: THEME.colors.primary,
    borderRadius: 30,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
    shadowColor: THEME.colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  logoutButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
});