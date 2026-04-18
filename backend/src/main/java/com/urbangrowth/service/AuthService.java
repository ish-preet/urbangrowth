package com.urbangrowth.service;

import com.urbangrowth.dto.AuthDtos;
import com.urbangrowth.model.User;
import com.urbangrowth.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthDtos.AuthResponse login(AuthDtos.LoginRequest request) {
        User user = findByIdentifier(request.usernameOrEmail());
        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new IllegalArgumentException("Invalid username/email or password.");
        }
        return buildAuthResponse(user);
    }

    public AuthDtos.AuthResponse register(AuthDtos.RegisterRequest request) {
        if (userRepository.existsByUsernameIgnoreCase(request.username())) {
            throw new IllegalArgumentException("Username is already in use.");
        }
        if (userRepository.existsByEmailIgnoreCase(request.email())) {
            throw new IllegalArgumentException("Email is already in use.");
        }

        User user = User.builder()
                .username(request.username().trim())
                .email(request.email().trim().toLowerCase())
                .passwordHash(passwordEncoder.encode(request.password()))
                .fullName(request.fullName().trim())
                .organization(request.organization() == null ? null : request.organization().trim())
                .role("INVESTOR")
                .build();

        return buildAuthResponse(userRepository.save(user));
    }

    public AuthDtos.UserProfile me(String username) {
        return toProfile(findByIdentifier(username));
    }

    public User requireDomainUser(String username) {
        return findByIdentifier(username);
    }

    private AuthDtos.AuthResponse buildAuthResponse(User user) {
        return new AuthDtos.AuthResponse(jwtService.generateToken(user), toProfile(user));
    }

    private AuthDtos.UserProfile toProfile(User user) {
        return new AuthDtos.UserProfile(
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getFullName(),
                user.getOrganization(),
                user.getRole()
        );
    }

    private User findByIdentifier(String identifier) {
        return userRepository.findByUsernameIgnoreCase(identifier)
                .or(() -> userRepository.findByEmailIgnoreCase(identifier))
                .orElseThrow(() -> new IllegalArgumentException("User not found."));
    }
}
