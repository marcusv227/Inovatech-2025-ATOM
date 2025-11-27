import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Alert, Animated, Easing, Keyboard, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { THEME } from '../constants/theme';
import { useMedicationContext } from '../context/MedicationContext';

// --- COMPONENTE DE ANIMAÇÃO (PULSO) ---
const PulsingCircle = ({ isScanning, isError }: { isScanning: boolean, isError: boolean }) => {
  const animValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isScanning) {
      Animated.loop(
        Animated.timing(animValue, {
          toValue: 1,
          duration: 2000,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        })
      ).start();
    } else {
      animValue.setValue(0);
      animValue.stopAnimation();
    }
  }, [isScanning]);

  const scale = animValue.interpolate({ inputRange: [0, 1], outputRange: [1, 2.5] });
  const opacity = animValue.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.6, 0.3, 0] });
  const circleColor = isError ? THEME.colors.danger : THEME.colors.primary;

  return (
    <View style={styles.pulseContainer}>
      {isScanning && !isError && (
        <Animated.View style={[styles.pulseRing, { transform: [{ scale }], opacity, backgroundColor: circleColor }]} />
      )}
      <View style={[styles.staticRingMedium, isError && { backgroundColor: '#FEE2E2' }]} />
      <View style={[styles.centerCircle, isError && { backgroundColor: circleColor }]}>
        <MaterialIcons name={isError ? "wifi-off" : "bluetooth-searching"} size={48} color="#FFFFFF" />
      </View>
    </View>
  );
};

// --- TELA PRINCIPAL ---
export default function ConnectivityScreen() {
  const router = useRouter();
  
  // Pegamos as funções e dados do contexto
  const { setConnected, deviceIP, setDeviceIP } = useMedicationContext();

  const [isScanning, setIsScanning] = useState(false);
  const [isError, setIsError] = useState(false);
  const [currentStep, setCurrentStep] = useState(0); 
  
  // Input local (inicia com o valor atual salvo no contexto)
  const [ipInput, setIpInput] = useState(deviceIP);

  const startScan = async () => {
    if (isScanning) return;
    
    Keyboard.dismiss(); // Fecha o teclado
    setIsScanning(true);
    setIsError(false);
    setCurrentStep(1); // Passo 1: Buscando

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000); // 5s timeout

    try {
      // 1. Prepara o IP (Adiciona http:// se faltar)
      let targetIP = ipInput.trim();
      if (!targetIP.startsWith('http')) {
        targetIP = `http://${targetIP}`;
      }
      targetIP = targetIP.replace(/\/$/, ""); // Remove barra no final

      // Pequeno delay visual
      await new Promise(resolve => setTimeout(resolve, 800));

      console.log(`Testando conexão com ${targetIP}...`);
      
      // 2. Faz o Ping real no ESP32
      const response = await fetch(`${targetIP}/`, {
        method: 'GET',
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (response.ok) {
        // --- SUCESSO ---
        setCurrentStep(2); // Conectando
        await new Promise(resolve => setTimeout(resolve, 600));
        
        setCurrentStep(3); // Autenticando
        await new Promise(resolve => setTimeout(resolve, 600));

        setCurrentStep(4);
        setIsScanning(false);
        
        // SALVA NO CONTEXTO GLOBAL
        setDeviceIP(targetIP);
        setConnected(true);

        Alert.alert("Conectado!", `Conexão estabelecida com ${targetIP}`, [
            { text: "OK", onPress: () => router.back() }
        ]);
      } else {
        throw new Error("Resposta inválida do dispositivo");
      }

    } catch (error) {
      clearTimeout(timeoutId);
      console.log("Erro ao conectar:", error);
      
      setIsScanning(false);
      setIsError(true);
      setCurrentStep(0);
      
      // Não sai da tela, deixa o usuário tentar outro IP
    }
  };

  const progressWidth = currentStep === 0 ? '0%' : currentStep === 1 ? '33%' : currentStep === 2 ? '66%' : '100%';

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <MaterialIcons name="arrow-back" size={24} color={THEME.colors.textDark} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Connect Device</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.content}>
        
        <View style={styles.animationArea}>
          <PulsingCircle isScanning={isScanning} isError={isError} />
        </View>

        <View style={styles.statusArea}>
          
          {/* CAMPO DE INPUT DE IP */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Endereço IP do ATOM:</Text>
            <TextInput
              style={[
                styles.input, 
                isError && { borderColor: THEME.colors.danger, color: THEME.colors.danger }
              ]}
              value={ipInput}
              onChangeText={setIpInput}
              placeholder="Ex: 192.168.1.200"
              keyboardType="url"
              autoCapitalize="none"
              autoCorrect={false}
              editable={!isScanning}
            />
          </View>

          <View style={styles.statusHeader}>
            <Text style={[styles.statusTitle, isError && { color: THEME.colors.danger }]}>
              {isError ? "Falha na conexão" : 
               currentStep === 4 ? "Conectado!" : 
               isScanning ? "Conectando..." : "Pronto para conectar"}
            </Text>
          </View>
          
          <View style={styles.progressBarBg}>
            <View style={[
              styles.progressBarFill, 
              { width: isError ? '100%' : progressWidth, backgroundColor: isError ? THEME.colors.danger : THEME.colors.primary }
            ]} />
          </View>
        </View>

        <View style={styles.checklist}>
          <ChecklistItem label="Verificando IP" isCompleted={currentStep >= 2} isActive={currentStep === 1} isError={isError} />
          <ChecklistItem label="Conectando" isCompleted={currentStep >= 3} isActive={currentStep === 2} isError={false} />
          <ChecklistItem label="Finalizando" isCompleted={currentStep >= 4} isActive={currentStep === 3} isError={false} />
        </View>

        <View style={styles.footer}>
          <TouchableOpacity 
            style={[
                styles.scanButton, 
                isScanning && styles.scanButtonDisabled,
                isError && { backgroundColor: THEME.colors.danger }
            ]} 
            onPress={startScan}
            disabled={isScanning}
            activeOpacity={0.8}
          >
            <Text style={styles.scanButtonText}>
              {isScanning ? "Conectando..." : isError ? "Tentar Novamente" : "Conectar"}
            </Text>
          </TouchableOpacity>
        </View>

      </View>
    </SafeAreaView>
  );
}

