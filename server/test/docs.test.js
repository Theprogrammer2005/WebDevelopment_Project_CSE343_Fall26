import { expect, it } from 'vitest';
import { openApiDocument } from '../src/docs/openapi.js';
import router from '../src/routes/index.js';

it('documents every route of the API, and nothing else', () => {
  const routes = router.stack
    .filter((layer) => layer.route)
    .flatMap(({ route }) =>
      Object.keys(route.methods).map(
        (method) => `${method} ${route.path.replace(/:(\w+)/g, '{$1}')}`,
      ),
    );
  const documented = Object.entries(openApiDocument.paths).flatMap(([path, methods]) =>
    Object.keys(methods).map((method) => `${method} ${path}`),
  );
  expect(documented.sort()).toEqual(routes.sort());
});
