import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify'
import { SignUpUseCase } from '../../../../app/use-cases/SignUpUseCase'
import { SignInUseCase } from '../../../../app/use-cases/SignInUseCase'

export async function authRoutes(app: FastifyInstance) {
  const signUpUseCase = new SignUpUseCase()
  const signInUseCase = new SignInUseCase()

  const registerSchema = {
    schema: {
      tags: ['Auth'],
      body: {
        type: 'object',
        required: ['name', 'email', 'password', 'phone', 'age'],
        properties: {
          name: { type: 'string' },
          email: { type: 'string' },
          password: { type: 'string' },
          phone: { type: 'string' },
          age: { type: 'number' },
        },
      },
      response: {
        201: {
          type: 'object',
          properties: {
            userId: { type: 'string' },
            email: { type: 'string' },
            message: { type: 'string' },
          },
        },
      },
    },
  }

  const loginSchema = {
    schema: {
      tags: ['Auth'],
      body: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string' },
          password: { type: 'string' },
        },
      },
      response: {
        200: {
          type: 'object',
          properties: {
            accessToken: { type: 'string' },
            refreshToken: { type: 'string' },
            expiresIn: { type: 'number' },
            tokenType: { type: 'string' },
            user: { type: 'object' },
          },
        },
      },
    },
  }

  app.post('/api/auth/register', registerSchema, async (request: FastifyRequest, reply: FastifyReply) => {
    const result = await signUpUseCase.execute(request.body)
    return reply.status(201).send(result)
  })

  app.post('/api/auth/login', loginSchema, async (request: FastifyRequest, reply: FastifyReply) => {
    const result = await signInUseCase.execute(request.body)
    return reply.send(result)
  })
}
