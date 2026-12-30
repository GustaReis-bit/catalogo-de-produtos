package br.com.catalogo;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.postgresql.PostgreSQLContainer;

import com.jayway.jsonpath.JsonPath;

@SpringBootTest
@AutoConfigureMockMvc
@Testcontainers
@WithMockUser
class ProductControllerTest {

    @Container
    @ServiceConnection
    static PostgreSQLContainer postgres = new PostgreSQLContainer("postgres:18-alpine");

    @Autowired
    MockMvc mvc;

    private static String body(String name, String price, String extra) {
        return """
                {"name":"%s","description":"Descrição do produto","price":%s,
                 "category":"Home & Garden","image":"","stock":0%s}""".formatted(name, price, extra);
    }

    @Test
    void criaEditaEExclui() throws Exception {
        String created = mvc.perform(post("/api/products").with(csrf()).contentType(MediaType.APPLICATION_JSON)
                        .content(body("Vaso", "19.90", ",\"rating\":4.5,\"createdAt\":\"2020-01-01T00:00:00Z\"")))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isString())
                .andExpect(jsonPath("$.createdAt").isString())
                .andReturn().getResponse().getContentAsString();
        String url = "/api/products/" + JsonPath.<String>read(created, "$.id");

        mvc.perform(put(url).with(csrf()).contentType(MediaType.APPLICATION_JSON).content(body("Vaso novo", "25", "")))
                .andExpect(status().isOk());

        mvc.perform(get(url))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Vaso novo"))
                .andExpect(jsonPath("$.price").value(25.0))
                .andExpect(jsonPath("$.rating").value(4.5));

        mvc.perform(delete(url).with(csrf())).andExpect(status().isNoContent());
        mvc.perform(get(url)).andExpect(status().isNotFound());
        mvc.perform(delete(url).with(csrf())).andExpect(status().isNotFound());
    }

    @Test
    void recusaDadosInvalidos() throws Exception {
        for (String invalid : new String[] {
                body("ab", "10", ""), body("Vaso", "0", ""), body("Vaso", "1.999", ""),
                body("Vaso", "10", "").replace("Home & Garden", "Outra"),
                body("Vaso", "10", "").replace("\"stock\":0", "\"stock\":-1") }) {
            mvc.perform(post("/api/products").with(csrf()).contentType(MediaType.APPLICATION_JSON).content(invalid))
                    .andExpect(status().isBadRequest());
        }
    }
}
