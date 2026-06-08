import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
  ActivityIndicator,
  TouchableOpacity,
} from "react-native";
import { LineChart } from "react-native-chart-kit";
import { router, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { api } from "../../lib/api";
import { getUser, clearSession, SessionUser } from "../../lib/session";
import { METRICS, METRIC_ORDER, MetricType, levelColor } from "../../lib/metrics";

const screenWidth = Dimensions.get("window").width - 32;

interface LatestView {
  type: MetricType;
  label: string;
  unit: string;
  value: number;
  value2: number | null;
  measuredAt?: string;
  classification: { label: string; level: string };
}
interface Summary {
  profile: { altura: number | null; pesoAtual: number | null };
  imc: { value: number; classification: { label: string; level: string } } | null;
  latest: Record<string, LatestView | null>;
  trends: Record<string, { avg7: number | null; count7: number; unit: string }>;
  goalsToday: Record<string, { total: number; goal: number; unit: string; label: string; pct: number }>;
  alerts: { type: string; label: string; level: string; message: string }[];
}
interface MeasurementView {
  id: string;
  type: MetricType;
  value: number;
  value2: number | null;
  measuredAt?: string;
}

export default function HomeScreen() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [selected, setSelected] = useState<MetricType>("WEIGHT");
  const [series, setSeries] = useState<MeasurementView[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadSeries = useCallback(async (type: MetricType) => {
    try {
      const res = await api<{ data: MeasurementView[] }>(`/api/measurements?type=${type}`, { auth: true });
      setSeries(res.data ?? []);
    } catch {
      setSeries([]);
    }
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [s, u] = await Promise.all([api<Summary>("/api/summary", { auth: true }), getUser()]);
      setSummary(s);
      setUser(u);
      await loadSeries(selected);
    } catch (err: any) {
      setError(err?.message ?? "Não foi possível carregar.");
    } finally {
      setLoading(false);
    }
  }, [selected, loadSeries]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const selectMetric = (t: MetricType) => {
    setSelected(t);
    loadSeries(t);
  };

  const logout = async () => {
    await clearSession();
    router.replace("/");
  };

  const chrono = [...series].reverse().slice(-7);
  const labels = chrono.map((m) => {
    if (!m.measuredAt) return "";
    const d = new Date(m.measuredAt);
    return `${d.getDate()}/${d.getMonth() + 1}`;
  });
  const meta = METRICS[selected];
  const datasets =
    selected === "BLOOD_PRESSURE"
      ? [
          { data: chrono.map((m) => m.value), color: () => "#e74c3c" },
          { data: chrono.map((m) => m.value2 ?? 0), color: () => "#f1948a" },
        ]
      : [{ data: chrono.map((m) => m.value), color: () => meta.color }];

  const exportPdf = async () => {
    if (!summary) return;
    const rows = METRIC_ORDER.map((t) => {
      const l = summary.latest[t];
      if (!l) return "";
      const v = t === "BLOOD_PRESSURE" ? `${l.value}/${l.value2}` : `${l.value} ${l.unit}`;
      return `<tr><td>${l.label}</td><td>${v}</td><td>${l.classification.label || "-"}</td></tr>`;
    }).join("");
    const html = `
      <html><body style="font-family: -apple-system, sans-serif; padding: 24px;">
        <h1 style="color:#2ecc71;">VitalSync — Relatório de Saúde</h1>
        <p><b>Paciente:</b> ${user?.name ?? "-"}<br/><b>Data:</b> ${new Date().toLocaleDateString()}</p>
        ${summary.imc ? `<p><b>IMC:</b> ${summary.imc.value.toFixed(1)} (${summary.imc.classification.label})</p>` : ""}
        <h3>Últimos indicadores</h3>
        <table border="1" cellpadding="8" cellspacing="0" style="border-collapse:collapse;width:100%;">
          <tr style="background:#ecf0f1;"><th>Indicador</th><th>Valor</th><th>Classificação</th></tr>
          ${rows}
        </table>
      </body></html>`;
    try {
      const { uri } = await Print.printToFileAsync({ html });
      if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(uri);
    } catch {

    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.hello}>Olá{user?.name ? `, ${user.name.split(" ")[0]}` : ""} 👋</Text>
          <Text style={styles.title}>VitalSync</Text>
        </View>
        <TouchableOpacity onPress={logout} style={styles.iconBtn}>
          <Ionicons name="log-out-outline" size={24} color="#e74c3c" />
        </TouchableOpacity>
      </View>

      <View style={styles.actionsRow}>
        <Action icon="add-circle-outline" label="Medir" color="#2ecc71" onPress={() => router.push("/measure/page")} />
        <Action icon="medkit-outline" label="Remédios" color="#9b59b6" onPress={() => router.push("/meds/page")} />
        <Action icon="person-outline" label="Perfil" color="#2980b9" onPress={() => router.push("/live/life/perfil")} />
        <Action icon="document-text-outline" label="PDF" color="#34495e" onPress={exportPdf} />
      </View>

      {loading && <ActivityIndicator size="large" color="#2ecc71" style={{ marginTop: 40 }} />}
      {error && <Text style={styles.error}>{error}</Text>}

      {!loading && summary && (
        <>
          {summary.alerts.length > 0 && (
            <View style={styles.alertBox}>
              <Ionicons name="warning-outline" size={20} color="#c0392b" />
              <View style={{ flex: 1 }}>
                {summary.alerts.map((a, i) => (
                  <Text key={i} style={[styles.alertText, { color: levelColor(a.level) }]}>• {a.message}</Text>
                ))}
              </View>
            </View>
          )}

          {summary.imc && (
            <View style={[styles.imcCard, { borderLeftColor: levelColor(summary.imc.classification.level) }]}>
              <Ionicons name="body-outline" size={26} color="#2c3e50" />
              <View>
                <Text style={styles.imcValue}>IMC {summary.imc.value.toFixed(1)}</Text>
                <Text style={styles.imcLabel}>{summary.imc.classification.label}</Text>
              </View>
            </View>
          )}

          {Object.keys(summary.goalsToday).length > 0 && (
            <>
              <Text style={styles.sectionTitle}>Metas de hoje</Text>
              {Object.entries(summary.goalsToday).map(([t, g]) => (
                <View key={t} style={styles.goalRow}>
                  <Text style={styles.goalLabel}>{g.label}</Text>
                  <View style={styles.progressTrack}>
                    <View style={[styles.progressFill, { width: `${g.pct}%`, backgroundColor: METRICS[t as MetricType].color }]} />
                  </View>
                  <Text style={styles.goalValue}>{g.total}/{g.goal} {g.unit}</Text>
                </View>
              ))}
            </>
          )}

          <Text style={styles.sectionTitle}>Indicadores</Text>
          <View style={styles.cardsGrid}>
            {METRIC_ORDER.map((t) => {
              const l = summary.latest[t];
              const m = METRICS[t];
              const avg = summary.trends[t]?.avg7;
              return (
                <TouchableOpacity
                  key={t}
                  style={[styles.metricCard, selected === t && { borderColor: m.color, borderWidth: 2 }]}
                  onPress={() => selectMetric(t)}
                >
                  <Ionicons name={m.icon} size={22} color={m.color} />
                  <Text style={styles.metricLabel}>{m.label}</Text>
                  {l ? (
                    <>
                      <Text style={styles.metricValue}>
                        {t === "BLOOD_PRESSURE" ? `${l.value}/${l.value2}` : l.value} <Text style={styles.metricUnit}>{m.unit}</Text>
                      </Text>
                      {l.classification.label ? (
                        <Text style={[styles.metricClass, { color: levelColor(l.classification.level) }]}>{l.classification.label}</Text>
                      ) : avg != null ? (
                        <Text style={styles.metricAvg}>méd. 7d: {avg.toFixed(1)}</Text>
                      ) : null}
                    </>
                  ) : (
                    <Text style={styles.metricEmpty}>sem dados</Text>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.sectionTitle}>Tendência — {meta.label}</Text>
          {chrono.length >= 2 ? (
            <LineChart
              data={{ labels, datasets, legend: selected === "BLOOD_PRESSURE" ? ["Sistólica", "Diastólica"] : undefined }}
              width={screenWidth}
              height={220}
              chartConfig={{
                backgroundGradientFrom: "#fff",
                backgroundGradientTo: "#fff",
                decimalPlaces: selected === "WEIGHT" || selected === "SLEEP" ? 1 : 0,
                color: (o = 1) => `rgba(44,62,80,${o})`,
                labelColor: (o = 1) => `rgba(127,140,141,${o})`,
                propsForDots: { r: "4" },
              }}
              bezier
              style={{ borderRadius: 8 }}
            />
          ) : (
            <Text style={styles.empty}>Registre pelo menos 2 medições de {meta.label.toLowerCase()} para ver a tendência.</Text>
          )}
        </>
      )}
    </ScrollView>
  );
}

function Action(props: { icon: any; label: string; color: string; onPress: () => void }) {
  return (
    <TouchableOpacity style={[styles.action, { backgroundColor: props.color }]} onPress={props.onPress}>
      <Ionicons name={props.icon} size={22} color="#fff" />
      <Text style={styles.actionText}>{props.label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 16, paddingTop: 48, backgroundColor: "#fff" },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 },
  hello: { fontSize: 14, color: "#7f8c8d" },
  title: { fontSize: 24, fontWeight: "bold", color: "#2c3e50" },
  iconBtn: { padding: 8 },
  actionsRow: { flexDirection: "row", gap: 8, marginBottom: 16 },
  action: { flex: 1, alignItems: "center", justifyContent: "center", gap: 4, paddingVertical: 12, borderRadius: 12 },
  actionText: { color: "#fff", fontWeight: "600", fontSize: 12 },
  error: { color: "#e74c3c", textAlign: "center", marginTop: 30 },
  empty: { color: "#7f8c8d", fontStyle: "italic", marginVertical: 10 },
  alertBox: {
    flexDirection: "row", gap: 8, backgroundColor: "#fdecea", borderRadius: 10, padding: 12, marginBottom: 12,
  },
  alertText: { fontWeight: "600", fontSize: 13, marginBottom: 2 },
  imcCard: {
    flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: "#f8f9fa",
    borderRadius: 10, padding: 14, borderLeftWidth: 5, marginBottom: 8,
  },
  imcValue: { fontSize: 18, fontWeight: "bold", color: "#2c3e50" },
  imcLabel: { fontSize: 13, color: "#7f8c8d" },
  sectionTitle: { fontSize: 16, fontWeight: "600", marginTop: 18, marginBottom: 10, color: "#34495e" },
  goalRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 10 },
  goalLabel: { width: 70, color: "#2c3e50", fontSize: 13 },
  progressTrack: { flex: 1, height: 10, backgroundColor: "#ecf0f1", borderRadius: 5, overflow: "hidden" },
  progressFill: { height: 10, borderRadius: 5 },
  goalValue: { width: 90, textAlign: "right", color: "#7f8c8d", fontSize: 12 },
  cardsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  metricCard: {
    width: (screenWidth - 10) / 2, backgroundColor: "#fff", borderRadius: 12, padding: 12,
    borderWidth: 1, borderColor: "#eee",
  },
  metricLabel: { fontSize: 13, color: "#7f8c8d", marginTop: 4 },
  metricValue: { fontSize: 20, fontWeight: "bold", color: "#2c3e50", marginTop: 2 },
  metricUnit: { fontSize: 12, fontWeight: "normal", color: "#7f8c8d" },
  metricClass: { fontSize: 12, fontWeight: "600", marginTop: 2 },
  metricAvg: { fontSize: 11, color: "#95a5a6", marginTop: 2 },
  metricEmpty: { fontSize: 12, color: "#bdc3c7", marginTop: 4 },
});
