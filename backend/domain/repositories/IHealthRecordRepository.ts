import { HealthRecord } from '../entities/HealthRecord'

export interface IHealthRecordRepository {
  create(record: HealthRecord): Promise<HealthRecord>
  findManyByUserId(userId: string): Promise<HealthRecord[]>
}
