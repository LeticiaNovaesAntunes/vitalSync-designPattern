import { Medication } from '../entities/Medication'

export interface IMedicationRepository {
  create(medication: Medication): Promise<Medication>
  findByUser(userId: string): Promise<Medication[]>
  findById(id: string): Promise<Medication | null>
  delete(id: string): Promise<void>

  log(medicationId: string): Promise<void>

  takenTodayIds(userId: string): Promise<string[]>
}
