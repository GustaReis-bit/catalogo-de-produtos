package br.com.catalogo;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.postgresql.PostgreSQLContainer;

import jakarta.servlet.http.Cookie;

@SpringBootTest(properties = { "catalogo.admin.username=ana", "catalogo.admin.password=senha-de-teste" })
@AutoConfigureMockMvc
@Testcontainers
class LoginTest {

    @Container
    @ServiceConnection
    static PostgreSQLContainer postgres = new PostgreSQLContainer("postgres:18-alpine");

    @Autowired
    MockMvc mvc;
    @Autowired
    AccountRepository accounts;
    @Autowired
    JdbcTemplate jdbc;
    @Autowired
    PasswordEncoder encoder;

    @Test
    void visitanteSoConsulta() throws Exception {
        mvc.perform(get("/api/products")).andExpect(status().isOk());
        mvc.perform(get("/api/products/999")).andExpect(status().isNotFound());
        mvc.perform(get("/api/session")).andExpect(jsonPath("$.username").isEmpty());

        mvc.perform(post("/api/products").with(csrf())).andExpect(status().isUnauthorized());
        mvc.perform(put("/api/products/1").with(csrf())).andExpect(status().isUnauthorized());
        mvc.perform(delete("/api/products/1").with(csrf())).andExpect(status().isUnauthorized());
        mvc.perform(multipart("/api/images").file("file", new byte[1]).with(csrf())).andExpect(status().isUnauthorized());
    }

    @Test
    void entraESai() throws Exception {
        mvc.perform(post("/api/login").with(csrf()).param("username", "ana").param("password", "errada"))
                .andExpect(status().isUnauthorized());

        Cookie session = mvc.perform(post("/api/login").with(csrf())
                        .param("username", "ana").param("password", "senha-de-teste"))
                .andExpect(status().isNoContent())
                .andReturn().getResponse().getCookie("SESSION");

        mvc.perform(get("/api/session").cookie(session)).andExpect(jsonPath("$.username").value("ana"));
        // Conectado, mas sem o token: é o que um site mal-intencionado conseguiria enviar.
        mvc.perform(delete("/api/products/999").cookie(session)).andExpect(status().isForbidden());
        mvc.perform(delete("/api/products/999").cookie(session).with(csrf())).andExpect(status().isNotFound());

        mvc.perform(post("/api/logout").cookie(session).with(csrf())).andExpect(status().isNoContent());
        // O cookie antigo não vale mais, mesmo que alguém o tenha copiado.
        mvc.perform(delete("/api/products/999").cookie(session).with(csrf())).andExpect(status().isUnauthorized());
    }

    @Test
    void limitaTentativasPorIp() throws Exception {
        for (int i = 0; i < 5; i++) {
            tryLogin("ana", "10.0.0.1", "errada", 401);
        }
        tryLogin("ana", "10.0.0.1", "senha-de-teste", 429); // nem a senha certa passa
        tryLogin("ana", "10.0.0.2", "senha-de-teste", 204); // os outros IPs seguem livres

        jdbc.update("UPDATE login_attempts SET started_at = now() - interval '16 minutes'");
        tryLogin("ana", "10.0.0.1", "senha-de-teste", 204);
        assertEquals(0, jdbc.queryForObject("SELECT count(*) FROM login_attempts", Integer.class));
    }

    private void tryLogin(String username, String ip, String password, int status) throws Exception {
        mvc.perform(post("/api/login").with(csrf()).with(request -> {
            request.setRemoteAddr(ip);
            return request;
        }).param("username", username).param("password", password)).andExpect(status().is(status));
    }

    @Test
    void trocaASenhaEEncerraAsOutrasSessoes() throws Exception {
        accounts.save(new Account("bia", encoder.encode("senha-antiga")));
        Cookie here = login("bia", "senha-antiga");
        Cookie elsewhere = login("bia", "senha-antiga");
        Cookie someoneElse = login("ana", "senha-de-teste");

        mvc.perform(changePassword("senha-antiga", "senha-novinha")).andExpect(status().isUnauthorized());
        mvc.perform(changePassword("errada", "senha-novinha").cookie(here)).andExpect(status().isUnprocessableContent());
        mvc.perform(changePassword("senha-antiga", "curta").cookie(here)).andExpect(status().isBadRequest());
        mvc.perform(changePassword("senha-antiga", "é".repeat(37)).cookie(here)).andExpect(status().isBadRequest());
        login("bia", "senha-antiga"); // nada mudou até aqui

        Cookie renewed = mvc.perform(changePassword("senha-antiga", "senha-novinha").cookie(here))
                .andExpect(status().isNoContent()).andReturn().getResponse().getCookie("SESSION");

        expectUser(renewed, "bia");
        expectUser(here, null);
        expectUser(elsewhere, null);
        expectUser(someoneElse, "ana");
        tryLogin("bia", "10.0.0.3", "senha-antiga", 401);
        tryLogin("bia", "10.0.0.3", "senha-novinha", 204);
    }

    @Test
    void trocaDeSenhaTambemTemLimite() throws Exception {
        Cookie session = login("ana", "senha-de-teste");
        for (int i = 0; i < 5; i++) {
            mvc.perform(changePassword("errada", "senha-novinha").cookie(session)).andExpect(status().isUnprocessableContent());
        }
        mvc.perform(changePassword("senha-de-teste", "senha-novinha").cookie(session)).andExpect(status().is(429));
        jdbc.update("DELETE FROM login_attempts");
    }

    private MockHttpServletRequestBuilder changePassword(String current, String next) {
        return put("/api/session/password").with(csrf()).contentType("application/json")
                .content("{\"current\":\"%s\",\"next\":\"%s\"}".formatted(current, next));
    }

    private Cookie login(String username, String password) throws Exception {
        return mvc.perform(post("/api/login").with(csrf()).param("username", username).param("password", password))
                .andExpect(status().isNoContent()).andReturn().getResponse().getCookie("SESSION");
    }

    private void expectUser(Cookie session, String username) throws Exception {
        mvc.perform(get("/api/session").cookie(session)).andExpect(jsonPath("$.username").value(username));
    }

    @Test
    void guardaSoOHashDaSenha() {
        assertFalse(accounts.findByUsername("ana").orElseThrow().getPassword().contains("senha-de-teste"));
    }
}
