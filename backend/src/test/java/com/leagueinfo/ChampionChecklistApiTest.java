package com.leagueinfo;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ChampionChecklistApiTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void registerRejectsDuplicateEmailAndWeakPassword() throws Exception {
        String email = uniqueEmail();

        mockMvc.perform(json(post("/api/auth/register"), email, "hunter2-secure"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.email").value(email));

        mockMvc.perform(json(post("/api/auth/register"), email, "hunter2-secure"))
                .andExpect(status().isConflict());

        mockMvc.perform(json(post("/api/auth/register"), uniqueEmail(), "short"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void loginRejectsWrongPasswordAndAcceptsTheRightOne() throws Exception {
        String email = uniqueEmail();
        register(email, "hunter2-secure");

        mockMvc.perform(json(post("/api/auth/login"), email, "wrong-password"))
                .andExpect(status().isUnauthorized());

        // Emails are normalised, so a different casing still logs in.
        mockMvc.perform(json(post("/api/auth/login"), email.toUpperCase(), "hunter2-secure"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty());
    }

    @Test
    void championEndpointsRequireAValidToken() throws Exception {
        mockMvc.perform(get("/api/me/champions"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(get("/api/me/champions").header("Authorization", "Bearer not-a-jwt"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void tickingAndUntickingAChampionIsIdempotent() throws Exception {
        String token = register(uniqueEmail(), "hunter2-secure");

        mockMvc.perform(get("/api/me/champions").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isEmpty());

        // Ticking twice must not blow up on the unique constraint.
        mockMvc.perform(put("/api/me/champions/Ahri").header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());
        mockMvc.perform(put("/api/me/champions/Ahri").header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());
        mockMvc.perform(put("/api/me/champions/MonkeyKing").header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/me/champions").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0]").value("Ahri"))
                .andExpect(jsonPath("$[1]").value("MonkeyKing"));

        mockMvc.perform(delete("/api/me/champions/Ahri").header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());
        // Unticking something that was never ticked is a no-op, not a 404.
        mockMvc.perform(delete("/api/me/champions/Zed").header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/me/champions").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0]").value("MonkeyKing"));
    }

    /**
     * Browsers attach an Origin header to same-origin POST/PUT/DELETE requests too,
     * and Spring treats any request carrying one as a CORS request. Leaving the
     * origin the SPA is served from out of the allow-list made every write from the
     * browser fail with 403 while curl (which sends no Origin) worked fine.
     */
    @Test
    void writesFromAnAllowedOriginAreNotBlockedAsCors() throws Exception {
        mockMvc.perform(json(post("/api/auth/register"), uniqueEmail(), "hunter2-secure")
                        .header("Origin", "http://localhost:3000"))
                .andExpect(status().isCreated());

        mockMvc.perform(json(post("/api/auth/register"), uniqueEmail(), "hunter2-secure")
                        .header("Origin", "http://evil.example"))
                .andExpect(status().isForbidden());
    }

    @Test
    void malformedChampionIdsAreRejected() throws Exception {
        String token = register(uniqueEmail(), "hunter2-secure");

        mockMvc.perform(put("/api/me/champions/Ahri!").header("Authorization", "Bearer " + token))
                .andExpect(status().isBadRequest());
    }

    @Test
    void oneUsersSelectionIsInvisibleToAnother() throws Exception {
        String alice = register(uniqueEmail(), "hunter2-secure");
        String bob = register(uniqueEmail(), "hunter2-secure");

        mockMvc.perform(put("/api/me/champions/Jinx").header("Authorization", "Bearer " + alice))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/me/champions").header("Authorization", "Bearer " + bob))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isEmpty());

        // Bob unticking Jinx must not touch Alice's row.
        mockMvc.perform(delete("/api/me/champions/Jinx").header("Authorization", "Bearer " + bob))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/me/champions").header("Authorization", "Bearer " + alice))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0]").value("Jinx"));
    }

    private String register(String email, String password) throws Exception {
        String response = mockMvc.perform(json(post("/api/auth/register"), email, password))
                .andExpect(status().isCreated())
                .andReturn()
                .getResponse()
                .getContentAsString();

        JsonNode token = objectMapper.readTree(response).get("token");
        assertThat(token).isNotNull();
        return token.asText();
    }

    private static org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder json(
            org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder builder,
            String email,
            String password) {
        return builder
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"%s\",\"password\":\"%s\"}".formatted(email, password));
    }

    private static String uniqueEmail() {
        return "user-" + UUID.randomUUID() + "@example.com";
    }
}
