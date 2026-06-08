import { injectable } from 'tsyringe'
import { IUserRepository } from '../../../../domain/repositories/IUserRepository'
import { User } from '../../../../domain/entities/User'
import { prisma } from '../client'
import type { User as PrismaUser } from '@prisma/client'

@injectable()
export class PrismaUserRepository implements IUserRepository {
  private toEntity(row: PrismaUser): User {
    return new User(
      {
        name: row.name,
        email: row.email,
        password: row.password,
        phone: row.phone,
        age: row.age,
        altura: row.altura,
        peso: row.peso,
        createdAt: row.createdAt,
      },
      row.id,
    )
  }

  async findById(id: string): Promise<User | null> {
    const row = await prisma.user.findUnique({ where: { id } })
    return row ? this.toEntity(row) : null
  }

  async findByEmail(email: string): Promise<User | null> {
    const row = await prisma.user.findUnique({ where: { email } })
    return row ? this.toEntity(row) : null
  }

  async create(user: User): Promise<User> {
    const row = await prisma.user.create({
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        password: user.password,
        phone: user.phone,
        age: user.age,
        altura: user.altura,
        peso: user.peso,
      },
    })
    return this.toEntity(row)
  }

  async save(user: User): Promise<User> {
    const row = await prisma.user.update({
      where: { id: user.id },
      data: {
        name: user.name,
        email: user.email,
        password: user.password,
        phone: user.phone,
        age: user.age,
        altura: user.altura,
        peso: user.peso,
      },
    })
    return this.toEntity(row)
  }
}
