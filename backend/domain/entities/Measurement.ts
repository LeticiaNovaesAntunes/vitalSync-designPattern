import { Entity } from './Entity'

export type MeasurementType =
  | 'WEIGHT'
  | 'GLUCOSE'
  | 'BLOOD_PRESSURE'
  | 'SLEEP'
  | 'WATER'
  | 'ACTIVITY'

export interface MeasurementProps {
  userId: string
  type: MeasurementType
  value: number
  value2?: number | null
  context?: string | null
  measuredAt?: Date
}

export class Measurement extends Entity<MeasurementProps> {
  constructor(props: MeasurementProps, id?: string) {
    super(props, id)
  }

  get userId() {
    return this.props.userId
  }
  get type() {
    return this.props.type
  }
  get value() {
    return this.props.value
  }
  get value2() {
    return this.props.value2 ?? null
  }
  get context() {
    return this.props.context ?? null
  }
  get measuredAt() {
    return this.props.measuredAt
  }
}
