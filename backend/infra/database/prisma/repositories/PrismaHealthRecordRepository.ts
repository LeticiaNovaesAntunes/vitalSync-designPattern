import { injectable } from 'tsyringe'
import { IHealthRecordRepository } from '../../../../domain/repositories/IHealthRecordRepository'
import { HealthRecord } from '../../../../domain/entities/HealthRecord'
import { prisma } from '../client'
import type { HealthRecord as PrismaHealthRecord } from '@prisma/client'

@injectable()
export class PrismaHealthRecordRepository implements IHealthRecordRepository {
  private toEntity(row: PrismaHealthRecord): HealthRecord {
    return new HealthRecord(
      {
        userId: row.userId,
        glicemia: row.glicemia,
        pressao: row.pressao,
        altura: row.altura,
        peso: row.peso,
        imc: row.imc,
        createdAt: row.createdAt,
      },
      row.id,
    )
  }

  async create(record: HealthRecord): Promise<HealthRecord> {
    const row = await prisma.healthRecord.create({
      data: {
        id: record.id,
        userId: record.userId,
        glicemia: record.glicemia,
        pressao: record.pressao,
        altura: record.altura,
        peso: record.peso,
        imc: record.imc,
      },
    })
    return this.toEntity(row)
  }

  async findManyByUserId(userId: string): Promise<HealthRecord[]> {
    const rows = await prisma.healthRecord.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    })
    return rows.map((row) => this.toEntity(row))
  }
}
