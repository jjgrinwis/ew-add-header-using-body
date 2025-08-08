import { httpRequest } from "http-request";
import { createResponse } from "create-response";
import { logger } from "log";

export async function responseProvider(request: EW.ResponseProviderRequest) {
  let body: object = null;
  body = await request.json();

  logger.log(`Received body: ${JSON.stringify(body)}`);

  const originResponse = await originRequest(
    request,
    JSON.stringify(body),
    body["b"]
  );

  if (originResponse) {
    return Promise.resolve(
      createResponse(
        originResponse.status,
        removeUnsafeHeaders(originResponse.getHeaders()),
        originResponse.body
      )
    );
  } else {
    return Promise.reject(
      `Failed origin sub-request: ${originResponse.status}`
    );
  }
}

async function originRequest(
  request: EW.ResponseProviderRequest,
  body: string,
  header_from_body: string = "Hello World!"
) {
  let requestHeaders = removeUnsafeHeaders(request.getHeaders());

  requestHeaders["x-exact-test"] = [header_from_body];

  const originResponse = await httpRequest(request.url, {
    method: request.method,
    headers: requestHeaders,
    body: body,
  });

  return originResponse;
}

function removeUnsafeHeaders(headers: EW.Headers): EW.Headers {
  const HEADERS_TO_REMOVE = [
    "host",
    "content-length",
    "transfer-encoding",
    "connection",
    "vary",
    "accept-encoding",
    "content-encoding",
    "keep-alive",
    "proxy-authenticate",
    "proxy-authorization",
    "te",
    "trailers",
    "upgrade",
  ];

  if (headers && typeof headers === "object") {
    HEADERS_TO_REMOVE.forEach((header) => delete headers[header.toLowerCase()]);
  }

  return headers;
}
