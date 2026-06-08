import { FastifyInstance } from 'fastify'
import { AuthController } from '../../../../app/controllers/AuthController'

export async function authRoutes(app: FastifyInstance) {
  const controller = new AuthController()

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
    },
  }

  const resetSchema = {
    schema: {
      tags: ['Auth'],
      body: {
        type: 'object',
        required: ['email', 'newPassword'],
        properties: {
          email: { type: 'string' },
          newPassword: { type: 'string' },
        },
      },
    },
  }

  app.post('/api/auth/register', registerSchema, controller.register.bind(controller))
  app.post('/api/auth/login', loginSchema, controller.login.bind(controller))
  app.post('/api/auth/reset-password', resetSchema, controller.resetPassword.bind(controller))
}
