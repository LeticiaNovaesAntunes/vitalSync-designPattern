import 'dotenv/config'
import 'reflect-metadata'
import '../../config/container'
import Fastify from 'fastify'
import cors    from '@fastify/cors'
import { errorHandler } from './middlewares/errorHandler'
import { env }          from '../../config/env'
import { authRoutes }   from './routes/authRoutes'
import { healthRoutes } from './routes/healthRoutes'
import { userRoutes }   from './routes/userRoutes'
import { measurementRoutes } from './routes/measurementRoutes'
import { medicationRoutes }  from './routes/medicationRoutes'
import swagger from '@fastify/swagger'
import swaggerUi from '@fastify/swagger-ui'

const app = Fastify({ logger: true })

app.register(cors, { origin: true })
app.setErrorHandler(errorHandler)

app.register(swagger, {
  openapi: {
    info: {
      title: 'VitalSync API',
      description: 'API documentation',
      version: '1.0.0',
    },
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
  },
})

app.register(swaggerUi, {
  routePrefix: '/documentation',
  uiConfig: {
    docExpansion: 'list',
  },
  staticCSP: true,
})

app.register(authRoutes)
app.register(healthRoutes)
app.register(userRoutes)
app.register(measurementRoutes)
app.register(medicationRoutes)

app.get('/health', () => ({ status: 'ok' }))

app.listen({ port: env.PORT, host: '0.0.0.0' }).then(() => {
  console.log(`🚀  http://localhost:${env.PORT}`)
})
