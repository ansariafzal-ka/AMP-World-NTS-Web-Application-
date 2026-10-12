import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
    const authHeader = req.headers.get("authorization") || "";
    const centreCode = req.nextUrl.searchParams.get("centreCode") || "";

    const headers: Record<string, string> = {};
    if (authHeader) headers["Authorization"] = authHeader;

    const query = centreCode ? `?centreCode=${encodeURIComponent(centreCode)}` : "";
    const backendRes = await fetch(`${apiUrl}/api/web/exam-center/omr-dispatch${query}`, {
      method: "GET",
      headers,
      cache: "no-store",
    });

    const json = await backendRes.json();
    return NextResponse.json(json, { status: backendRes.status });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, message: errorMsg }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
    const authHeader = req.headers.get("authorization") || "";
    const body = await req.json().catch(() => ({}));

    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (authHeader) headers["Authorization"] = authHeader;

    const backendRes = await fetch(`${apiUrl}/api/web/exam-center/omr-dispatch`, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
      cache: "no-store",
    });

    const json = await backendRes.json();
    return NextResponse.json(json, { status: backendRes.status });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, message: errorMsg }, { status: 500 });
  }
}
