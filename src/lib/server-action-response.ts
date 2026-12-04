export type ServerActionResponse<T = null> = {
  success: boolean;
  data?: T;
  error?: string;
};

export const successResponse = <T>(data: T): ServerActionResponse<T> => ({
  success: true,
  data,
});

// Make this generic so it matches the expected return type of any Server Action
export const errorResponse = <T = null>(
  error: string,
): ServerActionResponse<T> => ({
  success: false,
  error,
});

export const unauthorizedResponse = <T = null>(): ServerActionResponse<T> => ({
  success: false,
  error: "You are not authorized to perform this action",
});
