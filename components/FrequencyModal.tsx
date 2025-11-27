// ARQUIVO: src/components/FrequencyModal.tsx
import { MaterialIcons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { THEME } from '../constants/theme';

interface FrequencyModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (frequency: string, days: string[]) => void;
}

const WEEKDAYS = [
  { id: 'Sun', label: 'D' }, // Domingo
  { id: 'Mon', label: 'S' }, // Segunda
  { id: 'Tue', label: 'T' },
  { id: 'Wed', label: 'Q' },
  { id: 'Thu', label: 'Q' },
  { id: 'Fri', label: 'S' },
  { id: 'Sat', label: 'S' },
];

export default function FrequencyModal({ visible, onClose, onSave }: FrequencyModalProps) {
  const [type, setType] = useState<'everyday' | 'specific'>('everyday');
  const [selectedDays, setSelectedDays] = useState<string[]>([]);

  const toggleDay = (dayId: string) => {
    if (selectedDays.includes(dayId)) {
      setSelectedDays(selectedDays.filter(d => d !== dayId));
    } else {
      setSelectedDays([...selectedDays, dayId]);
    }
    setType('specific'); // Força mudar para específico se clicar num dia
  };

  const handleSave = () => {
    onSave(type, type === 'everyday' ? [] : selectedDays);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.container}>
          <Text style={styles.title}>Frequência</Text>

          {/* Opção: Todo Dia */}
          <TouchableOpacity 
            style={[styles.option, type === 'everyday' && styles.optionSelected]} 
            onPress={() => setType('everyday')}
          >
            <Text style={[styles.optionText, type === 'everyday' && styles.optionTextSelected]}>
              Todo dia
            </Text>
            {type === 'everyday' && <MaterialIcons name="check" size={20} color={THEME.colors.primary} />}
          </TouchableOpacity>

          {/* Opção: Dias Específicos */}
          <View style={styles.section}>
            <Text style={styles.subtitle}>Dias da Semana</Text>
            <View style={styles.weekGrid}>
              {WEEKDAYS.map((day) => {
                const isSelected = selectedDays.includes(day.id) && type === 'specific';
                return (
                  <TouchableOpacity
                    key={day.id}
                    style={[styles.dayCircle, isSelected && styles.dayCircleSelected]}
                    onPress={() => toggleDay(day.id)}
                  >
                    <Text style={[styles.dayText, isSelected && styles.dayTextSelected]}>
                      {day.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            <Text style={styles.helperText}>
              {type === 'specific' && selectedDays.length > 0 
                ? 'Repetir semanalmente nesses dias.' 
                : 'Selecione os dias para repetir.'}
            </Text>
          </View>

          {/* Botões de Ação */}
          <View style={styles.footer}>
            <TouchableOpacity onPress={onClose} style={styles.btnCancel}>
              <Text style={styles.btnCancelText}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleSave} style={styles.btnSave}>
              <Text style={styles.btnSaveText}>Confirmar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  container: { backgroundColor: THEME.colors.cardBg, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24 },
  title: { fontSize: 20, fontWeight: 'bold', color: THEME.colors.textDark, marginBottom: 16 },
  option: { flexDirection: 'row', justifyContent: 'space-between', padding: 16, borderRadius: 12, backgroundColor: THEME.colors.background, marginBottom: 16 },
  optionSelected: { borderColor: THEME.colors.primary, borderWidth: 1, backgroundColor: THEME.colors.primaryLight },
  optionText: { fontSize: 16, color: THEME.colors.textDark },
  optionTextSelected: { color: THEME.colors.primary, fontWeight: '600' },
  section: { marginBottom: 24 },
  subtitle: { fontSize: 16, fontWeight: '600', color: THEME.colors.textDark, marginBottom: 12 },
  weekGrid: { flexDirection: 'row', justifyContent: 'space-between' },
  dayCircle: { width: 40, height: 40, borderRadius: 20, backgroundColor: THEME.colors.background, alignItems: 'center', justifyContent: 'center' },
  dayCircleSelected: { backgroundColor: THEME.colors.primary },
  dayText: { color: THEME.colors.textLight, fontWeight: '600' },
  dayTextSelected: { color: '#FFF' },
  helperText: { marginTop: 8, fontSize: 12, color: THEME.colors.textLight },
  footer: { flexDirection: 'row', justifyContent: 'space-between', gap: 16 },
  btnCancel: { flex: 1, padding: 16, alignItems: 'center' },
  btnCancelText: { color: THEME.colors.textLight, fontWeight: '600' },
  btnSave: { flex: 1, backgroundColor: THEME.colors.primary, borderRadius: 12, padding: 16, alignItems: 'center' },
  btnSaveText: { color: '#FFF', fontWeight: 'bold' },
});