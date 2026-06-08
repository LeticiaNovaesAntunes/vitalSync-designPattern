import React, { useState } from "react";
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
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { api } from "../../lib/api";
import { METRICS, METRIC_ORDER, MetricType } from "../../lib/metrics";

export default function MeasureScreen() {
  const [type, setType] = useState<MetricType>("WEIGHT");
  const [value, setValue] = useState("");
  const [value2, setValue2] = useState("");
  const [context, setContext] = useState<"FASTING" | "POST">("FASTING");
  const [saving, setSaving] = useState(false);

  const meta = METRICS[type];

  const reset = () => {
    setValue("");
    setValue2("");
  };

  const salvar = async () => {
    Keyboard.dismiss();
    if (!value) {
      Alert.alert("Atenção", "Informe o valor.");
      return;
    }
    if (meta.dual && !value2) {
      Alert.alert("Atenção", "Informe a diastólica também.");
      return;
    }
    setSaving(true);
    try {
      const body: any = { type, value: parseFloat(value) };
      if (meta.dual) body.value2 = parseFloat(value2);
      if (meta.hasContext) body.context = context;
      await api("/api/measurements", { method: "POST", auth: true, body });
      Alert.alert("Salvo", `${meta.label} registrado(a) com sucesso.`, [
        { text: "Ver gráficos", onPress: () => router.replace("/charts/page") },
        { text: "Registrar outra", onPress: reset },
      ]);
    } catch (e: any) {
      Alert.alert("Erro", e?.message ?? "Não foi possível salvar.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <TouchableOpacity style={styles.backButton} onPress={() => router.push("/charts/page")}>
            <Ionicons name="arrow-back" size={22} color="#2c3e50" />
            <Text style={styles.backText}>Voltar</Text>
          </TouchableOpacity>

          <Text style={styles.title}>Nova medição</Text>

          <View style={styles.chips}>
            {METRIC_ORDER.map((t) => {
              const m = METRICS[t];
              const active = type === t;
              return (
                <TouchableOpacity
                  key={t}
                  style={[styles.chip, active && { backgroundColor: m.color, borderColor: m.color }]}
                  onPress={() => { setType(t); reset(); }}
                >
                  <Ionicons name={m.icon} size={18} color={active ? "#fff" : m.color} />
                  <Text style={[styles.chipText, active && { color: "#fff" }]}>{m.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.card}>
            {meta.dual ? (
              <View style={styles.row}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>Sistólica (mmHg)</Text>
                  <TextInput style={styles.input} value={value} onChangeText={setValue} keyboardType="numeric" placeholder="120" />
                </View>
                <Text style={styles.sep}>/</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>Diastólica (mmHg)</Text>
                  <TextInput style={styles.input} value={value2} onChangeText={setValue2} keyboardType="numeric" placeholder="80" />
                </View>
              </View>
            ) : (
              <>
                <Text style={styles.label}>{meta.label} ({meta.unit})</Text>
                <TextInput style={styles.input} value={value} onChangeText={setValue} keyboardType="numeric" placeholder={`Valor em ${meta.unit}`} />
              </>
            )}

            {meta.hasContext && (
              <View style={styles.toggleRow}>
                {(["FASTING", "POST"] as const).map((c) => (
                  <TouchableOpacity
                    key={c}
                    style={[styles.toggle, context === c && { backgroundColor: meta.color }]}
                    onPress={() => setContext(c)}
                  >
                    <Text style={[styles.toggleText, context === c && { color: "#fff" }]}>
                      {c === "FASTING" ? "Em jejum" : "Pós-refeição"}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            <TouchableOpacity style={[styles.saveBtn, { backgroundColor: meta.color }]} onPress={salvar} disabled={saving}>
              {saving ? <ActivityIndicator color="#fff" /> : (
                <>
                  <Ionicons name="checkmark-circle-outline" size={20} color="#fff" />
                  <Text style={styles.saveBtnText}>Salvar {meta.label.toLowerCase()}</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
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
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 20 },
  chip: {
    flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 12, paddingVertical: 8,
    borderRadius: 20, borderWidth: 1, borderColor: "#ddd", backgroundColor: "#fff",
  },
  chipText: { color: "#2c3e50", fontWeight: "600", fontSize: 13 },
  card: { backgroundColor: "#fff", borderRadius: 14, padding: 16, borderWidth: 1, borderColor: "#eee" },
  label: { fontSize: 13, color: "#7f8c8d", marginBottom: 4 },
  input: { height: 50, borderColor: "#ddd", borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, marginBottom: 14, backgroundColor: "#F9F9F9", fontSize: 18 },
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  sep: { fontSize: 24, color: "#bdc3c7", marginTop: 14 },
  toggleRow: { flexDirection: "row", gap: 8, marginBottom: 14 },
  toggle: { flex: 1, paddingVertical: 10, borderRadius: 8, borderWidth: 1, borderColor: "#ddd", alignItems: "center" },
  toggleText: { color: "#2c3e50", fontWeight: "600" },
  saveBtn: { flexDirection: "row", gap: 8, height: 50, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  saveBtnText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
});
