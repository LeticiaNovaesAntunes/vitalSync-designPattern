import { FastifyError, FastifyRequest, FastifyReply } from 'fastify'
import { ZodError }  from 'zod'
import { AppError }  from '../../../../shared/errors/AppError'

export function errorHandler(
  error: FastifyError,
  _req:  FastifyRequest,
  reply: FastifyReply,
) {
  if (error instanceof ZodError) {
    return reply.status(422).send({ message: 'Validação falhou', issues: error.format() })
  }
  if (error instanceof AppError) {
    return reply.status(error.statusCode).send({ message: error.message })
  }
  console.error(error)
  return reply.status(500).send({ message: 'Erro interno do servidor' })
}
