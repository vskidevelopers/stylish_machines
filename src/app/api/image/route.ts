import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { NextRequest, NextResponse } from "next/server";

// Strict regex to prevent path traversal and enforce expected structure:
// vehicles/{uuid}/{filename}.{ext}
const VALID_PATH_REGEX =
  /^vehicles\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\/[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/i;

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const path = searchParams.get("path");

  // 1. Strict Input Validation
  if (!path || !VALID_PATH_REGEX.test(path)) {
    return NextResponse.json(
      { error: "Invalid or malformed image path" },
      { status: 400 },
    );
  }

  try {
    const supabase = await createClient();

    // 2. Authentication Check (This endpoint is for authenticated staff previews only)
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 3. Database Verification: Ensure the path belongs to a real image record
    // We use admin client to bypass RLS for this internal verification,
    // but the auth check above ensures only logged-in staff can reach this point.
    const adminSupabase = createAdminClient();
    const { data: imageRecord, error: dbError } = await adminSupabase
      .from("vehicle_images")
      .select("vehicle_id")
      .eq("storage_path", path)
      .single();

    if (dbError || !imageRecord) {
      return NextResponse.json(
        { error: "Image record not found" },
        { status: 404 },
      );
    }

    // 4. Fetch from Private Storage
    const { data, error: storageError } = await supabase.storage
      .from("private-vehicles")
      .download(path);

    if (storageError || !data) {
      return NextResponse.json(
        { error: "Image file not found in storage" },
        { status: 404 },
      );
    }

    // 5. Serve with Safe Headers (Private cache to prevent shared CDN caching of private drafts)
    const arrayBuffer = await data.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    return new NextResponse(buffer, {
      headers: {
        "Content-Type": data.type || "image/jpeg",
        "Cache-Control": "private, no-store, max-age=0",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (err) {
    console.error("Image serving error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
