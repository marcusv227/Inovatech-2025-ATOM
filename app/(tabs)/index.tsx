// ARQUIVO: app/(tabs)/index.tsx
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, FlatList, ListRenderItem, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import Header from '../../components/Header';
import MedicationCard from '../../components/MedicationCard';
import { THEME } from '../../constants/theme';
import { Medication } from '../../constants/types';
import { useMedicationContext } from '../../context/MedicationContext';
import { useBattery } from '../../hooks/useBattery';
import { useMedications } from '../../hooks/useMedications';

export default function HomeScreen() {
  const router = useRouter();
  const { medications, dispenseMedication, toggleMedication } = useMedications();
  const { removeMedications, isConnected } = useMedicationContext();
  const { batteryLevel } = useBattery();
  
  // ESTADOS DE SELEÇÃO
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Filtra apenas remédios reais (remove o botão '+')
  const realMedications = medications.filter(m => m.id !== 'add-btn');
  const isAllSelected = realMedications.length > 0 && selectedIds.length === realMedications.length;

  // --- LOGICA DE SELEÇÃO ---

  const handleLongPress = (id: string) => {
    if (id === 'add-btn') return;
    setIsSelectionMode(true);
    setSelectedIds([id]);
  };

  const handlePress = (med: Medication) => {
    if (med.id === 'add-btn') {
      if (isSelectionMode) return; // Não faz nada se tiver selecionando
      router.push('/add');
      return;
    }

    if (isSelectionMode) {
      if (selectedIds.includes(med.id)) {
        const newIds = selectedIds.filter(id => id !== med.id);
        setSelectedIds(newIds);
        if (newIds.length === 0) setIsSelectionMode(false);
      } else {
        setSelectedIds([...selectedIds, med.id]);
      }
    } else {
      router.push({ pathname: '/add', params: { id: med.id } });
    }
  };

  // --- NOVA FUNÇÃO: SELECT ALL ---
  const handleSelectAll = () => {
    if (isAllSelected) {
      // Se tudo estiver selecionado, limpa a seleção
      setSelectedIds([]);
    } else {
      // Se não, seleciona todos os IDs reais
      const allIds = realMedications.map(m => m.id);
      setSelectedIds(allIds);
    }
  };

  const cancelSelection = () => {
    setIsSelectionMode(false);
    setSelectedIds([]);
  };

  const deleteSelected = () => {
    Alert.alert(
      "Deletar Medicamentos",
      `Deseja deletar ${selectedIds.length} item(ns)?`,
      [
        { text: "Cancelar", style: "cancel" },
        { 
          text: "Deletar", 
          style: "destructive", 
          onPress: async () => {
            await removeMedications(selectedIds);
            setIsSelectionMode(false);
            setSelectedIds([]);
          }
        }
      ]
    );
  };

  const renderItem: ListRenderItem<Medication> = ({ item }) => (
    <View style={styles.columnWrapper}>
      <MedicationCard 
        data={item} 
        onDispense={dispenseMedication}
        onToggle={toggleMedication}
        isSelectionMode={isSelectionMode}
        isSelected={selectedIds.includes(item.id)}
        onLongPress={() => handleLongPress(item.id)}
        onPress={() => handlePress(item)}
      />
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="dark-content" backgroundColor={THEME.colors.background} />
      
      {/* HEADER CONDICIONAL */}
      {isSelectionMode ? (
        <View style={styles.selectionHeader}>
          {/* Botão Fechar (X) */}
          <TouchableOpacity onPress={cancelSelection} style={styles.headerBtn}>
            <MaterialIcons name="close" size={24} color={THEME.colors.textDark} />
          </TouchableOpacity>
          
          <Text style={styles.selectionTitle}>
            {selectedIds.length} selecionado{selectedIds.length !== 1 ? 's' : ''}
          </Text>
          
          <View style={styles.headerActions}>
            {/* --- BOTÃO SELECT ALL --- */}
            <TouchableOpacity onPress={handleSelectAll} style={styles.headerBtn}>
              <MaterialIcons 
                // Muda o ícone visualmente para indicar a ação
                name={isAllSelected ? "deselect" : "select-all"} 
                size={24} 
                color={THEME.colors.primary} 
              />
            </TouchableOpacity>

            {/* Botão Deletar */}
            <TouchableOpacity onPress={deleteSelected} style={styles.headerBtn}>
              <MaterialIcons name="delete" size={24} color={THEME.colors.danger} />
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <Header batteryLevel={batteryLevel} isConnected={isConnected} />
      )}

      <FlatList
        data={medications}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={styles.listContent}
        columnWrapperStyle={styles.listColumn}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.colors.background },
  listContent: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 100 },
  listColumn: { justifyContent: 'space-between' },
  columnWrapper: { width: '48%' },
  
  selectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: THEME.colors.cardBg,
    borderBottomWidth: 1,
    borderBottomColor: THEME.colors.border,
    zIndex: 10,
    // Sombra leve para destacar que é um header diferente
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  selectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: THEME.colors.textDark,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10, // Espaço entre o Select All e o Delete
  },
  headerBtn: {
    padding: 8,
  }
});