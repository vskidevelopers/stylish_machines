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

    const submissionId = request.nextUrl.searchParams.get("submission_id") || "";
    const imageId = request.nextUrl.searchParams.get("image_id") || "";
    if (!UUID_PATTERN.test(submissionId) || !UUID_PATTERN.test(imageId)) {
        return NextResponse.json({ error: "Invalid image reference" }, { status: 400 });
    }

    const supabase = createAdminClient();
    const { data: image, error: imageError } = await supabase
        .from("owner_submission_images")
        .select("storage_path")
        .eq("id", imageId)
        .eq("submission_id", submissionId)
        .maybeSingle();
    if (imageError) {
        console.error("Submission image lookup failed:", imageError.message);
        return NextResponse.json({ error: "Image unavailable" }, { status: 404 });
    }
    if (!image) return NextResponse.json({ error: "Image unavailable" }, { status: 404 });

    const pathPattern = new RegExp(
        `^submissions/${submissionId}/[0-9a-f-]{36}\\.(jpg|png|webp)$`,
        "i",
    );
    if (!pathPattern.test(image.storage_path)) {
        return NextResponse.json({ error: "Image unavailable" }, { status: 404 });
    }

    const { data: file, error: downloadError } = await supabase.storage
        .from("private-submissions")
        .download(image.storage_path);
    if (downloadError || !file) {
        console.error("Submission image download failed:", downloadError?.message);
        return NextResponse.json({ error: "Image unavailable" }, { status: 404 });
    }

    const contentType = file.type === "image/png" || file.type === "image/webp"
        ? file.type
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
