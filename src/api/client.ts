import { RAM_API_BASE_URL } from '@/config/env'

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message)
  }
}

export async function apiClient<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(`${RAM_API_BASE_URL}${path}`, {
    ...init,
    headers: init?.headers,
  })

  if (!response.ok) {
    throw new ApiError(
      response.status,
      `Request failed: ${response.status} ${response.statusText}`,
    )
  }

  return response.json()
}
