import { apiClient } from "./client";
import { AuthResponseDto, LoginRequestDto, RegisterRequestDto, UserDto } from "@disaster-platform/shared-types";

export async function loginRequest(payload: LoginRequestDto): Promise<AuthResponseDto> {
  const { data } = await apiClient.post<AuthResponseDto>("/auth/login", payload);
  return data;
}

export async function registerRequest(payload: RegisterRequestDto): Promise<AuthResponseDto> {
  const { data } = await apiClient.post<AuthResponseDto>("/auth/register", payload);
  return data;
}

export async function fetchCurrentUser(): Promise<UserDto> {
  const { data } = await apiClient.get<UserDto>("/auth/me");
  return data;
}
