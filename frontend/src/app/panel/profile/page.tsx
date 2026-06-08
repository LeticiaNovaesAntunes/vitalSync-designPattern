import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { api } from "../../../lib/api";

export default function MonitorScreen() {
  const [glicemiaJejum, setGlicemiaJejum] = useState("");
  const [glicemiaSemJejum, setGlicemiaSemJejum] = useState("");
  const [pressaoSistolica, setPressaoSistolica] = useState("");
  const [pressaoDiastolica, setPressaoDiastolica] = useState("");

  const [resultadoGlicemia, setResultadoGlicemia] = useState("");
  const [resultadoPressao, setResultadoPressao] = useState("");
  const [savingGlic, setSavingGlic] = useState(false);
  const [savingPres, setSavingPres] = useState(false);

  const classificarGlicemiaJejum = (v: number) =>
    v < 70 ? "Hipoglicemia ⚠️" : v < 100 ? "Normal ✅" : v < 126 ? "Pré-diabetes ⚠️" : "Diabetes ⛔";
  const classificarGlicemiaSemJejum = (v: number) =>
    v < 70 ? "Hipoglicemia ⚠️" : v < 140 ? "Normal ✅" : v < 200 ? "Tolerância diminuída ⚠️" : "Diabetes ⛔";
  const classificarPressao = (s: number, d: number) => {
    if (s < 90 || d < 60) return "Hipotensão ⚠️";
    if (s < 120 && d < 80) return "Normal ✅";
    if (s < 130 && d < 80) return "Elevada ⚠️";
    if (s < 140 || d < 90) return "Hipertensão Estágio 1 ⚠️";
    if (s < 180 || d < 120) return "Hipertensão Estágio 2 ⛔";
    return "Crise Hipertensiva ⛔ (Procure ajuda médica)";
  };

  const salvar = async (glicemia?: string, pressao?: string) => {
    await api("/api/health-records", { method: "POST", auth: true, body: { glicemia, pressao } });
  };

  const salvarGlicemia = async () => {
    Keyboard.dismiss();
    if (!glicemiaJejum && !glicemiaSemJejum) {
      Alert.alert("Aviso", "Informe a glicemia em jejum ou sem jejum.");
      return;
    }
    let texto = "";
    if (glicemiaJejum) texto = `Jejum: ${classificarGlicemiaJejum(parseFloat(glicemiaJejum))}`;
    else if (glicemiaSemJejum) texto = `Sem jejum: ${classificarGlicemiaSemJejum(parseFloat(glicemiaSemJejum))}`;

    setSavingGlic(true);
    try {
      await salvar(texto, undefined);
      setResultadoGlicemia(texto);
      Alert.alert("Salvo", "Glicemia registrada com sucesso.");
    } catch (e: any) {
      Alert.alert("Erro", e?.message ?? "Não foi possível salvar.");
    } finally {
      setSavingGlic(false);
    }
  };

  const salvarPressao = async () => {
    Keyboard.dismiss();
    if (!pressaoSistolica || !pressaoDiastolica) {
      Alert.alert("Aviso", "Informe a pressão sistólica e a diastólica.");
      return;
    }
    const texto = `${pressaoSistolica}/${pressaoDiastolica} — ${classificarPressao(
      parseFloat(pressaoSistolica),
      parseFloat(pressaoDiastolica)
    )}`;

    setSavingPres(true);
    try {
      await salvar(undefined, texto);
      setResultadoPressao(texto);
      Alert.alert("Salvo", "Pressão registrada com sucesso.");
    } catch (e: any) {
      Alert.alert("Erro", e?.message ?? "Não foi possível salvar.");
    } finally {
      setSavingPres(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <View style={styles.topBar}>
            <TouchableOpacity style={styles.backButton} onPress={() => router.push("/charts/page")}>
              <Ionicons name="arrow-back" size={22} color="#2c3e50" />
              <Text style={styles.backText}>Voltar</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.title}>Nova medição</Text>

          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Ionicons name="water-outline" size={22} color="#e67e22" />
              <Text style={styles.cardTitle}>Glicemia (mg/dL)</Text>
            </View>

            <Text style={styles.label}>Em jejum</Text>
            <TextInput style={styles.input} placeholder="Ex.: 95" value={glicemiaJejum} onChangeText={setGlicemiaJejum} keyboardType="numeric" />
            <Text style={styles.label}>Sem jejum</Text>
            <TextInput style={styles.input} placeholder="Ex.: 130" value={glicemiaSemJejum} onChangeText={setGlicemiaSemJejum} keyboardType="numeric" />

            {resultadoGlicemia ? <Text style={styles.result}>{resultadoGlicemia}</Text> : null}

            <TouchableOpacity style={[styles.saveBtn, { backgroundColor: "#e67e22" }]} onPress={salvarGlicemia} disabled={savingGlic}>
              {savingGlic ? <ActivityIndicator color="#fff" /> : (
                <>
                  <Ionicons name="checkmark-circle-outline" size={20} color="#fff" />
                  <Text style={styles.saveBtnText}>Salvar glicemia</Text>
                </>
              )}
            </TouchableOpacity>
          </View>

          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Ionicons name="heart-outline" size={22} color="#e74c3c" />
              <Text style={styles.cardTitle}>Pressão arterial (mmHg)</Text>
            </View>

            <View style={styles.pressureRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Sistólica</Text>
                <TextInput style={styles.input} placeholder="120" value={pressaoSistolica} onChangeText={setPressaoSistolica} keyboardType="numeric" />
              </View>
              <Text style={styles.sep}>/</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Diastólica</Text>
                <TextInput style={styles.input} placeholder="80" value={pressaoDiastolica} onChangeText={setPressaoDiastolica} keyboardType="numeric" />
              </View>
            </View>

            {resultadoPressao ? <Text style={styles.result}>{resultadoPressao}</Text> : null}

            <TouchableOpacity style={[styles.saveBtn, { backgroundColor: "#e74c3c" }]} onPress={salvarPressao} disabled={savingPres}>
              {savingPres ? <ActivityIndicator color="#fff" /> : (
                <>
                  <Ionicons name="checkmark-circle-outline" size={20} color="#fff" />
                  <Text style={styles.saveBtnText}>Salvar pressão</Text>
                </>
              )}
            </TouchableOpacity>
          </View>

          <Text style={styles.hint}>
            <Ionicons name="information-circle-outline" size={14} color="#7f8c8d" /> Peso e altura ficam no seu perfil e são usados para calcular o IMC.
          </Text>
        </ScrollView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 16, paddingTop: 48, backgroundColor: "#fff" },
  topBar: { flexDirection: "row", marginBottom: 8 },
  backButton: { flexDirection: "row", alignItems: "center", gap: 4, padding: 4 },
  backText: { color: "#2c3e50", fontWeight: "600", fontSize: 16 },
  title: { fontSize: 24, fontWeight: "bold", color: "#2c3e50", marginBottom: 16 },
  card: {
    backgroundColor: "#fff", borderRadius: 14, padding: 16, marginBottom: 18,
    borderWidth: 1, borderColor: "#eee",
    shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 2,
  },
  cardHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 12 },
  cardTitle: { fontSize: 17, fontWeight: "bold", color: "#2c3e50" },
  label: { fontSize: 13, color: "#7f8c8d", marginBottom: 4 },
  input: {
    height: 48, borderColor: "#ddd", borderWidth: 1, borderRadius: 10,
    paddingHorizontal: 12, marginBottom: 12, backgroundColor: "#F9F9F9", fontSize: 16,
  },
  pressureRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  sep: { fontSize: 22, fontWeight: "bold", color: "#bdc3c7", marginTop: 16 },
  result: { fontSize: 15, fontWeight: "600", color: "#27ae60", marginBottom: 12 },
  saveBtn: { flexDirection: "row", gap: 8, height: 48, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  saveBtnText: { color: "#fff", fontSize: 15, fontWeight: "bold" },
  hint: { fontSize: 12, color: "#7f8c8d", textAlign: "center", marginTop: 4 },
});
