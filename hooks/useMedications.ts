import { router } from 'expo-router';
import { Alert } from 'react-native';
import { Medication } from '../constants/types';
import { useMedicationContext } from '../context/MedicationContext';

export function useMedications() {
  const { 
    medications, 
    addMedication, 
    updateMedication, 
    toggleMedication, 
    loading, 
    isConnected,
    deviceIP // <--- Pegamos o IP dinâmico aqui
  } = useMedicationContext();
  
  const dispenseMedication = async (medication: Medication) => {
    // 1. VERIFICAR SE O DISPOSITIVO ESTÁ CONFIGURADO
    if (!deviceIP || !isConnected) {
      Alert.alert(
        "Dispositivo não conectado",
        "É necessário configurar o endereço IP do ATOM para dispensar medicamentos.",
        [
          { text: "Cancelar", style: "cancel" },
          { 
            text: "Configurar IP", 
            onPress: () => router.push('/connectivity') // Navega para a tela de conexão
          }
        ]
      );
      return; // Interrompe a execução
    }
    
    // Tratamento do IP: Remove barra no final se tiver
    const cleanIP = deviceIP.replace(/\/$/, "");
    const url = `${cleanIP}/dispense?slot=${medication.compartment || 1}`;

    // Configura Timeout de 5s
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    try {
      console.log(`Enviando comando para: ${url}`);
      
      const response = await fetch(url, {
        method: 'GET',
        signal: controller.signal 
      });

      clearTimeout(timeoutId);

      if (response.ok) {
        Alert.alert('Sucesso', `O ATOM dispensou ${medication.name}!`);
      } else {
        Alert.alert('Erro', 'O robô recebeu o comando mas respondeu com erro.');
      }

    } catch (error: any) {
      clearTimeout(timeoutId);
      
      if (error.name === 'AbortError') {
        Alert.alert('Tempo Esgotado', 'O robô demorou para responder. Verifique o IP.');
      } else {
        console.error(error);
        Alert.alert(
          'Falha', 
          `Não foi possível conectar em ${cleanIP}.\nVerifique se o IP está correto na tela de Conectividade.`
        );
      }
    }
  };

  // Prepara lista visual (com botão Add)
  const displayMedications: Medication[] = [
    ...medications, 
    { id: 'add-btn', variant: 'empty', active: false, icon: 'add' as any } as Medication 
  ];

  return {
    medications: displayMedications,
    dispenseMedication,
    toggleMedication,
    addMedication,
    updateMedication,
    loading
  };
}