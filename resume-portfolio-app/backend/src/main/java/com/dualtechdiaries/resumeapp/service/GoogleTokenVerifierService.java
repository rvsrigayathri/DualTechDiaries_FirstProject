package com.dualtechdiaries.resumeapp.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.Set;

/**
 * Verifies Google Identity Services ID tokens (RS256 signature via Google JWKS,
 * issuer, audience against GOOGLE_CLIENT_ID, expiry, and verified email).
 */
@Service
public class GoogleTokenVerifierService {

    private static final String GOOGLE_JWKS_URI = "https://www.googleapis.com/oauth2/v3/certs";
    private static final Set<String> VALID_ISSUERS = Set.of(
            "https://accounts.google.com",
            "accounts.google.com"
    );

    private final String googleClientId;
    private volatile JwtDecoder jwtDecoder;

    @Autowired
    public GoogleTokenVerifierService(@Value("${google.client-id:}") String googleClientId) {
        this.googleClientId = googleClientId != null ? googleClientId.trim() : "";
    }

    // Package-private constructor for unit testing with mock JwtDecoder
    GoogleTokenVerifierService(String googleClientId, JwtDecoder jwtDecoder) {
        this.googleClientId = googleClientId != null ? googleClientId.trim() : "";
        this.jwtDecoder = jwtDecoder;
    }

    public boolean isConfigured() {
        return !googleClientId.isEmpty();
    }

    public String getGoogleClientId() {
        return googleClientId;
    }

    public VerifiedGoogleUser verifyIdToken(String idToken) {
        if (!isConfigured()) {
            throw new GoogleAuthUnavailableException(
                    "Google Sign-In is currently pending GOOGLE_CLIENT_ID configuration on the server."
            );
        }
        if (idToken == null || idToken.trim().isEmpty()) {
            throw new InvalidGoogleTokenException("Google ID token is required.");
        }

        Jwt jwt;
        try {
            jwt = getOrCreateDecoder().decode(idToken.trim());
        } catch (JwtException ex) {
            throw new InvalidGoogleTokenException("Invalid or expired Google credential.");
        }

        Instant expiresAt = jwt.getExpiresAt();
        if (expiresAt == null || expiresAt.isBefore(Instant.now())) {
            throw new InvalidGoogleTokenException("Google session credential has expired.");
        }

        String issuer = jwt.getIssuer() != null ? jwt.getIssuer().toString() : jwt.getClaimAsString("iss");
        if (issuer == null || !VALID_ISSUERS.contains(issuer)) {
            throw new InvalidGoogleTokenException("Untrusted Google token issuer.");
        }

        List<String> audience = jwt.getAudience();
        if (audience == null || !audience.contains(googleClientId)) {
            throw new InvalidGoogleTokenException("Google token audience does not match this application.");
        }

        Object emailVerifiedClaim = jwt.getClaim("email_verified");
        boolean emailVerified = Boolean.TRUE.equals(emailVerifiedClaim)
                || "true".equalsIgnoreCase(String.valueOf(emailVerifiedClaim));
        if (!emailVerified) {
            throw new InvalidGoogleTokenException("Google account email is not verified.");
        }

        String email = jwt.getClaimAsString("email");
        String subject = jwt.getSubject();
        if (email == null || email.trim().isEmpty() || subject == null || subject.trim().isEmpty()) {
            throw new InvalidGoogleTokenException("Google token is missing required account identity claims.");
        }

        String normalizedEmail = email.trim().toLowerCase();
        String name = jwt.getClaimAsString("name");
        if (name == null || name.trim().isEmpty()) {
            int at = normalizedEmail.indexOf('@');
            name = at > 0 ? normalizedEmail.substring(0, at) : "ResumeCraft User";
        }

        return new VerifiedGoogleUser(subject.trim(), normalizedEmail, name.trim());
    }

    private JwtDecoder getOrCreateDecoder() {
        JwtDecoder current = this.jwtDecoder;
        if (current == null) {
            synchronized (this) {
                current = this.jwtDecoder;
                if (current == null) {
                    current = NimbusJwtDecoder.withJwkSetUri(GOOGLE_JWKS_URI).build();
                    this.jwtDecoder = current;
                }
            }
        }
        return current;
    }

    public record VerifiedGoogleUser(String subject, String email, String fullName) {
    }

    public static class GoogleAuthUnavailableException extends RuntimeException {
        public GoogleAuthUnavailableException(String message) {
            super(message);
        }
    }

    public static class InvalidGoogleTokenException extends RuntimeException {
        public InvalidGoogleTokenException(String message) {
            super(message);
        }
    }
}
