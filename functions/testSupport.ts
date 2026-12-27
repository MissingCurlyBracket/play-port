import type { APIGatewayProxyEvent } from 'aws-lambda';
import { vi } from 'vitest';

type EventParameters = Partial<
  Pick<APIGatewayProxyEvent, 'pathParameters' | 'queryStringParameters'>
>;

export function anEvent(parameters: EventParameters = {}) {
  return parameters as APIGatewayProxyEvent;
}

export function stubTmdb(respond: (url: URL) => Response) {
  const requestedUrls: URL[] = [];
  vi.stubGlobal('fetch', async (input: string | URL) => {
    const url = new URL(input);
    requestedUrls.push(url);
    return respond(url);
  });
  return requestedUrls;
}
