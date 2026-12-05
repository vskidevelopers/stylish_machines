/* eslint-disable @typescript-eslint/no-explicit-any */
import { createClient } from "@/lib/supabase/server";

export interface PublicVehicleFilters {
  q?: string;
  make?: string;
  body_type?: string;
  fuel_type?: string;
  transmission?: string;
  condition?: string;
  min_price?: number;
  max_price?: number;
  min_year?: number;
  max_year?: number;
  sort?: "price_asc" | "price_desc" | "year_desc" | "newest";
  page?: number;
}

export interface PublicVehicle {
  id: string;
  slug: string;
  title: string;
  make: string;
  model: string;
  year: number;
  price_amount: number;
  currency: string;
  mileage: number | null;
  mileage_unit: string | null;
  transmission: string | null;
  fuel_type: string | null;
  body_type: string | null;
  condition: string | null;
  sale_status: string;
  listing_source: string;
  cover_image_url: string | null;
}

export interface PublicVehicleListResult {
  vehicles: PublicVehicle[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

const PAGE_SIZE = 12;

export async function getPublicVehicles(
  filters: PublicVehicleFilters,
): Promise<PublicVehicleListResult> {
  const supabase = await createClient();
  const page = filters.page || 1;
  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  // Build query
  let query = supabase
    .from("public_vehicles")
    .select("*, public_vehicle_images(storage_path, is_cover)", {
      count: "exact",
    })
    .eq("listing_status", "published");

  // Apply filters
  if (filters.q) {
    query = query.or(
      `title.ilike.%${filters.q}%,make.ilike.%${filters.q}%,model.ilike.%${filters.q}%`,
    );
  }

  if (filters.make) {
    query = query.eq("make", filters.make);
  }

  if (filters.body_type) {
    query = query.eq("body_type", filters.body_type);
  }

  if (filters.fuel_type) {
    query = query.eq("fuel_type", filters.fuel_type);
  }

  if (filters.transmission) {
    query = query.eq("transmission", filters.transmission);
  }

  if (filters.condition) {
    query = query.eq("condition", filters.condition);
  }

  if (filters.min_price) {
    query = query.gte("price_amount", filters.min_price);
  }

  if (filters.max_price) {
    query = query.lte("price_amount", filters.max_price);
  }

  if (filters.min_year) {
    query = query.gte("year", filters.min_year);
  }

  if (filters.max_year) {
    query = query.lte("year", filters.max_year);
  }

  // Apply sorting
  switch (filters.sort) {
    case "price_asc":
      query = query.order("price_amount", { ascending: true });
      break;
    case "price_desc":
      query = query.order("price_amount", { ascending: false });
      break;
    case "year_desc":
      query = query.order("year", { ascending: false });
      break;
    case "newest":
    default:
      query = query.order("published_at", { ascending: false });
      break;
  }

  // Apply pagination
  query = query.range(from, to);

  const { data, error, count } = await query;

  if (error) {
    console.error("Error fetching public vehicles:", error);
    return {
      vehicles: [],
      total: 0,
      page,
      pageSize: PAGE_SIZE,
      totalPages: 0,
    };
  }

  // Transform data to include cover image URL
  const vehicles: PublicVehicle[] = (data || []).map((v) => {
    const coverImage = v.public_vehicle_images?.find(
      (img: any) => img.is_cover,
    );
    const coverImagePath = coverImage?.storage_path;
    const coverImageUrl = coverImagePath
      ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/public-vehicles/${coverImagePath}`
      : null;

    return {
      id: v.id,
      slug: v.slug,
      title: v.title,
      make: v.make,
      model: v.model,
      year: v.year,
      price_amount: Number(v.price_amount),
      currency: v.currency,
      mileage: v.mileage,
      mileage_unit: v.mileage_unit,
      transmission: v.transmission,
      fuel_type: v.fuel_type,
      body_type: v.body_type,
      condition: v.condition,
      sale_status: v.sale_status,
      listing_source: v.listing_source,
      cover_image_url: coverImageUrl,
    };
  });

  const totalPages = Math.ceil((count || 0) / PAGE_SIZE);

  return {
    vehicles,
    total: count || 0,
    page,
    pageSize: PAGE_SIZE,
    totalPages,
  };
}

export async function getDistinctMakes(): Promise<string[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("public_vehicles")
    .select("make")
    .eq("listing_status", "published")
    .order("make");

  const makes = [...new Set(data?.map((v) => v.make) || [])];
  return makes.filter(Boolean);
}

export interface PublicVehicleImage {
  id: string;
  vehicle_id: string;
  storage_path: string;
  alt_text: string | null;
  display_order: number | null;
  is_cover: boolean | null;
  public_url: string;
}

export interface PublicVehicleFeature {
  id: string;
  feature_name: string;
  feature_group: string | null;
}

export interface PublicVehicleDetail {
  id: string;
  slug: string;
  listing_code: string;
  title: string;
  make: string;
  model: string;
  trim: string | null;
  year: number;
  description: string;
  body_type: string | null;
  fuel_type: string | null;
  transmission: string | null;
  engine_cc: number | null;
  drivetrain: string | null;
  mileage: number | null;
  mileage_unit: string | null;
  exterior_colour: string | null;
  interior_colour: string | null;
  seats: number | null;
  doors: number | null;
  steering_position: string | null;
  condition: string | null;
  price_amount: number;
  currency: string;
  price_negotiable: boolean | null;
  listing_source: string;
  sale_status: string;
  published_at: string | null;
  images: PublicVehicleImage[];
  features: PublicVehicleFeature[];
}

export function getPublicVehicleImageUrl(
  storagePath: string | null,
): string | null {
  if (!storagePath) return null;

  const encodedPath = storagePath
    .split("/")
    .map((part) => encodeURIComponent(part))
    .join("/");

  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/public-vehicles/${encodedPath}`;
}

export async function getPublicVehicleBySlug(
  slug: string,
): Promise<PublicVehicleDetail | null> {
  if (!slug || typeof slug !== "string") return null;

  const supabase = await createClient();

  const { data: vehicles, error: vehicleError } = await supabase
    .from("public_vehicles")
    .select("*")
    .eq("slug", slug)
    .eq("listing_status", "published")
    .limit(2);

  if (vehicleError) {
    console.error("Error fetching public vehicle:", vehicleError);
    return null;
  }

  // Guard against ambiguous duplicate slugs.
  if (!vehicles || vehicles.length !== 1) {
    return null;
  }

  const vehicle = vehicles[0];

  const [
    { data: images, error: imagesError },
    { data: features, error: featuresError },
  ] = await Promise.all([
    supabase
      .from("public_vehicle_images")
      .select("id, vehicle_id, storage_path, alt_text, display_order, is_cover")
      .eq("vehicle_id", vehicle.id)
      .order("is_cover", { ascending: false })
      .order("display_order", { ascending: true }),
    supabase
      .from("public_vehicle_features")
      .select("id, feature_name, feature_group")
      .eq("vehicle_id", vehicle.id)
      .order("feature_group", { ascending: true })
      .order("feature_name", { ascending: true }),
  ]);

  if (imagesError) {
    console.error("Error fetching public vehicle images:", imagesError);
  }

  if (featuresError) {
    console.error("Error fetching public vehicle features:", featuresError);
  }

  const publicImages: PublicVehicleImage[] = (images || [])
    .map((image) => {
      const publicUrl = getPublicVehicleImageUrl(image.storage_path);

      if (!publicUrl) return null;

      return {
        id: image.id,
        vehicle_id: image.vehicle_id,
        storage_path: image.storage_path,
        alt_text: image.alt_text,
        display_order: image.display_order,
        is_cover: image.is_cover,
        public_url: publicUrl,
      };
    })
    .filter(Boolean) as PublicVehicleImage[];

  return {
    id: vehicle.id,
    slug: vehicle.slug,
    listing_code: vehicle.listing_code,
    title: vehicle.title,
    make: vehicle.make,
    model: vehicle.model,
    trim: vehicle.trim,
    year: vehicle.year,
    description: vehicle.description,
    body_type: vehicle.body_type,
    fuel_type: vehicle.fuel_type,
    transmission: vehicle.transmission,
    engine_cc: vehicle.engine_cc,
    drivetrain: vehicle.drivetrain,
    mileage: vehicle.mileage,
    mileage_unit: vehicle.mileage_unit,
    exterior_colour: vehicle.exterior_colour,
    interior_colour: vehicle.interior_colour,
    seats: vehicle.seats,
    doors: vehicle.doors,
    steering_position: vehicle.steering_position,
    condition: vehicle.condition,
    price_amount: Number(vehicle.price_amount),
    currency: vehicle.currency?.trim() || "KES",
    price_negotiable: vehicle.price_negotiable,
    listing_source: vehicle.listing_source,
    sale_status: vehicle.sale_status,
    published_at: vehicle.published_at,
    images: publicImages,
    features: (features || []) as PublicVehicleFeature[],
  };
}
