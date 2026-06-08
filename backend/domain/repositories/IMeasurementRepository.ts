import { Measurement, MeasurementType } from '../entities/Measurement'

export interface IMeasurementRepository {
  create(measurement: Measurement): Promise<Measurement>

  findByUser(userId: string, type?: MeasurementType): Promise<Measurement[]>

  findLatest(userId: string, type: MeasurementType): Promise<Measurement | null>
}
