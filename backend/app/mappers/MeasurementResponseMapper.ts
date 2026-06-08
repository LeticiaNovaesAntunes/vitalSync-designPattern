import { Measurement } from '../../domain/entities/Measurement'
import { classifyMeasurement, UNITS, LABELS } from '../../domain/health/MeasurementRules'

export class MeasurementResponseMapper {
  static toView(m: Measurement) {
    const classification = classifyMeasurement(m.type, m.value, m.value2, m.context)
    return {
      id: m.id,
      type: m.type,
      label: LABELS[m.type],
      unit: UNITS[m.type],
      value: m.value,
      value2: m.value2,
      context: m.context,
      measuredAt: m.measuredAt,
      classification,
    }
  }

  static toList(items: Measurement[]) {
    return { data: items.map((m) => MeasurementResponseMapper.toView(m)) }
  }
}
