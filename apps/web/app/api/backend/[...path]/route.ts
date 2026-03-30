import { NextRequest, NextResponse } from "next/server";
import { getSessionToken } from "@/src/lib/auth/server";

const API_BASE_URL = process.env.API_BASE_URL || "http://127.0.0.1:8000/api";

async function proxy(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  const token = await getSessionToken();
  const targetUrl = `${API_BASE_URL}/${path.join("/")}${request.nextUrl.search}`;
  const isBodyless = request.method === "GET" || request.method === "HEAD";
  const contentType = request.headers.get("content-type");
  const requestBody = isBodyless ? undefined : Buffer.from(await request.arrayBuffer());

  const response = await fetch(targetUrl, {
    method: request.method,
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(contentType
        ? { "Content-Type": contentType }
        : {}),
    },
    body: requestBody,
    cache: "no-store",
  });

  const responseBody = await response.text();

  return new NextResponse(responseBody, {
    status: response.status,
    headers: {
      "Content-Type": response.headers.get("content-type") ?? "application/json",
    },
  });
}

export async function GET(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  return proxy(request, context);
}

export async function POST(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  return proxy(request, context);
}

export async function PATCH(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  return proxy(request, context);
}

export async function DELETE(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  return proxy(request, context);
}