// Componente Checklist (igual)
const ChecklistItem = ({ label, isCompleted, isActive, isError }: any) => (
  <View style={styles.checkItem}>
    <View style={[
      styles.checkBox, 
      (isCompleted || isActive) && styles.checkBoxActive,
      isCompleted && styles.checkBoxCompleted,
      (isActive && isError) && { borderColor: THEME.colors.danger }
    ]}>
      {isCompleted ? <MaterialIcons name="check" size={16} color="#FFF" /> : 
       (isActive && isError) ? <MaterialIcons name="close" size={16} color={THEME.colors.danger} /> : null}
    </View>
    <Text style={[
        styles.checkLabel, 
        (isCompleted || isActive) && styles.checkLabelActive,
        (isActive && isError) && { color: THEME.colors.danger }
    ]}>
      {label}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 15 },
  backButton: { padding: 4 },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: THEME.colors.textDark },
  content: { flex: 1, paddingHorizontal: 20 },
  
  animationArea: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 200 },
  pulseContainer: { width: 200, height: 200, alignItems: 'center', justifyContent: 'center', position: 'relative' },
  centerCircle: { width: 100, height: 100, borderRadius: 50, backgroundColor: THEME.colors.primary, alignItems: 'center', justifyContent: 'center', zIndex: 10, elevation: 5 },
  staticRingMedium: { position: 'absolute', width: 160, height: 160, borderRadius: 80, backgroundColor: '#EFF6FF', opacity: 0.8, zIndex: 5 },
  pulseRing: { position: 'absolute', width: 100, height: 100, borderRadius: 50, backgroundColor: THEME.colors.primary, zIndex: 1 },

  // Estilos do Input
  inputContainer: { marginBottom: 15 },
  label: { fontSize: 14, color: THEME.colors.textLight, marginBottom: 6, fontWeight: '600' },
  input: { 
    backgroundColor: THEME.colors.cardBg, 
    borderWidth: 1, 
    borderColor: THEME.colors.border, 
    borderRadius: 12, 
    padding: 14, 
    fontSize: 16, 
    color: THEME.colors.textDark, 
    textAlign: 'center' 
  },

  statusArea: { marginBottom: 24 },
  statusHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 12 },
  statusTitle: { fontSize: 16, fontWeight: '600', color: THEME.colors.textDark },
  progressBarBg: { height: 8, backgroundColor: THEME.colors.border, borderRadius: 4, marginBottom: 12, overflow: 'hidden' },
  progressBarFill: { height: '100%', backgroundColor: THEME.colors.primary, borderRadius: 4 },
  
  checklist: { marginBottom: 20 },
  checkItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  checkBox: { width: 24, height: 24, borderRadius: 6, borderWidth: 2, borderColor: THEME.colors.border, marginRight: 12, alignItems: 'center', justifyContent: 'center' },
  checkBoxActive: { borderColor: THEME.colors.primary },
  checkBoxCompleted: { backgroundColor: THEME.colors.primary, borderColor: THEME.colors.primary },
  checkLabel: { fontSize: 16, color: THEME.colors.textLight },
  checkLabelActive: { color: THEME.colors.textDark, fontWeight: '500' },

  footer: { marginBottom: 40 },
  scanButton: { backgroundColor: THEME.colors.primary, borderRadius: 12, paddingVertical: 16, alignItems: 'center', marginBottom: 16, shadowColor: THEME.colors.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 },
  scanButtonDisabled: { opacity: 0.7 },
  scanButtonText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 16 },
});