import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { Medication } from '../constants/types';
import {
  addMedicationToDB,
  deleteMedicationsFromDB,
  getMedicationsFromDB,
  initDatabase,
  updateMedicationDataInDB,
  updateMedicationStatusInDB
} from '../services/database';


interface MedicationContextData {
  medications: Medication[];
  addMedication: (med: Omit<Medication, 'id'>) => Promise<void>;
  updateMedication: (med: Medication) => Promise<void>;
  removeMedications: (ids: string[]) => Promise<void>;
  toggleMedication: (id: string) => Promise<void>;
  
  isConnected: boolean;
  setConnected: (status: boolean) => void;
  
  // 2. Novos campos para o IP
  deviceIP: string;
  setDeviceIP: (ip: string) => void;

  loading: boolean;
}

const MedicationContext = createContext<MedicationContextData>({} as MedicationContextData);

export function MedicationProvider({ children }: { children: ReactNode }) {
  const [medications, setMedications] = useState<Medication[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Estados de Conectividade
  const [isConnected, setIsConnected] = useState(false);
  // 3. Estado do IP (inicia com o valor do arquivo de config)
  const [deviceIP, setDeviceIP] = useState('');

  // --- 1. Inicializar Banco e Carregar Dados ao abrir o App ---
  useEffect(() => {
    const setup = async () => {
      try {
        await initDatabase(); // Cria a tabela se não existir
        await loadMedications(); // Busca os dados salvos
      } catch (error) {
        console.error("Erro ao inicializar banco:", error);
      } finally {
        setLoading(false);
      }
    };
    setup();
  }, []);

  // Função auxiliar para recarregar a lista do banco
  const loadMedications = async () => {
    try {
      const data = await getMedicationsFromDB();
      setMedications(data);
    } catch (error) {
      console.error("Erro ao carregar medicamentos:", error);
    }
  };

  // --- 2. Adicionar Medicamento ---
  const addMedication = async (med: Omit<Medication, 'id'>) => {
    const newMed: Medication = {
      ...med,
      id: Math.random().toString(36).substr(2, 9), // ID único
      variant: 'default',
    };

    try {
      // Salva no SQLite
      await addMedicationToDB(newMed);
      // Atualiza o estado localmente
      setMedications(prev => [...prev, newMed]);
    } catch (error) {
      console.error("Erro ao salvar medicamento:", error);
    }
  };

  // --- 3. Atualizar Status (Toggle) ---
  const toggleMedication = async (id: string) => {
    // Encontra o estado atual para inverter
    const med = medications.find(m => m.id === id);
    if (!med) return;

    const newStatus = !med.active;

    // Atualiza visualmente imediatamente (Otimista)
    setMedications(prev => prev.map(m => 
      m.id === id ? { ...m, active: newStatus } : m
    ));
      
    try {
      // Atualiza no Banco
      await updateMedicationStatusInDB(id, newStatus);
    } catch (error) {
      console.error("Erro ao atualizar status:", error);
      // Se der erro, reverte a mudança visual
      setMedications(prev => prev.map(m => 
        m.id === id ? { ...m, active: !newStatus } : m
      ));
    }
  };

  const updateMedication = async (med: Medication) => {
    try {
      await updateMedicationDataInDB(med);
      // Atualiza estado local
      setMedications(prev => prev.map(m => m.id === med.id ? { ...m, ...med } : m));
    } catch (error) {
      console.error("Erro ao atualizar medicamento:", error);
    }
  };

  const removeMedications = async (ids: string[]) => {
    try {
      await deleteMedicationsFromDB(ids);
      // Remove do estado local
      setMedications(prev => prev.filter(med => !ids.includes(med.id)));
    } catch (error) {
      console.error("Erro ao deletar medicamentos:", error);
    }
  };

  const setConnected = (status: boolean) => {
    setIsConnected(status);
  };

  return (
    <MedicationContext.Provider value={{ 
      medications, 
      addMedication,
      updateMedication,
      removeMedications,
      toggleMedication,
      
      isConnected, 
      setConnected,

      // 4. Exportando os controles de IP
      deviceIP,
      setDeviceIP,

      loading
    }}>
      {children}
    </MedicationContext.Provider>
  );
}

export function useMedicationContext() {
  const context = useContext(MedicationContext);
  if (!context) {
    throw new Error('useMedicationContext must be used within a MedicationProvider');
  }
  return context;
}