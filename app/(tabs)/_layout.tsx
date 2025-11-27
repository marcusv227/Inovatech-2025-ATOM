// ARQUIVO: app/(tabs)/_layout.tsx
import { MaterialIcons } from '@expo/vector-icons';
import { Tabs, useRouter } from 'expo-router';
import React from 'react';
import TabBarButton from '../../components/TabBarButton';
import { THEME } from '../../constants/theme';

export default function TabLayout() {
  const router = useRouter();

  return (
    <Tabs
      screenOptions={{
        headerShown: false, // Esconde o header padrão do Tabs (usaremos o customizado na tela)
        tabBarShowLabel: false, // Design limpo sem labels, ou true se preferir
        tabBarStyle: {
          position: 'absolute',
          bottom: 0,
          elevation: 0,
          backgroundColor: 'rgba(255, 255, 255, 0.95)',
          borderTopColor: 'transparent',
          height: 70, // Ajuste de altura
        },
        tabBarActiveTintColor: THEME.colors.primary,
        tabBarInactiveTintColor: '#94A3B8',
      }}
    >
      {/* TELA HOME */}
      <Tabs.Screen
        name="index"
        options={{
          tabBarIcon: ({ color }) => <MaterialIcons name="home" size={30} color={color} />,
        }}
      />
      
      {/* TELA DE ADICIONAR (BOTÃO DO MEIO) */}
      <Tabs.Screen
        name="add" // Isso liga com o arquivo add.tsx que criamos acima
        options={{
          tabBarIcon: () => <MaterialIcons name="add" size={32} color="#FFF" />,
          
          tabBarButton: (props) => (
            <TabBarButton 
              {...props}
              onPress={(e) => {
                e.preventDefault();
                router.push('/(tabs)/add');
              }}
            >
               <MaterialIcons name="add" size={32} color="#FFF" />
            </TabBarButton>
          ),
        }}
      />

      {/* TELA DE USUÁRIO */}
      <Tabs.Screen
        name="user"
        options={{
          tabBarIcon: ({ color }) => <MaterialIcons name="person" size={30} color={color} />,
        }}
      />
    </Tabs>
  );
}