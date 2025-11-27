// ARQUIVO: src/components/SettingsItem.tsx
import { MaterialIcons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { THEME } from '../constants/theme';

interface SettingsItemProps {
  icon: keyof typeof MaterialIcons.glyphMap;
  label: string;
  value?: string; // Texto (ex: "Every Day")
  isSwitch?: boolean; // Se é um toggle ou seta
  switchValue?: boolean;
  onSwitchChange?: (val: boolean) => void;
  onPress?: () => void;
}

export default function SettingsItem({ 
  icon, 
  label, 
  value, 
  isSwitch, 
  switchValue, 
  onSwitchChange,
  onPress 
}: SettingsItemProps) {
  return (
    <TouchableOpacity 
      style={styles.container} 
      onPress={onPress} 
      disabled={isSwitch} // Se for switch, o toque no container não faz nada, só no switch
      activeOpacity={0.7}
    >
      <View style={styles.left}>
        <View style={styles.iconBg}>
          <MaterialIcons name={icon} size={24} color={THEME.colors.textDark} />
        </View>
        <Text style={styles.label}>{label}</Text>
      </View>

      <View style={styles.right}>
        {value && <Text style={styles.valueText}>{value}</Text>}
        
        {isSwitch ? (
          <Switch
            trackColor={{ false: THEME.colors.border, true: THEME.colors.primary }}
            thumbColor={THEME.colors.white}
            onValueChange={onSwitchChange}
            value={switchValue}
          />
        ) : (
          <MaterialIcons name="arrow-forward-ios" size={16} color={THEME.colors.textLight} />
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  left: { flexDirection: 'row', alignItems: 'center' },
  iconBg: {
    width: 40,
    height: 40,
    backgroundColor: THEME.colors.background,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  label: { fontSize: 16, color: THEME.colors.textDark, fontWeight: '500' },
  right: { flexDirection: 'row', alignItems: 'center' },
  valueText: { fontSize: 16, color: THEME.colors.textLight, marginRight: 8 },
});