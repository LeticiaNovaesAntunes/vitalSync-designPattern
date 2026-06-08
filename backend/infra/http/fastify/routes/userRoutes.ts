import { FastifyInstance } from 'fastify'
import { UserController } from '../../../../app/controllers/UserController'
import { ensureAuthenticated } from '../middlewares/ensureAuthenticated'

export async function userRoutes(app: FastifyInstance) {
  const controller = new UserController()

  const updateSchema = {
    preHandler: ensureAuthenticated,
    schema: {
      tags: ['User'],
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          email: { type: 'string' },
          phone: { type: 'string' },
          age: { type: 'number' },
          password: { type: 'string' },
        },
      },
    },
  }

  app.get(
    '/api/users/me',
    { preHandler: ensureAuthenticated, schema: { tags: ['User'], security: [{ bearerAuth: [] }] } },
    controller.me.bind(controller),
  )
  app.put('/api/users/me', updateSchema, controller.update.bind(controller))
}
