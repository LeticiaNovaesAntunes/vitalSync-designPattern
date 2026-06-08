import { Entity } from './Entity'

export interface MedicationProps {
  userId: string
  name: string
  dosage?: string | null
  times?: string | null
  active?: boolean
  createdAt?: Date
  takenToday?: boolean
}

export class Medication extends Entity<MedicationProps> {
  constructor(props: MedicationProps, id?: string) {
    super(props, id)
  }

  get userId() {
    return this.props.userId
  }
  get name() {
    return this.props.name
  }
  get dosage() {
    return this.props.dosage ?? null
  }
  get times() {
    return this.props.times ?? null
  }
  get active() {
    return this.props.active ?? true
  }
  get createdAt() {
    return this.props.createdAt
  }
  get takenToday() {
    return this.props.takenToday ?? false
  }
}
