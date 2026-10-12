import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const mobile = String(body.mobile || "").replace(/\D/g, "").slice(-10);

    if (!mobile || mobile.length !== 10) {
      return NextResponse.json(
        { success: false, message: "Valid 10-digit mobile number is required" },
        { status: 400 }
      );
    }

    // Query Express database API
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
    const backendRes = await fetch(`${apiUrl}/api/web/exam-center/check-mobile`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mobile }),
      cache: "no-store",
    });

    if (backendRes.ok) {
      const json = await backendRes.json();
      return NextResponse.json(json);
    }

    return NextResponse.json({
      statusCode: 200,
      success: true,
      message: "Mobile number not registered with any Exam Centre.",
      data: { exists: false },
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal error";
    return NextResponse.json(
      { success: false, message: errorMsg },
      { status: 500 }
    );
  }
}
