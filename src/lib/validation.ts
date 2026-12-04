export function validateEmail(email: unknown): string | null {
  if (typeof email !== "string" || email.trim().length === 0) {
    return "Email is required";
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email.trim())) {
    return "Invalid email format";
  }
  return null;
}

export function validateRole(role: unknown): string | null {
  if (role !== "super_admin" && role !== "staff_admin") {
    return "Invalid role selected";
  }
  return null;
}

export function validateRequiredString(
  value: unknown,
  fieldName: string,
): string | null {
  if (typeof value !== "string" || value.trim().length === 0) {
    return `${fieldName} is required`;
  }
  return null;
}

export function validatePrice(price: unknown): string | null {
  if (typeof price !== "string" && typeof price !== "number")
    return "Price is required";
  const num = Number(price);
  if (isNaN(num) || num < 0) return "Price must be a valid positive number";
  return null;
}

export function validateYear(year: unknown): string | null {
  if (typeof year !== "string" && typeof year !== "number")
    return "Year is required";
  const num = Number(year);
  const currentYear = new Date().getFullYear();
  if (isNaN(num) || num < 1900 || num > currentYear + 1) {
    return `Year must be between 1900 and ${currentYear + 1}`;
  }
  return null;
}

// Note: Ensure these values exactly match your database ENUM definitions
export function validateListingStatus(status: unknown): string | null {
  const validStatuses = [
    "draft",
    "pending_review",
    "approved",
    "published",
    "archived",
    "withdrawn",
  ];
  if (typeof status !== "string" || !validStatuses.includes(status)) {
    return "Invalid listing status";
  }
  return null;
}

export function validateSaleStatus(status: unknown): string | null {
  const validStatuses = ["available", "reserved", "sold"];
  if (typeof status !== "string" || !validStatuses.includes(status)) {
    return "Invalid sale status";
  }
  return null;
}
