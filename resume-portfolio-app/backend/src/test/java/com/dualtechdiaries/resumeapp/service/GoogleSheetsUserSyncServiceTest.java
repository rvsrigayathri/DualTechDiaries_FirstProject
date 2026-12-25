package com.dualtechdiaries.resumeapp.service;

import com.dualtechdiaries.resumeapp.model.User;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;

import java.net.http.HttpClient;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

class GoogleSheetsUserSyncServiceTest {

    @Test
    void syncUserEvent_whenUnconfigured_returnsFalseGracefully() {
        GoogleSheetsUserSyncService service = new GoogleSheetsUserSyncService(
                "1Q4g66WL0xKMg_BzLzdu0TTa_ATNmzgIcj27_9Z4wzXc",
                "Sheet1!A:F",
                "",
                "",
                new ObjectMapper(),
                HttpClient.newHttpClient()
        );
        assertFalse(service.isConfigured());
        User user = new User("Sri", "sri@example.com", "secretHashShouldNeverBeSent");
        user.setId(7L);
        assertFalse(service.syncUserEvent(user, "REGISTER"));
    }

    @Test
    void buildPayloads_includeUserDetailsAndNeverExposeSecrets() {
        GoogleSheetsUserSyncService service = new GoogleSheetsUserSyncService(
                "1Q4g66WL0xKMg_BzLzdu0TTa_ATNmzgIcj27_9Z4wzXc",
                "Sheet1!A:F",
                "https://script.google.com/macros/s/example/exec",
                "",
                new ObjectMapper(),
                HttpClient.newHttpClient()
        );
        assertTrue(service.isConfigured());

        User user = new User("Sri Gayathri", "r.v.srigayathri@gmail.com", "superSecretHash123");
        user.setId(15L);
        user.setAuthProvider("GOOGLE");

        Map<String, Object> webhookPayload = service.buildWebhookPayload(user, "GOOGLE_LOGIN", "2026-12-25T11:30:00Z");
        assertEquals("1Q4g66WL0xKMg_BzLzdu0TTa_ATNmzgIcj27_9Z4wzXc", webhookPayload.get("spreadsheetId"));
        assertEquals(15L, webhookPayload.get("userId"));
        assertEquals("Sri Gayathri", webhookPayload.get("fullName"));
        assertEquals("r.v.srigayathri@gmail.com", webhookPayload.get("email"));
        assertEquals("GOOGLE", webhookPayload.get("authProvider"));
        assertEquals("GOOGLE_LOGIN", webhookPayload.get("event"));
        assertFalse(webhookPayload.toString().contains("superSecretHash123"));

        List<Object> row = service.buildRowValues(user, "GOOGLE_LOGIN", "2026-12-25T11:30:00Z");
        assertEquals(List.of("15", "Sri Gayathri", "r.v.srigayathri@gmail.com", "GOOGLE", "GOOGLE_LOGIN", "2026-12-25T11:30:00Z"), row);
    }
}
