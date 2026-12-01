import { createServer } from "node:http";
import { ConcertResponse } from "@fanout/shared";
import { concertResponse } from "./fixture.ts";

/*
 * Stands in for the api during browser tests: answers `GET /concerts` with the fixture.
 * Run by Playwright's `webServer` with `PORT` set.
 */

const port = Number(process.env.PORT);
if (!Number.isInteger(port)) throw new Error("PORT is not set");

// Parsed at startup so a fixture that drifts from the api contract fails loudly here,
// instead of the page quietly rendering no Concerts.
const body = JSON.stringify(ConcertResponse.parse(concertResponse(new Date())));

createServer((request, response) => {
  if (request.method === "GET" && request.url === "/concerts") {
    response.writeHead(200, { "Content-Type": "application/json" }).end(body);
    return;
  }
  response.writeHead(404).end();
}).listen(port, () => {
  console.log(`Stub api listening on http://localhost:${String(port)}`);
});
