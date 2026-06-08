export type MetricType = "WEIGHT" | "GLUCOSE" | "BLOOD_PRESSURE" | "SLEEP" | "WATER" | "ACTIVITY";

export interface MetricMeta {
  type: MetricType;
  label: string;
  unit: string;
  icon: any;
  color: string;
  dual?: boolean;
  hasContext?: boolean;
  isGoal?: boolean;
  step?: string;
}

export const METRICS: Record<MetricType, MetricMeta> = {
  WEIGHT: { type: "WEIGHT", label: "Peso", unit: "kg", icon: "barbell-outline", color: "#2980b9" },
  GLUCOSE: { type: "GLUCOSE", label: "Glicemia", unit: "mg/dL", icon: "water-outline", color: "#e67e22", hasContext: true },
  BLOOD_PRESSURE: { type: "BLOOD_PRESSURE", label: "Pressão", unit: "mmHg", icon: "heart-outline", color: "#e74c3c", dual: true },
  SLEEP: { type: "SLEEP", label: "Sono", unit: "h", icon: "moon-outline", color: "#8e44ad", isGoal: true },
  WATER: { type: "WATER", label: "Água", unit: "ml", icon: "water", color: "#3498db", isGoal: true },
  ACTIVITY: { type: "ACTIVITY", label: "Atividade", unit: "min", icon: "walk-outline", color: "#27ae60", isGoal: true },
};

export const METRIC_ORDER: MetricType[] = ["WEIGHT", "GLUCOSE", "BLOOD_PRESSURE", "SLEEP", "WATER", "ACTIVITY"];

export const levelColor = (level?: string) =>
  level === "critical" ? "#e74c3c" : level === "warn" ? "#e67e22" : "#27ae60";
