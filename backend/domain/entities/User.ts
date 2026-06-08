import { Entity } from './Entity'

export interface UserProps {
  name: string
  email: string
  password: string
  phone: string
  age: number
  altura?: number | null
  peso?: number | null
  createdAt?: Date
}

export class User extends Entity<UserProps> {
  constructor(props: UserProps, id?: string) {
    super(props, id)
  }

  get name() {
    return this.props.name
  }

  get email() {
    return this.props.email
  }

  get password() {
    return this.props.password
  }

  get phone() {
    return this.props.phone
  }

  get age() {
    return this.props.age
  }

  get altura() {
    return this.props.altura ?? null
  }

  get peso() {
    return this.props.peso ?? null
  }

  get createdAt() {
    return this.props.createdAt
  }

  get imc(): number | null {
    const altura = this.props.altura
    const peso = this.props.peso
    if (!altura || !peso) return null
    const alturaM = altura / 100
    return peso / (alturaM * alturaM)
  }
}
