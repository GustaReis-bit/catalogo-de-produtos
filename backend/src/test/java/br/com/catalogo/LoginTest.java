package br.com.catalogo;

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
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.web.servlet.MockMvc;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.postgresql.PostgreSQLContainer;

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

        MockHttpSession session = (MockHttpSession) mvc.perform(post("/api/login").with(csrf())
                        .param("username", "ana").param("password", "senha-de-teste"))
                .andExpect(status().isNoContent())
                .andReturn().getRequest().getSession(false);

        mvc.perform(get("/api/session").session(session)).andExpect(jsonPath("$.username").value("ana"));
        // Conectado, mas sem o token: é o que um site mal-intencionado conseguiria enviar.
        mvc.perform(delete("/api/products/999").session(session)).andExpect(status().isForbidden());
        mvc.perform(delete("/api/products/999").session(session).with(csrf())).andExpect(status().isNotFound());

        mvc.perform(post("/api/logout").session(session).with(csrf())).andExpect(status().isNoContent());
        mvc.perform(delete("/api/products/999").with(csrf())).andExpect(status().isUnauthorized());
    }

    @Test
    void guardaSoOHashDaSenha() {
        assertFalse(accounts.findByUsername("ana").orElseThrow().getPassword().contains("senha-de-teste"));
    }
}
