import { randomUUID } from 'crypto'

export abstract class Entity<T> {
  protected readonly props: T
  readonly id: string

  constructor(props: T, id?: string) {
    this.props = props
    this.id    = id ?? randomUUID()
  }

  equals(other: Entity<T>): boolean {
    return this.id === other.id
  }
}
