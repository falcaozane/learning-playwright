import SwaggerParser from '@apidevtools/swagger-parser';

export async function fetchLiveOpenApiPaths(baseUrl: string): Promise<string[]> {
  const specUrl = `${baseUrl.replace(/\/$/, '')}/openapi.json`;
  const api = await SwaggerParser.dereference(specUrl);
  return Object.keys(api.paths ?? {});
}
