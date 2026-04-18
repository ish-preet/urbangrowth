package com.urbangrowth.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public final class AuthDtos {
    private AuthDtos() {
    }

    public record LoginRequest(
            @NotBlank String usernameOrEmail,
            @NotBlank String password
    ) {
    }

    public record RegisterRequest(
            @NotBlank @Size(min = 3, max = 50) String username,
            @NotBlank @Email String email,
            @NotBlank @Size(min = 8, max = 64) String password,
            @NotBlank @Size(max = 100) String fullName,
            @Size(max = 120) String organization
    ) {
    }

    public record UserProfile(
            String id,
            String username,
            String email,
            String fullName,
            String organization,
            String role
    ) {
    }

    public record AuthResponse(
            String token,
            UserProfile user
    ) {
    }
}
