import { injectable } from 'tsyringe'
import { IMedicationRepository } from '../../../../domain/repositories/IMedicationRepository'
import { Medication } from '../../../../domain/entities/Medication'
import { prisma } from '../client'
import type { Medication as PrismaMedication } from '@prisma/client'

@injectable()
export class PrismaMedicationRepository implements IMedicationRepository {
  private toEntity(row: PrismaMedication): Medication {
    return new Medication(
      {
        userId: row.userId,
        name: row.name,
        dosage: row.dosage,
        times: row.times,
        active: row.active,
        createdAt: row.createdAt,
      },
      row.id,
    )
  }

  async create(m: Medication): Promise<Medication> {
    const row = await prisma.medication.create({
      data: {
        id: m.id,
        userId: m.userId,
        name: m.name,
        dosage: m.dosage,
        times: m.times,
        active: m.active,
      },
    })
    return this.toEntity(row)
  }

  async findByUser(userId: string): Promise<Medication[]> {
    const rows = await prisma.medication.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    })
    return rows.map((r) => this.toEntity(r))
  }

  async findById(id: string): Promise<Medication | null> {
    const row = await prisma.medication.findUnique({ where: { id } })
    return row ? this.toEntity(row) : null
  }

  async delete(id: string): Promise<void> {
    await prisma.medication.delete({ where: { id } })
  }

  async log(medicationId: string): Promise<void> {
    await prisma.medicationLog.create({ data: { medicationId } })
  }

  async takenTodayIds(userId: string): Promise<string[]> {
    const start = new Date()
    start.setHours(0, 0, 0, 0)
    const logs = await prisma.medicationLog.findMany({
      where: {
        takenAt: { gte: start },
        medication: { userId },
      },
      select: { medicationId: true },
    })
    return Array.from(new Set(logs.map((l) => l.medicationId)))
  }
}
