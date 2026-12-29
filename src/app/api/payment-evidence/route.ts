import { NextRequest, NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";

const UUID_PATTERN =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function GET(request: NextRequest) {
    try {
        await requireAdminUser();
    } catch {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const paymentId = request.nextUrl.searchParams.get("payment_id") || "";
    if (!UUID_PATTERN.test(paymentId)) {
        return NextResponse.json({ error: "Invalid payment reference" }, { status: 400 });
    }

    const supabase = createAdminClient();
    const { data: payment, error: paymentError } = await supabase
        .from("listing_payments")
        .select("proof_storage_path")
        .eq("id", paymentId)
        .maybeSingle();
    if (paymentError) {
        console.error("Payment evidence lookup failed:", paymentError.message);
        return NextResponse.json({ error: "Evidence unavailable" }, { status: 404 });
    }
    if (!payment?.proof_storage_path) {
        return NextResponse.json({ error: "Evidence unavailable" }, { status: 404 });
    }

    const pathPattern = new RegExp(
        `^payments/${paymentId}/[0-9a-f-]{36}\\.(jpg|png|pdf)$`,
        "i",
    );
    if (!pathPattern.test(payment.proof_storage_path)) {
        return NextResponse.json({ error: "Evidence unavailable" }, { status: 404 });
    }

    const { data: file, error: downloadError } = await supabase.storage
        .from("private-payments")
        .download(payment.proof_storage_path);
    if (downloadError || !file) {
        console.error("Payment evidence download failed:", downloadError?.message);
        return NextResponse.json({ error: "Evidence unavailable" }, { status: 404 });
    }

    const contentType = file.type === "application/pdf"
        ? "application/pdf"
        : file.type === "image/png"
            ? "image/png"
            : "image/jpeg";
    return new NextResponse(await file.arrayBuffer(), {
        headers: {
            "Content-Type": contentType,
            "Cache-Control": "private, no-store, max-age=0",
            "X-Content-Type-Options": "nosniff",
            "Content-Disposition": "inline",
        },
    });
}
