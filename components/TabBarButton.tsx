import React from 'react';
import { GestureResponderEvent, StyleSheet, TouchableOpacity, View } from 'react-native';
import { THEME } from '../constants/theme';

interface TabBarButtonProps {
  children: React.ReactNode;
  onPress?: (event: GestureResponderEvent) => void;
}

export default function TabBarButton({ children, onPress }: TabBarButtonProps) {
  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.9}
    >
      <View style={styles.circle}>
        {children}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { top: -30, justifyContent: 'center', alignItems: 'center', shadowColor: THEME.colors.primary, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 6, elevation: 5 },
  circle: { width: 70, height: 70, borderRadius: 35, backgroundColor: THEME.colors.primary, borderWidth: 4, borderColor: THEME.colors.background, justifyContent: 'center', alignItems: 'center' },
});