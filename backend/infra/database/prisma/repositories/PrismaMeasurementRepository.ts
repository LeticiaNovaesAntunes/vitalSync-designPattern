import { injectable } from 'tsyringe'
import { IMeasurementRepository } from '../../../../domain/repositories/IMeasurementRepository'
import { Measurement, MeasurementType } from '../../../../domain/entities/Measurement'
import { prisma } from '../client'
import type { Measurement as PrismaMeasurement } from '@prisma/client'

@injectable()
export class PrismaMeasurementRepository implements IMeasurementRepository {
  private toEntity(row: PrismaMeasurement): Measurement {
    return new Measurement(
      {
        userId: row.userId,
        type: row.type as MeasurementType,
        value: row.value,
        value2: row.value2,
        context: row.context,
        measuredAt: row.measuredAt,
      },
      row.id,
    )
  }

  async create(m: Measurement): Promise<Measurement> {
    const row = await prisma.measurement.create({
      data: {
        id: m.id,
        userId: m.userId,
        type: m.type,
        value: m.value,
        value2: m.value2,
        context: m.context,
      },
    })
    return this.toEntity(row)
  }

  async findByUser(userId: string, type?: MeasurementType): Promise<Measurement[]> {
    const rows = await prisma.measurement.findMany({
      where: { userId, ...(type ? { type } : {}) },
      orderBy: { measuredAt: 'desc' },
    })
    return rows.map((r) => this.toEntity(r))
  }

  async findLatest(userId: string, type: MeasurementType): Promise<Measurement | null> {
    const row = await prisma.measurement.findFirst({
      where: { userId, type },
      orderBy: { measuredAt: 'desc' },
    })
    return row ? this.toEntity(row) : null
  }
}
