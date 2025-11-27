import { MaterialIcons } from '@expo/vector-icons';

export interface Medication {
  id: string;
  name?: string;
  time?: string;
  active?: boolean;
  icon?: keyof typeof MaterialIcons.glyphMap;
  variant?: 'default' | 'empty';
  compartment?: number;
}

export interface ThemeColors {
  primary: string;
  background: string;
  cardBg: string;
  textDark: string;
  textLight: string;
  danger: string;
  success: string;
  border: string;
  white: string;
}