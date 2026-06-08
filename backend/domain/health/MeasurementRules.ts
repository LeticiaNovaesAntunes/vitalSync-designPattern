import { MeasurementType } from '../entities/Measurement'

export type Level = 'normal' | 'warn' | 'critical'

export interface Classification {
  label: string
  level: Level
}

export const GOALS: Partial<Record<MeasurementType, { value: number; unit: string; label: string }>> = {
  SLEEP: { value: 8, unit: 'h', label: 'Sono' },
  WATER: { value: 2000, unit: 'ml', label: 'Água' },
  ACTIVITY: { value: 30, unit: 'min', label: 'Atividade' },
}

export const UNITS: Record<MeasurementType, string> = {
  WEIGHT: 'kg',
  GLUCOSE: 'mg/dL',
  BLOOD_PRESSURE: 'mmHg',
  SLEEP: 'h',
  WATER: 'ml',
  ACTIVITY: 'min',
}

export const LABELS: Record<MeasurementType, string> = {
  WEIGHT: 'Peso',
  GLUCOSE: 'Glicemia',
  BLOOD_PRESSURE: 'Pressão arterial',
  SLEEP: 'Sono',
  WATER: 'Água',
  ACTIVITY: 'Atividade física',
}

function classifyGlucose(value: number, context?: string | null): Classification {
  if (value < 70) return { label: 'Hipoglicemia', level: 'critical' }
  if (context === 'POST') {
    if (value < 140) return { label: 'Normal', level: 'normal' }
    if (value < 200) return { label: 'Tolerância diminuída', level: 'warn' }
    return { label: 'Diabetes', level: 'critical' }
  }

  if (value < 100) return { label: 'Normal', level: 'normal' }
  if (value < 126) return { label: 'Pré-diabetes', level: 'warn' }
  return { label: 'Diabetes', level: 'critical' }
}

function classifyBloodPressure(s: number, d: number): Classification {
  if (s >= 180 || d >= 120) return { label: 'Crise hipertensiva — procure ajuda', level: 'critical' }
  if (s < 90 || d < 60) return { label: 'Hipotensão', level: 'warn' }
  if (s < 120 && d < 80) return { label: 'Normal', level: 'normal' }
  if (s < 130 && d < 80) return { label: 'Elevada', level: 'warn' }
  if (s < 140 || d < 90) return { label: 'Hipertensão Estágio 1', level: 'warn' }
  return { label: 'Hipertensão Estágio 2', level: 'critical' }
}

export function classifyMeasurement(
  type: MeasurementType,
  value: number,
  value2?: number | null,
  context?: string | null,
): Classification {
  switch (type) {
    case 'GLUCOSE':
      return classifyGlucose(value, context)
    case 'BLOOD_PRESSURE':
      return classifyBloodPressure(value, value2 ?? 0)
    case 'SLEEP':
      if (value < 6) return { label: 'Sono insuficiente', level: 'warn' }
      return { label: 'Sono adequado', level: 'normal' }
    default:
      return { label: '', level: 'normal' }
  }
}

export function classifyImc(imc: number): Classification {
  if (imc < 18.5) return { label: 'Abaixo do peso', level: 'warn' }
  if (imc < 25) return { label: 'Peso normal', level: 'normal' }
  if (imc < 30) return { label: 'Sobrepeso', level: 'warn' }
  return { label: 'Obesidade', level: 'critical' }
}

export function computeImc(pesoKg: number, alturaCm: number): number {
  const m = alturaCm / 100
  return pesoKg / (m * m)
}
