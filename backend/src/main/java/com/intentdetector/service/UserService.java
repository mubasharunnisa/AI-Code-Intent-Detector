package com.intentdetector.service;

import com.intentdetector.dto.AuthResponse;
import com.intentdetector.dto.LoginRequest;
import com.intentdetector.dto.RegisterRequest;
import com.intentdetector.entity.User;
import com.intentdetector.repository.UserRepository;
import com.intentdetector.security.JwtUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Locale;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private JwtUtils jwtUtils;

    public User register(RegisterRequest request) {
        if (userRepository.existsByUsername(request.username())) {
            throw new IllegalArgumentException("Username is already taken");
        }

        // Handle role setting, default to USER if not specified or invalid
        String role = "USER";
        if (request.role() != null && !request.role().trim().isEmpty()) {
            String requestedRole = request.role().trim().toUpperCase(Locale.ROOT);
            if (requestedRole.equals("ADMIN")) {
                role = "ADMIN";
            }
        }

        User user = new User(
                request.username(),
                passwordEncoder.encode(request.password()),
                role
        );

        return userRepository.save(user);
    }

    public AuthResponse login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.username(), request.password())
        );

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = jwtUtils.generateToken(request.username());

        User user = userRepository.findByUsername(request.username())
                .orElseThrow(() -> new IllegalArgumentException("User not found after successful authentication"));

        return new AuthResponse(jwt, user.getUsername(), user.getRole());
    }
}
