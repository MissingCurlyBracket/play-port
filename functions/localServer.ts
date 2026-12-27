import { createServer, type Server } from 'node:http';
import type { APIGatewayProxyEvent } from 'aws-lambda';
import { routes } from './routes.ts';

type HandlerName = (typeof routes)[number]['handler'];

interface HandlerResponse {
  statusCode: number;
  headers: Record<string, string | boolean>;
  body: string;
}

export type Handlers = Record<
  HandlerName,
  (event: APIGatewayProxyEvent) => Promise<HandlerResponse>
>;

export function createLocalServer(handlers: Handlers): Server {
  return createServer(async (request, response) => {
    const url = new URL(request.url ?? '/', 'http://localhost');
    const match = matchRoute(url.pathname);
    if (!match) {
      response.writeHead(404).end();
      return;
    }

    const { statusCode, headers, body } = await handlers[match.handler]({
      pathParameters: match.pathParameters,
      queryStringParameters: Object.fromEntries(url.searchParams),
    } as Partial<APIGatewayProxyEvent> as APIGatewayProxyEvent);

    for (const [name, value] of Object.entries(headers)) {
      response.setHeader(name, String(value));
    }
    response.writeHead(statusCode).end(body);
  });
}

function matchRoute(pathname: string) {
  for (const { path, handler } of routes) {
    const match = toPattern(path).exec(pathname);
    if (match) {
      return { handler, pathParameters: { ...match.groups } };
    }
  }
  return undefined;
}

function toPattern(path: string): RegExp {
  return new RegExp(`^${path.replace(/\{(\w+)\}/g, '(?<$1>[^/]+)')}$`);
}
