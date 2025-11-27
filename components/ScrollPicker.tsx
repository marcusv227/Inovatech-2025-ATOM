// ARQUIVO: src/components/ScrollPicker.tsx
import React, { useEffect, useRef } from 'react';
import { NativeScrollEvent, NativeSyntheticEvent, ScrollView, StyleSheet, Text, View } from 'react-native';
import { THEME } from '../constants/theme';

interface ScrollPickerProps {
  items: string[];
  selectedValue: string;
  onValueChange: (value: string) => void;
  width?: number;
}

const ITEM_HEIGHT = 50; // Altura de cada número na roleta
const VISIBLE_ITEMS = 3; // Quantos itens aparecem

export default function ScrollPicker({ items, selectedValue, onValueChange, width = 60 }: ScrollPickerProps) {
  const scrollRef = useRef<ScrollView>(null);

  // Calcula o índice inicial
  const selectedIndex = items.indexOf(selectedValue);
  
  // Efeito para rolar para a posição inicial ao carregar
  useEffect(() => {
    if (selectedIndex >= 0 && scrollRef.current) {
      setTimeout(() => {
        // No ScrollView simples, usamos scrollTo com coordenada Y
        scrollRef.current?.scrollTo({
          y: selectedIndex * ITEM_HEIGHT,
          animated: false,
        });
      }, 100);
    }
  }, []);

  const handleScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetY = e.nativeEvent.contentOffset.y;
    // Calcula qual índice parou no meio
    const index = Math.round(offsetY / ITEM_HEIGHT);
    
    // Proteção contra limites
    const safeIndex = Math.max(0, Math.min(index, items.length - 1));
    
    const newValue = items[safeIndex];
    if (newValue !== selectedValue) {
      onValueChange(newValue);
    }
  };

  return (
    <View style={{ height: ITEM_HEIGHT * VISIBLE_ITEMS, width }}>
      {/* Linha decorativa de seleção */}
      <View style={styles.selectionOverlay} pointerEvents="none" />

      <ScrollView
        ref={scrollRef}
        nestedScrollEnabled={true} // ESSENCIAL: Permite rolar dentro de outra ScrollView
        showsVerticalScrollIndicator={false}
        snapToInterval={ITEM_HEIGHT} // Faz travar no item
        decelerationRate="fast"
        onMomentumScrollEnd={handleScrollEnd}
        // Padding para centralizar o primeiro e último item
        contentContainerStyle={{
          paddingVertical: (ITEM_HEIGHT * (VISIBLE_ITEMS - 1)) / 2
        }}
      >
        {items.map((item, index) => {
          const isSelected = item === selectedValue;
          return (
            <View key={item} style={[styles.itemContainer, { height: ITEM_HEIGHT }]}>
              <Text style={[
                styles.itemText, 
                isSelected ? styles.selectedText : styles.unselectedText
              ]}>
                {item}
              </Text>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  itemContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemText: {
    fontWeight: 'bold',
  },
  selectedText: {
    fontSize: 28,
    color: THEME.colors.textDark,
  },
  unselectedText: {
    fontSize: 20,
    color: '#CBD5E1',
  },
  selectionOverlay: {
    position: 'absolute',
    top: ITEM_HEIGHT, // Posiciona exatamente no meio
    height: ITEM_HEIGHT,
    width: '100%',
    zIndex: 10,
  }
});