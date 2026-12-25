package com.dualtechdiaries.resumeapp.security;

import com.dualtechdiaries.resumeapp.model.User;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class JwtServiceTest {

    @Test
    void constructor_whenSecretMissingOrTooShort_throwsIllegalStateException() {
        assertThrows(IllegalStateException.class, () -> new JwtService("", 60000L));
        assertThrows(IllegalStateException.class, () -> new JwtService("   short_secret   ", 60000L));
        assertThrows(IllegalStateException.class, () -> new JwtService("1234567890123456789012345678901", 60000L));
    }

    @Test
    void generateAndValidateToken_withStrongSecret_succeeds() {
        JwtService jwtService = new JwtService("unit_test_strong_jwt_secret_key_at_least_32_bytes_long", 604800000L);
        User user = new User("Sri", "sri@example.com", "hashed");
        user.setId(42L);

        String token = jwtService.generateToken(user);
        assertNotNull(token);
        assertEquals("sri@example.com", jwtService.extractEmail(token));
        assertEquals(42L, jwtService.extractUserId(token));
        assertTrue(jwtService.isTokenValid(token, user));
    }
}
