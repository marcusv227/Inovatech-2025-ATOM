// ARQUIVO: src/components/MedicationCard.tsx
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { THEME } from '../constants/theme';
import { Medication } from '../constants/types';

interface MedicationCardProps {
  data: Medication;
  onDispense?: (medication: Medication) => void;
  onToggle?: (id: string) => void;
  // NOVAS PROPS
  isSelectionMode?: boolean;
  isSelected?: boolean;
  onLongPress?: () => void;
  onPress?: () => void; // Vamos controlar o click de fora agora
}

export default function MedicationCard({ 
  data, 
  onDispense, 
  onToggle,
  isSelectionMode = false,
  isSelected = false,
  onLongPress,
  onPress
}: MedicationCardProps) {
  const router = useRouter();
  const isEmpty = data.variant === 'empty';

  // Se for card vazio, mantém comportamento antigo
  if (isEmpty) {
    return (
      <TouchableOpacity 
        style={[styles.card, styles.cardEmpty]} 
        onPress={() => router.push('/add')}
        activeOpacity={0.7}
      >
        <View style={styles.cardHeader}>
          <MaterialIcons name="add-circle-outline" size={28} color={THEME.colors.textLight} />
        </View>
        <View style={styles.inputContainer}>
          <Text style={[styles.nameText, { color: THEME.colors.textLight }]}>Empty</Text>
          <View style={styles.timeBox}>
             <Text style={[styles.timeText, { color: THEME.colors.textLight }]}>00:00</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  }

  // --- CARD NORMAL COM SUPORTE A SELEÇÃO ---
  return (
    <Pressable 
      style={[
        styles.card, 
        isSelected && styles.cardSelected // Estilo visual quando selecionado
      ]} 
      onPress={onPress}
      onLongPress={onLongPress}
      delayLongPress={300} // Tempo para ativar o long press
    >
      {/* Ícone de Check Overlay quando selecionado */}
      {isSelected && (
        <View style={styles.checkOverlay}>
          <MaterialIcons name="check-circle" size={24} color={THEME.colors.primary} />
        </View>
      )}

      <View style={styles.cardHeader}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
          <MaterialIcons 
            name={data.icon || "medication"} 
            size={28} 
            color={isSelected ? THEME.colors.primary : THEME.colors.primary} 
          />
          {data.compartment && (
             <View style={styles.badge}>
               <Text style={styles.badgeText}>{data.compartment}</Text>
             </View>
          )}
        </View>
        
        {/* Esconde o Switch se estiver em modo de seleção para não atrapalhar */}
        {!isSelectionMode && (
          <Switch
            trackColor={{ false: THEME.colors.border, true: THEME.colors.primary }}
            thumbColor={THEME.colors.white}
            value={data.active}
            onValueChange={() => onToggle && onToggle(data.id)}
          />
        )}
      </View>

      <View style={styles.inputContainer}>
        <Text style={styles.nameText} numberOfLines={1}>{data.name}</Text>
        <View style={styles.timeBox}>
           <Text style={styles.timeText}>{data.time}</Text>
        </View>
      </View>

      <TouchableOpacity 
        style={[styles.button, isSelectionMode && { opacity: 0.5 }]} 
        onPress={() => !isSelectionMode && onDispense && onDispense(data)}
        disabled={isSelectionMode} // Desabilita botão Dispense no modo seleção
        activeOpacity={0.8}
      >
        <Text style={styles.buttonText}>Dispense Now</Text>
      </TouchableOpacity>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // ... estilos anteriores ...
  card: { backgroundColor: THEME.colors.cardBg, borderRadius: THEME.borderRadius, padding: 15, height: 220, justifyContent: 'space-between', marginBottom: 15, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 3, borderWidth: 2, borderColor: 'transparent' },
  
  // Novo estilo de seleção
  cardSelected: {
    borderColor: THEME.colors.primary, // Borda azul
    backgroundColor: THEME.colors.primaryLight, // Fundo levemente azul
  },
  checkOverlay: {
    position: 'absolute',
    top: 10,
    right: 10,
    zIndex: 10,
    backgroundColor: '#FFF',
    borderRadius: 12,
  },

  // ... (mantenha os outros estilos: cardEmpty, cardHeader, inputContainer, etc)
  cardEmpty: { opacity: 0.6, borderWidth: 2, borderColor: THEME.colors.border, borderStyle: 'dashed', elevation: 0, backgroundColor: 'transparent' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  inputContainer: { marginVertical: 10 },
  nameText: { fontSize: 16, fontWeight: 'bold', color: THEME.colors.textDark, marginBottom: 8 },
  timeBox: { backgroundColor: '#F8FAFC', padding: 8, borderRadius: 8, alignItems: 'center' },
  timeText: { fontSize: 24, fontWeight: 'bold', color: THEME.colors.textDark },
  button: { backgroundColor: THEME.colors.primary, paddingVertical: 10, borderRadius: 8, alignItems: 'center' },
  buttonDisabled: { backgroundColor: THEME.colors.border },
  buttonText: { color: THEME.colors.white, fontWeight: '600', fontSize: 13 },
  badge: { backgroundColor: THEME.colors.primaryLight, borderRadius: 10, width: 20, height: 20, alignItems: 'center', justifyContent: 'center' },
  badgeText: { fontSize: 12, fontWeight: 'bold', color: THEME.colors.primary },
});