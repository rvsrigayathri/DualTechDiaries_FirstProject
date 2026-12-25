package com.dualtechdiaries.resumeapp.controller;

import com.dualtechdiaries.resumeapp.model.User;
import com.dualtechdiaries.resumeapp.repository.UserRepository;
import com.dualtechdiaries.resumeapp.service.GoogleSheetsUserSyncService;
import com.dualtechdiaries.resumeapp.service.GoogleTokenVerifierService;
import com.dualtechdiaries.resumeapp.service.PasswordResetEmailService;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class AuthControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @MockitoBean
    private PasswordResetEmailService passwordResetEmailService;

    @MockitoBean
    private GoogleTokenVerifierService googleTokenVerifierService;

    @MockitoBean
    private GoogleSheetsUserSyncService googleSheetsUserSyncService;

    private final ObjectMapper objectMapper = new ObjectMapper();

    @BeforeEach
    void setUp() {
        userRepository.deleteAll();
    }

    @Test
    void register_withValidData_createsUserAndReturnsJwtToken() throws Exception {
        String payload = """
            {
              "fullName": "Alice Johnson",
              "email": "alice@example.com",
              "password": "Password123!",
              "confirmPassword": "Password123!"
            }
            """;

        MvcResult result = mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(payload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("success"))
                .andExpect(jsonPath("$.token").isString())
                .andExpect(jsonPath("$.user.email").value("alice@example.com"))
                .andExpect(jsonPath("$.user.fullName").value("Alice Johnson"))
                .andExpect(jsonPath("$.user.passwordHash").doesNotExist()) // Never expose password hash!
                .andReturn();

        JsonNode json = objectMapper.readTree(result.getResponse().getContentAsString());
        assertNotNull(json.get("token").asText());
        assertTrue(userRepository.existsByEmail("alice@example.com"));
    }

    @Test
    void register_withDuplicateEmail_rejectsWithConflictStatus() throws Exception {
        String payload = """
            {
              "fullName": "Alice Johnson",
              "email": "alice@example.com",
              "password": "Password123!"
            }
            """;

        // First registration
        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(payload))
                .andExpect(status().isCreated());

        // Duplicate registration attempt
        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(payload))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value("error"))
                .andExpect(jsonPath("$.message").value("An account with this email address already exists."));
    }

    @Test
    void register_withWeakPassword_rejectsWithBadRequest() throws Exception {
        String payload = """
            {
              "fullName": "Shorty",
              "email": "short@example.com",
              "password": "123"
            }
            """;

        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(payload))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value("error"))
                .andExpect(jsonPath("$.message").value("Password must be at least 6 characters long."));
    }

    @Test
    void login_withValidCredentials_returnsTokenAndUser() throws Exception {
        // Register user first
        String regPayload = """
            {
              "fullName": "Bob Smith",
              "email": "bob@example.com",
              "password": "SecretPassword123"
            }
            """;
        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(regPayload))
                .andExpect(status().isCreated());

        // Login
        String loginPayload = """
            {
              "email": "bob@example.com",
              "password": "SecretPassword123"
            }
            """;
        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(loginPayload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("success"))
                .andExpect(jsonPath("$.token").isString())
                .andExpect(jsonPath("$.user.email").value("bob@example.com"))
                .andExpect(jsonPath("$.user.fullName").value("Bob Smith"));
    }

    @Test
    void login_withIncorrectPassword_returnsUnauthorized() throws Exception {
        String regPayload = """
            {
              "fullName": "Bob Smith",
              "email": "bob@example.com",
              "password": "CorrectPassword123"
            }
            """;
        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(regPayload))
                .andExpect(status().isCreated());

        String loginPayload = """
            {
              "email": "bob@example.com",
              "password": "WrongPassword999"
            }
            """;
        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(loginPayload))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value("error"))
                .andExpect(jsonPath("$.message").value("Invalid email or password."));
    }

    @Test
    void getCurrentUser_withJwtToken_returnsUserData() throws Exception {
        String regPayload = """
            {
              "fullName": "Carol Danvers",
              "email": "carol@example.com",
              "password": "SuperSecretPassword"
            }
            """;
        MvcResult regResult = mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(regPayload))
                .andExpect(status().isCreated())
                .andReturn();

        String token = objectMapper.readTree(regResult.getResponse().getContentAsString()).get("token").asText();

        // Call /api/auth/me with Bearer token
        mockMvc.perform(get("/api/auth/me")
                .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("success"))
                .andExpect(jsonPath("$.user.email").value("carol@example.com"))
                .andExpect(jsonPath("$.user.fullName").value("Carol Danvers"));
    }

    @Test
    void getCurrentUser_withInvalidOrMissingToken_returnsUnauthorized() throws Exception {
        mockMvc.perform(get("/api/auth/me"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value("unauthorized"));

        mockMvc.perform(get("/api/auth/me")
                .header("Authorization", "Bearer invalid.jwt.token"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value("unauthorized"));
    }

    @Test
    void forgotPassword_doesNotExposeToken_hashesStoredToken_andResetFlowWorks() throws Exception {
        when(passwordResetEmailService.sendPasswordResetEmail(anyString(), anyString(), anyString())).thenReturn(true);

        // 1. Register user
        String regPayload = """
            {
              "fullName": "David Miller",
              "email": "david@example.com",
              "password": "OldPassword123"
            }
            """;
        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(regPayload))
                .andExpect(status().isCreated());

        // 2. Request forgot password for existing email (must NOT expose resetToken)
        String forgotPayload = """
            {
              "email": "david@example.com"
            }
            """;
        MvcResult knownResult = mockMvc.perform(post("/api/auth/forgot-password")
                .contentType(MediaType.APPLICATION_JSON)
                .content(forgotPayload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("success"))
                .andExpect(jsonPath("$.resetToken").doesNotExist())
                .andExpect(jsonPath("$.emailServiceStatus").doesNotExist())
                .andReturn();

        // Non-existent email returns identical response body (anti-enumeration)
        MvcResult unknownResult = mockMvc.perform(post("/api/auth/forgot-password")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"missing@example.com\"}"))
                .andExpect(status().isOk())
                .andReturn();
        assertEquals(knownResult.getResponse().getContentAsString(), unknownResult.getResponse().getContentAsString());

        // Capture raw token dispatched via email service and verify DB stores SHA-256 hash only
        ArgumentCaptor<String> tokenCaptor = ArgumentCaptor.forClass(String.class);
        verify(passwordResetEmailService, times(1))
                .sendPasswordResetEmail(eq("david@example.com"), eq("David Miller"), tokenCaptor.capture());
        String rawEmailedToken = tokenCaptor.getValue();
        assertNotNull(rawEmailedToken);

        User updatedUser = userRepository.findByEmail("david@example.com").orElseThrow();
        assertNotEquals(rawEmailedToken, updatedUser.getResetToken(), "Raw token must never be stored directly in DB");
        assertEquals(AuthController.hashResetToken(rawEmailedToken), updatedUser.getResetToken());

        // 3. Reset password using emailed raw token
        String resetPayload = String.format("""
            {
              "token": "%s",
              "newPassword": "BrandNewPassword123",
              "confirmPassword": "BrandNewPassword123"
            }
            """, rawEmailedToken);

        mockMvc.perform(post("/api/auth/reset-password")
                .contentType(MediaType.APPLICATION_JSON)
                .content(resetPayload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("success"));

        // Reusing the token fails
        mockMvc.perform(post("/api/auth/reset-password")
                .contentType(MediaType.APPLICATION_JSON)
                .content(resetPayload))
                .andExpect(status().isBadRequest());

        // 4. Verify login succeeds with the NEW password
        String newLoginPayload = """
            {
              "email": "david@example.com",
              "password": "BrandNewPassword123"
            }
            """;
        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(newLoginPayload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("success"));
    }

    @Test
    void corsPolicy_allowsTrustedOrigin_andRejectsUntrustedVercelDomain() throws Exception {
        mockMvc.perform(options("/api/health")
                .header("Origin", "https://frontend-rose-pi-53.vercel.app")
                .header("Access-Control-Request-Method", "GET"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "https://frontend-rose-pi-53.vercel.app"));

        mockMvc.perform(options("/api/health")
                .header("Origin", "https://evil-phish.vercel.app")
                .header("Access-Control-Request-Method", "GET"))
                .andExpect(status().isForbidden())
                .andExpect(header().doesNotExist("Access-Control-Allow-Origin"));
    }

    @Test
    void googleLogin_createsNewUserAndLinksExistingLocalUser() throws Exception {
        when(googleTokenVerifierService.isConfigured()).thenReturn(true);
        when(googleTokenVerifierService.getGoogleClientId()).thenReturn("public-client-id.apps.googleusercontent.com");

        mockMvc.perform(get("/api/auth/google/config"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.configured").value(true))
                .andExpect(jsonPath("$.clientId").value("public-client-id.apps.googleusercontent.com"));

        // 1. First-time Google login creates a user and issues ResumeCraft JWT
        when(googleTokenVerifierService.verifyIdToken("valid-google-token-new"))
                .thenReturn(new GoogleTokenVerifierService.VerifiedGoogleUser(
                        "sub-001", "student@shanmugha.edu.in", "Student One"));

        mockMvc.perform(post("/api/auth/google")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"idToken\":\"valid-google-token-new\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("success"))
                .andExpect(jsonPath("$.token").isString())
                .andExpect(jsonPath("$.user.email").value("student@shanmugha.edu.in"))
                .andExpect(jsonPath("$.user.passwordHash").doesNotExist());

        User googleUser = userRepository.findByEmailIgnoreCase("student@shanmugha.edu.in").orElseThrow();
        assertEquals("GOOGLE", googleUser.getAuthProvider());
        assertEquals("sub-001", googleUser.getGoogleSubject());

        // 2. Existing local password user signing in with Google keeps same account ID
        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"fullName":"Sri","email":"sri.local@example.com","password":"Password123!"}
                    """))
                .andExpect(status().isCreated());
        Long originalId = userRepository.findByEmailIgnoreCase("sri.local@example.com").orElseThrow().getId();

        when(googleTokenVerifierService.verifyIdToken("valid-google-token-existing"))
                .thenReturn(new GoogleTokenVerifierService.VerifiedGoogleUser(
                        "sub-002", "sri.local@example.com", "Sri"));

        mockMvc.perform(post("/api/auth/google")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"idToken\":\"valid-google-token-existing\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.user.id").value(originalId))
                .andExpect(jsonPath("$.token").isString());

        assertEquals("LOCAL_AND_GOOGLE",
                userRepository.findById(originalId).orElseThrow().getAuthProvider());

        // 3. Invalid Google credential returns 401
        when(googleTokenVerifierService.verifyIdToken("bad-token"))
                .thenThrow(new GoogleTokenVerifierService.InvalidGoogleTokenException("Invalid or expired Google credential."));
        mockMvc.perform(post("/api/auth/google")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"idToken\":\"bad-token\"}"))
                .andExpect(status().isUnauthorized());

        // 4. Unconfigured Google Client ID returns 503
        when(googleTokenVerifierService.verifyIdToken("unconfigured"))
                .thenThrow(new GoogleTokenVerifierService.GoogleAuthUnavailableException("Pending config"));
        mockMvc.perform(post("/api/auth/google")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"idToken\":\"unconfigured\"}"))
                .andExpect(status().isServiceUnavailable())
                .andExpect(jsonPath("$.code").value("GOOGLE_AUTH_UNCONFIGURED"));
    }

    @Test
    void h2Console_isNotPubliclyPermittedWhenDisabled() throws Exception {
        mockMvc.perform(get("/h2-console"))
                .andExpect(status().isUnauthorized())
                .andExpect(header().string("X-Frame-Options", "DENY"));
    }
}
