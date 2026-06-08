import { inject, injectable } from 'tsyringe'
import { AppError } from '../../shared/errors/AppError'
import { TOKENS } from '../../infra/config/container'
import { IMeasurementRepository } from '../../domain/repositories/IMeasurementRepository'
import { IUserRepository } from '../../domain/repositories/IUserRepository'
import { Measurement, MeasurementType } from '../../domain/entities/Measurement'
import {
  classifyImc,
  classifyMeasurement,
  computeImc,
  GOALS,
  LABELS,
  UNITS,
} from '../../domain/health/MeasurementRules'

const ALL_TYPES: MeasurementType[] = ['WEIGHT', 'GLUCOSE', 'BLOOD_PRESSURE', 'SLEEP', 'WATER', 'ACTIVITY']

@injectable()
export class GetHealthSummaryUseCase {
  constructor(
    @inject(TOKENS.MeasurementRepository) private readonly measurements: IMeasurementRepository,
    @inject(TOKENS.UserRepository) private readonly users: IUserRepository,
  ) {}

  async execute(userId: string) {
    const user = await this.users.findById(userId)
    if (!user) throw new AppError('Usuário não encontrado.', 404)

    const all = await this.measurements.findByUser(userId)

    const now = Date.now()
    const sevenDaysAgo = now - 7 * 24 * 60 * 60 * 1000
    const startOfToday = new Date()
    startOfToday.setHours(0, 0, 0, 0)

    const byType = (t: MeasurementType) => all.filter((m) => m.type === t)
    const latestOf = (t: MeasurementType): Measurement | undefined => byType(t)[0]

    const trends: Record<string, { avg7: number | null; count7: number; unit: string }> = {}
    for (const t of ALL_TYPES) {
      const recent = byType(t).filter((m) => (m.measuredAt?.getTime() ?? 0) >= sevenDaysAgo)
      const avg7 = recent.length ? recent.reduce((s, m) => s + m.value, 0) / recent.length : null
      trends[t] = { avg7, count7: recent.length, unit: UNITS[t] }
    }

    const goalsToday: Record<string, { total: number; goal: number; unit: string; label: string; pct: number }> = {}
    for (const t of Object.keys(GOALS) as MeasurementType[]) {
      const goal = GOALS[t]!
      const todays = byType(t).filter((m) => (m.measuredAt?.getTime() ?? 0) >= startOfToday.getTime())
      const total = todays.reduce((s, m) => s + m.value, 0)
      goalsToday[t] = {
        total,
        goal: goal.value,
        unit: goal.unit,
        label: goal.label,
        pct: Math.min(100, Math.round((total / goal.value) * 100)),
      }
    }

    const latestWeight = latestOf('WEIGHT')?.value ?? user.peso ?? null
    const altura = user.altura ?? null
    let imc: { value: number; classification: ReturnType<typeof classifyImc> } | null = null
    if (latestWeight && altura) {
      const value = computeImc(latestWeight, altura)
      imc = { value, classification: classifyImc(value) }
    }

    const latest: Record<string, any> = {}
    for (const t of ALL_TYPES) {
      const m = latestOf(t)
      latest[t] = m
        ? {
            type: t,
            label: LABELS[t],
            unit: UNITS[t],
            value: m.value,
            value2: m.value2,
            measuredAt: m.measuredAt,
            classification: classifyMeasurement(t, m.value, m.value2, m.context),
          }
        : null
    }

    const alerts: { type: string; label: string; level: string; message: string }[] = []
    for (const t of ['GLUCOSE', 'BLOOD_PRESSURE', 'SLEEP'] as MeasurementType[]) {
      const m = latestOf(t)
      if (!m) continue
      const c = classifyMeasurement(t, m.value, m.value2, m.context)
      if (c.level !== 'normal') {
        const valueStr = t === 'BLOOD_PRESSURE' ? `${m.value}/${m.value2}` : `${m.value} ${UNITS[t]}`
        alerts.push({
          type: t,
          label: LABELS[t],
          level: c.level,
          message: `${LABELS[t]}: ${valueStr} — ${c.label}`,
        })
      }
    }

    return {
      profile: { altura, pesoAtual: latestWeight },
      imc,
      latest,
      trends,
      goalsToday,
      alerts,
    }
  }
}
