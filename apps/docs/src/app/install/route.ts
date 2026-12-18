import type {NextRequest} from "next/server";

import fs from "fs";
import path from "path";

import {NextResponse} from "next/server";

export const revalidate = false;

export async function GET(request: NextRequest) {
  const host = request.headers.get("host") || "localhost:3000";
  const protocol = host.includes("localhost") ? "http" : "https";
  const baseUrl = `${protocol}://${host}`;

  const filePath = path.join(process.cwd(), "skills", "install.sh");
  const installScript = fs.readFileSync(filePath, "utf-8");
  const body = installScript.replace(/\{\{BASE_URL\}\}/g, baseUrl).trim() + "\n";

  return new NextResponse(body, {
    headers: {
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      "Content-Type": "text/x-shellscript; charset=utf-8",
    },
  });
}
