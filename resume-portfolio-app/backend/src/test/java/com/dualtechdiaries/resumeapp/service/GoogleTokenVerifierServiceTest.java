package com.dualtechdiaries.resumeapp.service;

import org.junit.jupiter.api.Test;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;

import java.time.Instant;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

class GoogleTokenVerifierServiceTest {

    private static final String CLIENT_ID = "test-client.apps.googleusercontent.com";

    private Jwt buildJwt(String issuer, List<String> audience, boolean emailVerified, String email, Instant expiresAt) {
        return new Jwt(
                "mock.google.token",
                Instant.now().minusSeconds(10),
                expiresAt,
                Map.of("alg", "RS256"),
                Map.of(
                        "iss", issuer,
                        "aud", audience,
                        "sub", "google-sub-123",
                        "email", email,
                        "email_verified", emailVerified,
                        "name", "Sri Gayathri"
                )
        );
    }

    @Test
    void verifyIdToken_whenClientIdUnconfigured_throwsUnavailableException() {
        GoogleTokenVerifierService service = new GoogleTokenVerifierService("", token -> null);
        assertThrows(
                GoogleTokenVerifierService.GoogleAuthUnavailableException.class,
                () -> service.verifyIdToken("some-token")
        );
    }

    @Test
    void verifyIdToken_whenAudienceMismatch_throwsInvalidTokenException() {
        JwtDecoder decoder = token -> buildJwt(
                "https://accounts.google.com",
                List.of("other-app.apps.googleusercontent.com"),
                true,
                "sri@gmail.com",
                Instant.now().plusSeconds(300)
        );
        GoogleTokenVerifierService service = new GoogleTokenVerifierService(CLIENT_ID, decoder);
        assertThrows(
                GoogleTokenVerifierService.InvalidGoogleTokenException.class,
                () -> service.verifyIdToken("token")
        );
    }

    @Test
    void verifyIdToken_whenEmailUnverified_throwsInvalidTokenException() {
        JwtDecoder decoder = token -> buildJwt(
                "https://accounts.google.com",
                List.of(CLIENT_ID),
                false,
                "sri@gmail.com",
                Instant.now().plusSeconds(300)
        );
        GoogleTokenVerifierService service = new GoogleTokenVerifierService(CLIENT_ID, decoder);
        assertThrows(
                GoogleTokenVerifierService.InvalidGoogleTokenException.class,
                () -> service.verifyIdToken("token")
        );
    }

    @Test
    void verifyIdToken_withValidClaims_returnsNormalizedGoogleUser() {
        JwtDecoder decoder = token -> buildJwt(
                "https://accounts.google.com",
                List.of(CLIENT_ID),
                true,
                "R.V.SriGayathri@Gmail.com",
                Instant.now().plusSeconds(300)
        );
        GoogleTokenVerifierService service = new GoogleTokenVerifierService(CLIENT_ID, decoder);
        GoogleTokenVerifierService.VerifiedGoogleUser verified = service.verifyIdToken("token");

        assertEquals("google-sub-123", verified.subject());
        assertEquals("r.v.srigayathri@gmail.com", verified.email());
        assertEquals("Sri Gayathri", verified.fullName());
    }
}
