import 'reflect-metadata'
import { container } from 'tsyringe'

import { IUserRepository } from '../../domain/repositories/IUserRepository'
import { IHealthRecordRepository } from '../../domain/repositories/IHealthRecordRepository'
import { IMeasurementRepository } from '../../domain/repositories/IMeasurementRepository'
import { IMedicationRepository } from '../../domain/repositories/IMedicationRepository'
import { IHashProvider } from '../../domain/providers/IHashProvider'
import { ITokenProvider } from '../../domain/providers/ITokenProvider'

import { PrismaUserRepository } from '../database/prisma/repositories/PrismaUserRepository'
import { PrismaHealthRecordRepository } from '../database/prisma/repositories/PrismaHealthRecordRepository'
import { PrismaMeasurementRepository } from '../database/prisma/repositories/PrismaMeasurementRepository'
import { PrismaMedicationRepository } from '../database/prisma/repositories/PrismaMedicationRepository'
import { BcryptHashProvider } from '../providers/BcryptHashProvider'
import { JwtTokenProvider } from '../providers/JwtTokenProvider'

export const TOKENS = {
  UserRepository: 'UserRepository',
  HealthRecordRepository: 'HealthRecordRepository',
  MeasurementRepository: 'MeasurementRepository',
  MedicationRepository: 'MedicationRepository',
  HashProvider: 'HashProvider',
  TokenProvider: 'TokenProvider',
} as const

container.registerSingleton<IUserRepository>(TOKENS.UserRepository, PrismaUserRepository)
container.registerSingleton<IHealthRecordRepository>(
  TOKENS.HealthRecordRepository,
  PrismaHealthRecordRepository,
)
container.registerSingleton<IMeasurementRepository>(
  TOKENS.MeasurementRepository,
  PrismaMeasurementRepository,
)
container.registerSingleton<IMedicationRepository>(
  TOKENS.MedicationRepository,
  PrismaMedicationRepository,
)
container.registerSingleton<IHashProvider>(TOKENS.HashProvider, BcryptHashProvider)
container.registerSingleton<ITokenProvider>(TOKENS.TokenProvider, JwtTokenProvider)

export { container }
