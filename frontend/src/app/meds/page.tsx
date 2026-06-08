import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
  ActivityIndicator,
  Alert,
} from "react-native";
import { router, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { api } from "../../lib/api";

interface Med {
  id: string;
  name: string;
  dosage: string | null;
  times: string | null;
  takenToday: boolean;
}

export default function MedsScreen() {
  const [meds, setMeds] = useState<Med[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [dosage, setDosage] = useState("");
  const [times, setTimes] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api<{ data: Med[] }>("/api/medications", { auth: true });
      setMeds(res.data ?? []);
    } catch (e: any) {
      Alert.alert("Erro", e?.message ?? "Não foi possível carregar.");
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const add = async () => {
    Keyboard.dismiss();
    if (!name) {
      Alert.alert("Atenção", "Informe o nome do medicamento.");
      return;
    }
    setSaving(true);
    try {
      await api("/api/medications", { method: "POST", auth: true, body: { name, dosage, times } });
      setName(""); setDosage(""); setTimes("");
      load();
    } catch (e: any) {
      Alert.alert("Erro", e?.message ?? "Falhou ao adicionar.");
    } finally {
      setSaving(false);
    }
  };

  const take = async (id: string) => {
    try {
      await api(`/api/medications/${id}/take`, { method: "POST", auth: true });
      load();
    } catch (e: any) {
      Alert.alert("Erro", e?.message ?? "Falhou.");
    }
  };

  const remove = (id: string) => {
    Alert.alert("Remover", "Excluir este medicamento?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Excluir",
        style: "destructive",
        onPress: async () => {
          try { await api(`/api/medications/${id}`, { method: "DELETE", auth: true }); load(); }
          catch (e: any) { Alert.alert("Erro", e?.message ?? "Falhou."); }
        },
      },
    ]);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <TouchableOpacity style={styles.backButton} onPress={() => router.push("/charts/page")}>
            <Ionicons name="arrow-back" size={22} color="#2c3e50" />
            <Text style={styles.backText}>Voltar</Text>
          </TouchableOpacity>

          <Text style={styles.title}>Medicamentos</Text>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Adicionar</Text>
            <TextInput style={styles.input} placeholder="Nome (ex.: Losartana)" value={name} onChangeText={setName} />
            <TextInput style={styles.input} placeholder="Dosagem (ex.: 50mg)" value={dosage} onChangeText={setDosage} />
            <TextInput style={styles.input} placeholder="Horários (ex.: 08:00, 20:00)" value={times} onChangeText={setTimes} />
            <TouchableOpacity style={styles.addBtn} onPress={add} disabled={saving}>
              {saving ? <ActivityIndicator color="#fff" /> : (
                <>
                  <Ionicons name="add" size={20} color="#fff" />
                  <Text style={styles.addBtnText}>Adicionar medicamento</Text>
                </>
              )}
            </TouchableOpacity>
          </View>

          <Text style={styles.sectionTitle}>Meus medicamentos</Text>
          {loading && <ActivityIndicator color="#9b59b6" style={{ marginTop: 20 }} />}
          {!loading && meds.length === 0 && <Text style={styles.empty}>Nenhum medicamento cadastrado.</Text>}

          {meds.map((m) => (
            <View key={m.id} style={styles.medRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.medName}>{m.name}</Text>
                <Text style={styles.medInfo}>
                  {[m.dosage, m.times].filter(Boolean).join("  •  ") || "—"}
                </Text>
              </View>
              <TouchableOpacity
                style={[styles.takeBtn, m.takenToday && styles.takenBtn]}
                onPress={() => take(m.id)}
                disabled={m.takenToday}
              >
                <Ionicons name={m.takenToday ? "checkmark-circle" : "ellipse-outline"} size={18} color={m.takenToday ? "#27ae60" : "#9b59b6"} />
                <Text style={[styles.takeText, m.takenToday && { color: "#27ae60" }]}>{m.takenToday ? "Tomado" : "Tomar"}</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => remove(m.id)} style={styles.delBtn}>
                <Ionicons name="trash-outline" size={20} color="#e74c3c" />
              </TouchableOpacity>
            </View>
          ))}
        </ScrollView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 16, paddingTop: 48, backgroundColor: "#fff" },
  backButton: { flexDirection: "row", alignItems: "center", gap: 4, padding: 4 },
  backText: { color: "#2c3e50", fontWeight: "600", fontSize: 16 },
  title: { fontSize: 24, fontWeight: "bold", color: "#2c3e50", marginBottom: 16 },
  card: { backgroundColor: "#fff", borderRadius: 14, padding: 16, borderWidth: 1, borderColor: "#eee" },
  cardTitle: { fontSize: 15, fontWeight: "bold", color: "#2c3e50", marginBottom: 10 },
  input: { height: 48, borderColor: "#ddd", borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, marginBottom: 10, backgroundColor: "#F9F9F9", fontSize: 16 },
  addBtn: { flexDirection: "row", gap: 6, backgroundColor: "#9b59b6", height: 48, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  addBtnText: { color: "#fff", fontWeight: "bold" },
  sectionTitle: { fontSize: 16, fontWeight: "600", marginTop: 20, marginBottom: 10, color: "#34495e" },
  empty: { color: "#7f8c8d", fontStyle: "italic" },
  medRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "#eee" },
  medName: { fontSize: 16, fontWeight: "600", color: "#2c3e50" },
  medInfo: { fontSize: 13, color: "#7f8c8d", marginTop: 2 },
  takeBtn: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, borderWidth: 1, borderColor: "#9b59b6" },
  takenBtn: { borderColor: "#27ae60", backgroundColor: "#eafaf1" },
  takeText: { color: "#9b59b6", fontWeight: "600", fontSize: 13 },
  delBtn: { padding: 4 },
});
