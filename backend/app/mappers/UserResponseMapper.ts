import { User } from '../../domain/entities/User'

export class UserResponseMapper {

  static toProfileResponse(user: User) {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      age: user.age,
      altura: user.altura,
      peso: user.peso,
      imc: user.imc,
      createdAt: user.createdAt,
    }
  }
}
