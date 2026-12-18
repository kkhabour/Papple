import { createServer } from "node:http";
import { resolve } from "node:path";
import { createDashboard } from "./dashboard.mjs";
const port = Number(process.env.REVIEW_PORT || 4821);
const output = process.argv[2] === "--output" ? resolve(process.argv[3]) : null;
const server = createServer(createDashboard({ port, output }));
server.listen(port, "127.0.0.1", () =>
  console.log("Papple comparison · http://localhost:" + port),
);
