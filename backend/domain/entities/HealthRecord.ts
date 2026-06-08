import { Entity } from './Entity'

export interface HealthRecordProps {
  userId: string
  glicemia: string
  pressao: string
  altura?: number | null
  peso?: number | null
  imc?: number | null
  createdAt?: Date
}

export class HealthRecord extends Entity<HealthRecordProps> {
  constructor(props: HealthRecordProps, id?: string) {
    super(props, id)
  }

  get userId() {
    return this.props.userId
  }

  get glicemia() {
    return this.props.glicemia
  }

  get pressao() {
    return this.props.pressao
  }

  get altura() {
    return this.props.altura ?? null
  }

  get peso() {
    return this.props.peso ?? null
  }

  get imc() {
    return this.props.imc ?? null
  }

  get createdAt() {
    return this.props.createdAt
  }
}
