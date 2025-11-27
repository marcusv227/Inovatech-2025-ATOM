// ARQUIVO: app/(tabs)/user.tsx
import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { THEME } from "../../constants/theme";

export default function UserScreen() {
  const router = useRouter();

  const handleEditProfile = () => {
    // Aqui você navegaria para uma tela de edição
    console.log("Edit Profile Clicked");
  };

  const handleLogout = () => {
    Alert.alert("Log Out", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Log Out",
        style: "destructive",
        onPress: () => console.log("Logged out"),
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
      {/* HEADER */}
      <View style={styles.header}>
        {/* View vazia para equilibrar o ícone da direita e manter o título centralizado */}
        <TouchableOpacity
          style={styles.settingsButton}
          onPress={() => router.push("/settings")} // Navega para a nova tela
        >
          <MaterialIcons
            name="settings"
            size={28}
            color={THEME.colors.textDark}
          />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        {/* SEÇÃO DO AVATAR */}
        <View style={styles.avatarSection}>
          <View style={styles.avatarContainer}>
            {/* Placeholder de Avatar (Simulando a imagem bege) */}
            <View style={styles.avatarPlaceholder}>
              <MaterialIcons name="person" size={80} color="#FFFFFF" />
            </View>

            {/* Botão Flutuante de Editar Foto */}
            <TouchableOpacity style={styles.editIconBadge} activeOpacity={0.8}>
              <MaterialIcons name="edit" size={18} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          <View style={styles.userInfo}>
            <Text style={styles.userName}>Jane Doe</Text>
            <Text style={styles.userEmail}>jane.doe@email.com</Text>
          </View>

          {/* Botão Edit Profile */}
          <TouchableOpacity
            style={styles.editProfileButton}
            onPress={handleEditProfile}
            activeOpacity={0.8}
          >
            <Text style={styles.editProfileText}>Edit Profile</Text>
          </TouchableOpacity>
        </View>

        {/* LOG OUT (Fica na parte inferior via flex) */}
        <View style={styles.footer}>
          <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
            <Text style={styles.logoutText}>Log Out</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.colors.background,
  },
  // Header Styles
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  headerSpacer: {
    width: 28, // Mesmo tamanho do ícone para centralizar o texto
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: THEME.colors.textDark,
  },
  settingsButton: {
    padding: 4,
  },

  // Content Styles
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
    justifyContent: "space-between", // Empurra o logout para baixo
    paddingBottom: 40, // Espaço para não colar na TabBar
  },
  avatarSection: {
    alignItems: "center",
    width: "100%",
  },
  avatarContainer: {
    position: "relative",
    marginBottom: 16,
  },
  avatarPlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#E2E8F0", // Um cinza/bege neutro (ou use '#FADFB7' para imitar a imagem exata)
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 4,
    borderColor: THEME.colors.cardBg, // Borda branca ao redor
  },
  editIconBadge: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: THEME.colors.primary, // Azul
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: THEME.colors.background, // Cria um "corte" visual
  },
  userInfo: {
    alignItems: "center",
    marginBottom: 24,
  },
  userName: {
    fontSize: 24,
    fontWeight: "bold",
    color: THEME.colors.textDark,
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 16,
    color: THEME.colors.textLight,
  },
  editProfileButton: {
    backgroundColor: THEME.colors.primary, // Azul
    width: "100%",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    shadowColor: THEME.colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  editProfileText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 16,
  },

  // Footer Styles
  footer: {
    alignItems: "center",
    marginBottom: 80, // Margem extra por causa da TabBar flutuante
  },
  logoutButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  logoutText: {
    color: THEME.colors.textLight, // Ou THEME.colors.danger para vermelho
    fontWeight: "bold",
    fontSize: 16,
  },
});
