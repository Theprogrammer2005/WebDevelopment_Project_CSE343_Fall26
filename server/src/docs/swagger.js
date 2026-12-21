import { Router } from 'express';
import swaggerUi from 'swagger-ui-express';
import { openApiDocument } from './openapi.js';

const docsRouter = Router();
docsRouter.use('/', swaggerUi.serve, swaggerUi.setup(openApiDocument));

export default docsRouter;
