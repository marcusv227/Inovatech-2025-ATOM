import { MaterialIcons } from '@expo/vector-icons';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router'; // Importar useLocalSearchParams
import React, { useCallback, useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import FrequencyModal from '../../components/FrequencyModal';
import ScrollPicker from '../../components/ScrollPicker';
import SettingsItem from '../../components/SettingsItem';
import { THEME } from '../../constants/theme';
import { useMedicationContext } from '../../context/MedicationContext';

// Dados para os Pickers
const HOURS = Array.from({ length: 12 }, (_, i) => (i + 1).toString().padStart(2, '0'));
const MINUTES = Array.from({ length: 60 }, (_, i) => i.toString().padStart(2, '0'));
const PERIODS = ['AM', 'PM'];
const COMPARTMENTS = [1, 2, 3, 4, 5, 6, 7]; // Slots do ATOM

export default function AddMedicineScreen() {
  const router = useRouter();
  
  // Pegamos o ID se ele foi passado pela navegação (Modo Edição)
  const { id } = useLocalSearchParams(); 
  const isEditing = !!id;

  const { addMedication, updateMedication, medications } = useMedicationContext();

  // Estados
  const [medName, setMedName] = useState('');
  const [reminderEnabled, setReminderEnabled] = useState(true);
  
  // Horário
  const [selectedHour, setSelectedHour] = useState('09');
  const [selectedMinute, setSelectedMinute] = useState('30');
  const [selectedPeriod, setSelectedPeriod] = useState('AM');

  // Compartimento (Novo)
  const [selectedCompartment, setSelectedCompartment] = useState(1);

  // Extras
  const [modalVisible, setModalVisible] = useState(false);
  const [freqLabel, setFreqLabel] = useState('Todo dia');

  // --- FUNÇÃO PARA RESETAR O FORMULÁRIO ---
  const resetForm = useCallback(() => {
    setMedName('');
    setReminderEnabled(true);
    setSelectedHour('09');
    setSelectedMinute('30');
    setSelectedPeriod('AM');
    setSelectedCompartment(1);
    setFreqLabel('Todo dia');
  }, []);

  // --- EFEITO PARA LIMPAR O FORMULÁRIO QUANDO A TELA GANHA FOCO (se não for edição) ---
  useFocusEffect(
    useCallback(() => {
      if (!isEditing) {
        resetForm();
      }
    }, [isEditing, resetForm])
  );

  // --- EFEITO PARA PREENCHER OS DADOS EM MODO DE EDIÇÃO ---
  useEffect(() => {
    if (isEditing) {
      const medToEdit = medications.find(m => m.id === id);
      if (medToEdit) {
        setMedName(medToEdit.name || '');
        setReminderEnabled(medToEdit.active || false);
        setSelectedCompartment(medToEdit.compartment || 1);

        // Decodificar hora (HH:mm) para o formato da Roleta (h, m, AM/PM)
        if (medToEdit.time) {
          const [h, m] = medToEdit.time.split(':');
          let hourInt = parseInt(h, 10);
          const isPm = hourInt >= 12;
          
          if (hourInt > 12) hourInt -= 12;
          if (hourInt === 0) hourInt = 12; // Meia noite é 12 AM

          setSelectedHour(hourInt.toString().padStart(2, '0'));
          setSelectedMinute(m);
          setSelectedPeriod(isPm ? 'PM' : 'AM');
        }
      }
    } else {
      // Garante que o form reseta se o usuário navegar de uma edição para um "novo"
      resetForm();
    }
  }, [id, isEditing, medications, resetForm]);


  const handleSave = async () => {
    if (!medName.trim()) {
      Alert.alert('Atenção', 'Por favor, digite o nome do medicamento.');
      return;
    }

    // --- VALIDAÇÃO DE COMPARTIMENTO ---
    const conflictingMed = medications.find(med => 
      med.compartment === selectedCompartment && med.id !== id
    );

    if (conflictingMed) {
      Alert.alert(
        'Compartimento Ocupado',
        `O compartimento ${selectedCompartment} já está sendo usado por "${conflictingMed.name}".`
      );
      return;
    }

    // Converter para 24h
    let hourInt = parseInt(selectedHour, 10);
    if (selectedPeriod === 'PM' && hourInt !== 12) hourInt += 12;
    if (selectedPeriod === 'AM' && hourInt === 12) hourInt = 0;
    
    const timeString = `${hourInt.toString().padStart(2, '0')}:${selectedMinute}`;

    if (isEditing) {
      // --- ATUALIZAR ---
      await updateMedication({
        id: id as string, // Cast para string pois vem da URL
        name: medName,
        time: timeString,
        compartment: selectedCompartment,
        active: reminderEnabled,
        // Mantém ícone e variant antigos se tiver
      });
    } else {
      // --- CRIAR ---
      await addMedication({
        name: medName,
        time: timeString,
        icon: 'medication',
        active: reminderEnabled,
        compartment: selectedCompartment,
      });
    }

    router.replace('/');
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <MaterialIcons name="arrow-back" size={24} color={THEME.colors.textDark} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {isEditing ? 'Edit Medicine' : 'Add Medicine'}
        </Text>
        <TouchableOpacity onPress={handleSave}>
          <Text style={styles.saveText}>Save</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        
        {/* NOME */}
        <View style={styles.section}>
          <Text style={styles.label}>Nome do Medicamento</Text>
          <TextInput
            style={styles.input}
            placeholder="ex: Paracetamol"
            placeholderTextColor={THEME.colors.textLight}
            value={medName}
            onChangeText={setMedName}
          />
        </View>

        {/* --- NOVO: SELETOR DE COMPARTIMENTO --- */}
        <View style={styles.section}>
          <Text style={styles.label}>Compartimento do ATOM (1-7)</Text>
          <View style={styles.compartmentContainer}>
            {COMPARTMENTS.map((num) => {
              const isSelected = selectedCompartment === num;
              return (
                <TouchableOpacity 
                  key={num}
                  style={[styles.compartmentItem, isSelected && styles.compartmentItemSelected]}
                  onPress={() => setSelectedCompartment(num)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.compartmentText, isSelected && styles.compartmentTextSelected]}>
                    {num}
                  </Text>
                </TouchableOpacity>
              )
            })}
          </View>
        </View>

        {/* TIME PICKER */}
        <View style={styles.section}>
          <Text style={styles.label}>Horário</Text>
          <View style={styles.timePickerCard}>
            <ScrollPicker items={HOURS} selectedValue={selectedHour} onValueChange={setSelectedHour} width={70}/>
            <Text style={styles.colon}>:</Text>
            <ScrollPicker items={MINUTES} selectedValue={selectedMinute} onValueChange={setSelectedMinute} width={70}/>
            <ScrollPicker items={PERIODS} selectedValue={selectedPeriod} onValueChange={setSelectedPeriod} width={60}/>
          </View>
        </View>

        {/* CONFIGURAÇÕES */}
        <View style={styles.settingsCard}>
          <SettingsItem 
            icon="repeat" 
            label="Frequência" 
            value={freqLabel} 
            onPress={() => setModalVisible(true)}
          />
          <View style={styles.divider} />
          <SettingsItem 
            icon="notifications" 
            label="Lembrete" 
            isSwitch 
            switchValue={reminderEnabled}
            onSwitchChange={setReminderEnabled}
          />
        </View>

      </ScrollView>

      {/* FOOTER */}
      <View style={styles.footer}>
        <TouchableOpacity 
          style={styles.addButton} 
          activeOpacity={0.8}
          onPress={handleSave}
        >
          <Text style={styles.addButtonText}>
            {isEditing ? 'Update Schedule' : 'Add Schedule'}
          </Text>
        </TouchableOpacity>
      </View>

      <FrequencyModal 
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onSave={(type, days) => setFreqLabel(type === 'everyday' ? 'Todo dia' : `${days.length} dias/sem`)}
      />

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 15 },
  backButton: { padding: 4 },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: THEME.colors.textDark },
  saveText: { fontSize: 16, fontWeight: 'bold', color: THEME.colors.primary },
  content: { padding: 20, paddingBottom: 100 },
  section: { marginBottom: 24 },
  label: { fontSize: 16, fontWeight: '500', color: THEME.colors.textDark, marginBottom: 8 },
  input: { backgroundColor: THEME.colors.primaryLight, borderRadius: 8, padding: 16, fontSize: 16, color: THEME.colors.textDark },
  
  // Compartment Styles
  compartmentContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: THEME.colors.primaryLight,
    padding: 10,
    borderRadius: 12,
  },
  compartmentItem: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: THEME.colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  compartmentItemSelected: {
    backgroundColor: THEME.colors.primary,
    borderColor: THEME.colors.primary,
    elevation: 2,
  },
  compartmentText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: THEME.colors.textLight,
  },
  compartmentTextSelected: {
    color: '#FFFFFF',
  },

  timePickerCard: { flexDirection: 'row', backgroundColor: THEME.colors.primaryLight, borderRadius: 16, paddingVertical: 10, alignItems: 'center', justifyContent: 'center' },
  colon: { fontSize: 28, fontWeight: 'bold', color: THEME.colors.textDark, paddingHorizontal: 10, marginTop: -5 },
  settingsCard: { backgroundColor: THEME.colors.primaryLight, borderRadius: 12, padding: 8 },
  divider: { height: 1, backgroundColor: 'rgba(0,0,0,0.05)', marginHorizontal: 16 },
  footer: { position: 'absolute', bottom: 180, left: 20, right: 20 },
  addButton: { backgroundColor: THEME.colors.primary, borderRadius: 30, paddingVertical: 16, alignItems: 'center', shadowColor: THEME.colors.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 5 },
  addButtonText: { fontSize: 16, fontWeight: 'bold', color: '#FFFFFF' },
});