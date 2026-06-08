import { inject, injectable } from 'tsyringe'
import { AppError } from '../../shared/errors/AppError'
import { createMedicationSchema } from '../dtos/MedicationDTO'
import { TOKENS } from '../../infra/config/container'
import { IMedicationRepository } from '../../domain/repositories/IMedicationRepository'
import { Medication } from '../../domain/entities/Medication'

function toView(m: Medication, takenToday: boolean) {
  return {
    id: m.id,
    name: m.name,
    dosage: m.dosage,
    times: m.times,
    active: m.active,
    takenToday,
  }
}

@injectable()
export class CreateMedicationUseCase {
  constructor(@inject(TOKENS.MedicationRepository) private readonly repo: IMedicationRepository) {}

  async execute(userId: string, payload: unknown) {
    const data = createMedicationSchema.parse(payload)
    const created = await this.repo.create(
      new Medication({ userId, name: data.name, dosage: data.dosage ?? null, times: data.times ?? null }),
    )
    return { data: toView(created, false) }
  }
}

@injectable()
export class ListMedicationsUseCase {
  constructor(@inject(TOKENS.MedicationRepository) private readonly repo: IMedicationRepository) {}

  async execute(userId: string) {
    const [meds, takenIds] = await Promise.all([
      this.repo.findByUser(userId),
      this.repo.takenTodayIds(userId),
    ])
    const taken = new Set(takenIds)
    return { data: meds.map((m) => toView(m, taken.has(m.id))) }
  }
}

@injectable()
export class TakeMedicationUseCase {
  constructor(@inject(TOKENS.MedicationRepository) private readonly repo: IMedicationRepository) {}

  async execute(userId: string, medicationId: string) {
    const med = await this.repo.findById(medicationId)
    if (!med || med.userId !== userId) throw new AppError('Medicamento não encontrado.', 404)
    await this.repo.log(medicationId)
    return { message: 'Registrado como tomado.' }
  }
}

@injectable()
export class DeleteMedicationUseCase {
  constructor(@inject(TOKENS.MedicationRepository) private readonly repo: IMedicationRepository) {}

  async execute(userId: string, medicationId: string) {
    const med = await this.repo.findById(medicationId)
    if (!med || med.userId !== userId) throw new AppError('Medicamento não encontrado.', 404)
    await this.repo.delete(medicationId)
    return { message: 'Medicamento removido.' }
  }
}
