import { FastifyError, FastifyRequest, FastifyReply } from 'fastify'
import { ZodError }  from 'zod'
import { AppError }  from '../../../../shared/errors/AppError'

export function errorHandler(
  error: FastifyError,
  req:   FastifyRequest,
  reply: FastifyReply,
) {

  if (error.validation) {
    req.log.warn({ validation: error.validation, body: req.body }, '⚠️  Falha de validação (schema Fastify)')
    return reply.status(400).send({ message: 'Validação falhou (schema)', issues: error.validation })
  }

  if (error instanceof ZodError) {
    const detalhes = error.issues.map((i) => `${i.path.join('.') || 'campo'}: ${i.message}`)
    req.log.warn({ issues: error.issues, body: req.body }, `⚠️  Validação falhou: ${detalhes.join(' | ')}`)
    return reply.status(422).send({
      message: `Validação falhou — ${detalhes.join('; ')}`,
      issues: error.format(),
    })
  }

  if (error instanceof AppError) {
    req.log.warn({ statusCode: error.statusCode }, `ℹ️  ${error.message}`)
    return reply.status(error.statusCode).send({ message: error.message })
  }

  req.log.error(error, '❌  Erro interno')
  return reply.status(500).send({ message: 'Erro interno do servidor' })
}
