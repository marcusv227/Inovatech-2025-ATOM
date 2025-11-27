import { MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { THEME } from '../constants/theme';

interface HeaderProps {
  batteryLevel?: number;
  isConnected?: boolean;
}

export default function Header({ batteryLevel = 95, isConnected = true }: HeaderProps) {
  return (
    <View style={styles.container}>
      <View style={styles.leftContainer}>
        <View style={styles.iconWrapper}>
           <MaterialCommunityIcons name="pill" size={20} color={THEME.colors.white} />
        </View>
        <Text style={styles.title}>ATOM Controller</Text>
      </View>

      <View style={styles.rightContainer}>
        <View style={styles.statusTag}>
          <View style={[styles.dot, { backgroundColor: isConnected ? THEME.colors.success : THEME.colors.danger }]} />
          <Text style={styles.statusText}>{isConnected ? 'Connected' : 'Offline'}</Text>
        </View>

        <View style={styles.batteryTag}>
          <MaterialIcons name="battery-full" size={20} color={THEME.colors.textLight} />
          <Text style={styles.batteryText}>{batteryLevel}%</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 15 },
  leftContainer: { flexDirection: 'row', alignItems: 'center' },
  iconWrapper: { width: 32, height: 32, backgroundColor: THEME.colors.primary, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  title: { fontSize: 20, fontWeight: 'bold', color: THEME.colors.textDark },
  rightContainer: { flexDirection: 'row', alignItems: 'center', gap: 15 },
  statusTag: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  statusText: { fontSize: 12, fontWeight: '600', color: THEME.colors.textLight },
  batteryTag: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  batteryText: { fontSize: 12, fontWeight: '600', color: THEME.colors.textLight },
});