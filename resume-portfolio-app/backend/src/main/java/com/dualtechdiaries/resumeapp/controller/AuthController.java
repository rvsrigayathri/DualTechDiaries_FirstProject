package com.dualtechdiaries.resumeapp.controller;

import com.dualtechdiaries.resumeapp.model.User;
import com.dualtechdiaries.resumeapp.repository.UserRepository;
import com.dualtechdiaries.resumeapp.security.JwtService;
import com.dualtechdiaries.resumeapp.service.GoogleSheetsUserSyncService;
import com.dualtechdiaries.resumeapp.service.GoogleTokenVerifierService;
import com.dualtechdiaries.resumeapp.service.PasswordResetEmailService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.HashMap;
import java.util.HexFormat;
import java.util.Map;
import java.util.Optional;
import java.util.regex.Pattern;

/**
 * Controller for user authentication, registration, session check, and password recovery.
 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final GoogleTokenVerifierService googleTokenVerifierService;
    private final GoogleSheetsUserSyncService googleSheetsUserSyncService;
    private final PasswordResetEmailService passwordResetEmailService;
    private final long resetTokenTtlMinutes;

    private static final SecureRandom SECURE_RANDOM = new SecureRandom();
    private static final Pattern EMAIL_PATTERN = Pattern.compile("^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$");

    public AuthController(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            GoogleTokenVerifierService googleTokenVerifierService,
            GoogleSheetsUserSyncService googleSheetsUserSyncService,
            PasswordResetEmailService passwordResetEmailService,
            @Value("${app.password-reset.ttl-minutes:30}") long resetTokenTtlMinutes) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.googleTokenVerifierService = googleTokenVerifierService;
        this.googleSheetsUserSyncService = googleSheetsUserSyncService;
        this.passwordResetEmailService = passwordResetEmailService;
        this.resetTokenTtlMinutes = resetTokenTtlMinutes;
    }

    private String generateSecureResetToken() {
        byte[] bytes = new byte[32];
        SECURE_RANDOM.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    public static String hashResetToken(String rawToken) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hashed = digest.digest(rawToken.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hashed);
        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException("SHA-256 algorithm unavailable", ex);
        }
    }

    public static class RegisterRequest {
        public String fullName;
        public String email;
        public String password;
        public String confirmPassword;
    }

    public static class LoginRequest {
        public String email;
        public String password;
    }

    public static class ForgotPasswordRequest {
        public String email;
    }

    public static class ResetPasswordRequest {
        public String token;
        public String newPassword;
        public String confirmPassword;
    }

    public static class GoogleAuthRequest {
        public String idToken;
        public String credential;
    }

    /**
     * POST /api/auth/register
     */
    @PostMapping("/register")
    public ResponseEntity<Map<String, Object>> register(@RequestBody RegisterRequest req) {
        Map<String, Object> resp = new HashMap<>();

        if (req.fullName == null || req.fullName.trim().isEmpty()) {
            resp.put("status", "error");
            resp.put("message", "Full name is required.");
            return ResponseEntity.badRequest().body(resp);
        }

        if (req.email == null || !EMAIL_PATTERN.matcher(req.email.trim()).matches()) {
            resp.put("status", "error");
            resp.put("message", "Please enter a valid email address.");
            return ResponseEntity.badRequest().body(resp);
        }

        String email = req.email.trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(email)) {
            resp.put("status", "error");
            resp.put("message", "An account with this email address already exists.");
            return ResponseEntity.status(HttpStatus.CONFLICT).body(resp);
        }

        if (req.password == null || req.password.trim().length() < 6) {
            resp.put("status", "error");
            resp.put("message", "Password must be at least 6 characters long.");
            return ResponseEntity.badRequest().body(resp);
        }

        if (req.confirmPassword != null && !req.password.equals(req.confirmPassword)) {
            resp.put("status", "error");
            resp.put("message", "Passwords do not match.");
            return ResponseEntity.badRequest().body(resp);
        }

        // Hash password with BCrypt
        String hashedPassword = passwordEncoder.encode(req.password);
        User user = new User(req.fullName.trim(), email, hashedPassword);
        User saved = userRepository.save(user);

        // Generate JWT token & sync to Google Sheets asynchronously
        String token = jwtService.generateToken(saved);
        googleSheetsUserSyncService.syncUserEventAsync(saved, "REGISTER");

        Map<String, Object> userData = new HashMap<>();
        userData.put("id", saved.getId());
        userData.put("fullName", saved.getFullName());
        userData.put("email", saved.getEmail());

        resp.put("status", "success");
        resp.put("message", "Account created successfully.");
        resp.put("token", token);
        resp.put("user", userData);

        return ResponseEntity.status(HttpStatus.CREATED).body(resp);
    }

    /**
     * POST /api/auth/login
     */
    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(@RequestBody LoginRequest req) {
        Map<String, Object> resp = new HashMap<>();

        if (req.email == null || req.email.trim().isEmpty() || req.password == null || req.password.isEmpty()) {
            resp.put("status", "error");
            resp.put("message", "Email and password are required.");
            return ResponseEntity.badRequest().body(resp);
        }

        String email = req.email.trim().toLowerCase();
        Optional<User> userOpt = userRepository.findByEmailIgnoreCase(email);

        if (userOpt.isEmpty() || !passwordEncoder.matches(req.password, userOpt.get().getPasswordHash())) {
            resp.put("status", "error");
            resp.put("message", "Invalid email or password.");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(resp);
        }

        User user = userOpt.get();
        String token = jwtService.generateToken(user);
        googleSheetsUserSyncService.syncUserEventAsync(user, "LOGIN");

        Map<String, Object> userData = new HashMap<>();
        userData.put("id", user.getId());
        userData.put("fullName", user.getFullName());
        userData.put("email", user.getEmail());

        resp.put("status", "success");
        resp.put("token", token);
        resp.put("user", userData);

        return ResponseEntity.ok(resp);
    }

    /**
     * GET /api/auth/google/config - Returns public Google Identity Services configuration status.
     */
    @GetMapping("/google/config")
    public ResponseEntity<Map<String, Object>> getGoogleAuthConfig() {
        Map<String, Object> resp = new HashMap<>();
        boolean configured = googleTokenVerifierService.isConfigured();
        resp.put("configured", configured);
        resp.put("clientId", configured ? googleTokenVerifierService.getGoogleClientId() : null);
        return ResponseEntity.ok(resp);
    }

    /**
     * POST /api/auth/google - Authenticates or registers a user via verified Google ID Token.
     */
    @PostMapping("/google")
    public ResponseEntity<Map<String, Object>> loginWithGoogle(@RequestBody GoogleAuthRequest req) {
        Map<String, Object> resp = new HashMap<>();
        String rawCredential = (req != null && req.idToken != null && !req.idToken.isBlank())
                ? req.idToken
                : (req != null ? req.credential : null);

        GoogleTokenVerifierService.VerifiedGoogleUser googleUser;
        try {
            googleUser = googleTokenVerifierService.verifyIdToken(rawCredential);
        } catch (GoogleTokenVerifierService.GoogleAuthUnavailableException ex) {
            resp.put("status", "error");
            resp.put("code", "GOOGLE_AUTH_UNCONFIGURED");
            resp.put("message", ex.getMessage());
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(resp);
        } catch (GoogleTokenVerifierService.InvalidGoogleTokenException ex) {
            resp.put("status", "error");
            resp.put("message", ex.getMessage());
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(resp);
        }

        User user = userRepository.findByEmailIgnoreCase(googleUser.email()).orElse(null);
        boolean isNewGoogleUser = (user == null);
        if (isNewGoogleUser) {
            // New user via Google: create account with unguessable random BCrypt placeholder
            String unguessableHash = passwordEncoder.encode(generateSecureResetToken() + generateSecureResetToken());
            user = new User(googleUser.fullName(), googleUser.email(), unguessableHash);
            user.setAuthProvider("GOOGLE");
            user.setGoogleSubject(googleUser.subject());
            user = userRepository.save(user);
        } else {
            boolean changed = false;
            if (user.getGoogleSubject() == null || !user.getGoogleSubject().equals(googleUser.subject())) {
                user.setGoogleSubject(googleUser.subject());
                changed = true;
            }
            if ("LOCAL".equalsIgnoreCase(user.getAuthProvider()) || user.getAuthProvider() == null) {
                user.setAuthProvider("LOCAL_AND_GOOGLE");
                changed = true;
            }
            if ((user.getFullName() == null || user.getFullName().isBlank()) && !googleUser.fullName().isBlank()) {
                user.setFullName(googleUser.fullName());
                changed = true;
            }
            if (changed) {
                user = userRepository.save(user);
            }
        }

        String jwt = jwtService.generateToken(user);
        googleSheetsUserSyncService.syncUserEventAsync(user, isNewGoogleUser ? "GOOGLE_REGISTER" : "GOOGLE_LOGIN");

        Map<String, Object> userData = new HashMap<>();
        userData.put("id", user.getId());
        userData.put("fullName", user.getFullName());
        userData.put("email", user.getEmail());

        resp.put("status", "success");
        resp.put("token", jwt);
        resp.put("user", userData);

        return ResponseEntity.ok(resp);
    }

    /**
     * GET /api/auth/me - Returns authenticated user details from SecurityContext
     */
    @GetMapping("/me")
    public ResponseEntity<Map<String, Object>> getCurrentUser(Authentication authentication) {
        Map<String, Object> resp = new HashMap<>();
        if (authentication == null || !(authentication.getPrincipal() instanceof User user)) {
            resp.put("status", "unauthorized");
            resp.put("message", "No authenticated session found.");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(resp);
        }

        Map<String, Object> userData = new HashMap<>();
        userData.put("id", user.getId());
        userData.put("fullName", user.getFullName());
        userData.put("email", user.getEmail());

        resp.put("status", "success");
        resp.put("user", userData);
        return ResponseEntity.ok(resp);
    }

    /**
     * POST /api/auth/forgot-password
     */
    @PostMapping("/forgot-password")
    public ResponseEntity<Map<String, Object>> forgotPassword(@RequestBody ForgotPasswordRequest req) {
        Map<String, Object> resp = new HashMap<>();

        if (req.email == null || req.email.trim().isEmpty()) {
            resp.put("status", "error");
            resp.put("message", "Please enter your email address.");
            return ResponseEntity.badRequest().body(resp);
        }

        String email = req.email.trim().toLowerCase();
        Optional<User> userOpt = userRepository.findByEmailIgnoreCase(email);

        if (userOpt.isPresent()) {
            User user = userOpt.get();
            String rawToken = generateSecureResetToken();
            user.setResetToken(hashResetToken(rawToken));
            user.setResetTokenExpiry(LocalDateTime.now().plusMinutes(resetTokenTtlMinutes));
            userRepository.save(user);

            passwordResetEmailService.sendPasswordResetEmail(user.getEmail(), user.getFullName(), rawToken);
        }

        // Identical generic response for registered and unregistered emails (never expose reset tokens)
        resp.put("status", "success");
        resp.put("message", "If an account exists with this email, password reset instructions have been sent.");
        return ResponseEntity.ok(resp);
    }

    /**
     * POST /api/auth/reset-password
     */
    @PostMapping("/reset-password")
    public ResponseEntity<Map<String, Object>> resetPassword(@RequestBody ResetPasswordRequest req) {
        Map<String, Object> resp = new HashMap<>();

        if (req.token == null || req.token.trim().isEmpty()) {
            resp.put("status", "error");
            resp.put("message", "Reset token is required.");
            return ResponseEntity.badRequest().body(resp);
        }

        if (req.newPassword == null || req.newPassword.trim().length() < 6) {
            resp.put("status", "error");
            resp.put("message", "New password must be at least 6 characters long.");
            return ResponseEntity.badRequest().body(resp);
        }

        if (req.confirmPassword != null && !req.newPassword.equals(req.confirmPassword)) {
            resp.put("status", "error");
            resp.put("message", "Passwords do not match.");
            return ResponseEntity.badRequest().body(resp);
        }

        String tokenHash = hashResetToken(req.token.trim());
        Optional<User> userOpt = userRepository.findByResetToken(tokenHash);
        if (userOpt.isEmpty()) {
            resp.put("status", "error");
            resp.put("message", "Invalid or expired password reset token.");
            return ResponseEntity.badRequest().body(resp);
        }

        User user = userOpt.get();
        if (user.getResetTokenExpiry() == null || user.getResetTokenExpiry().isBefore(LocalDateTime.now())) {
            resp.put("status", "error");
            resp.put("message", "Password reset token has expired. Please request a new one.");
            return ResponseEntity.badRequest().body(resp);
        }

        // Update password without altering characters so login matches identically
        user.setPasswordHash(passwordEncoder.encode(req.newPassword));
        user.setResetToken(null);
        user.setResetTokenExpiry(null);
        userRepository.save(user);

        resp.put("status", "success");
        resp.put("message", "Your password has been successfully reset. You can now log in with your new password.");
        return ResponseEntity.ok(resp);
    }
}
