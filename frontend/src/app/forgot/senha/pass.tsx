import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { api } from "../../../lib/api";

const ForgotPasswordScreen = () => {
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);

  const handleReset = async () => {
    Keyboard.dismiss();
    if (!email || !newPassword) {
      Alert.alert("Erro", "Preencha o e-mail e a nova senha.");
      return;
    }
    if (newPassword.length < 6) {
      Alert.alert("Erro", "A senha precisa ter pelo menos 6 caracteres.");
      return;
    }
    if (newPassword !== confirm) {
      Alert.alert("Erro", "As senhas não conferem.");
      return;
    }
    setLoading(true);
    try {
      await api("/api/auth/reset-password", { method: "POST", body: { email, newPassword } });
      Alert.alert("Pronto", "Senha redefinida! Faça login com a nova senha.");
      router.replace("/");
    } catch (err: any) {
      Alert.alert("Erro", err?.message ?? "Não foi possível redefinir a senha.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <TouchableOpacity style={styles.backButton} onPress={() => router.push("/")}>
            <Ionicons name="arrow-back" size={22} color="#2c3e50" />
            <Text style={styles.backText}>Voltar</Text>
          </TouchableOpacity>

          <View style={styles.iconWrap}>
            <Ionicons name="key-outline" size={56} color="#2980b9" />
          </View>
          <Text style={styles.title}>Recuperar senha</Text>
          <Text style={styles.subtitle}>Informe seu e-mail e escolha uma nova senha.</Text>

          <TextInput
            style={styles.input}
            placeholder="E-mail"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <TextInput
            style={styles.input}
            placeholder="Nova senha"
            value={newPassword}
            onChangeText={setNewPassword}
            secureTextEntry
          />
          <TextInput
            style={styles.input}
            placeholder="Confirmar nova senha"
            value={confirm}
            onChangeText={setConfirm}
            secureTextEntry
          />

          <TouchableOpacity style={styles.button} onPress={handleReset} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : (
              <>
                <Ionicons name="refresh-outline" size={20} color="#fff" />
                <Text style={styles.buttonText}>Redefinir senha</Text>
              </>
            )}
          </TouchableOpacity>
        </ScrollView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
};

export default ForgotPasswordScreen;

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: "center", paddingHorizontal: 24, paddingVertical: 40, backgroundColor: "#fff" },
  backButton: { flexDirection: "row", alignItems: "center", gap: 4, position: "absolute", top: 48, left: 16 },
  backText: { color: "#2c3e50", fontWeight: "600", fontSize: 16 },
  iconWrap: { alignItems: "center", marginBottom: 12 },
  title: { fontSize: 24, fontWeight: "bold", textAlign: "center", color: "#2c3e50" },
  subtitle: { fontSize: 14, color: "#7f8c8d", textAlign: "center", marginBottom: 24, marginTop: 4 },
  input: {
    height: 50, borderColor: "#ddd", borderWidth: 1, borderRadius: 10,
    paddingHorizontal: 14, marginBottom: 14, backgroundColor: "#F9F9F9", fontSize: 16,
  },
  button: {
    flexDirection: "row", gap: 8, backgroundColor: "#2980b9", height: 52,
    borderRadius: 10, alignItems: "center", justifyContent: "center", marginTop: 6,
  },
  buttonText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
});
