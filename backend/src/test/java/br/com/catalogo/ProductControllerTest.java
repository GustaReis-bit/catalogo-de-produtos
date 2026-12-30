package br.com.catalogo;

import static org.hamcrest.Matchers.contains;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.net.URI;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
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
    @Autowired
    JdbcTemplate jdbc;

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

    @Test
    void buscaFiltraOrdenaEPagina() throws Exception {
        jdbc.update("""
                INSERT INTO products (name, description, price, category, image, stock, created_at) VALUES
                ('Café em grãos', 'Torra média', 40, 'Food', '', 5, '2026-01-01Z'),
                ('Caneca',        'Para o CAFÉ', 25, 'Home & Garden', '', 0, '2026-01-02Z'),
                ('Chá verde',     'Desconto de 100%', 15, 'Food', '', 9, '2026-01-03Z'),
                ('Chá preto',     'Folhas soltas', 15, 'Food', '', 9, '2026-01-03Z')""");
        try {
            finds("", 4, "Chá preto", "Chá verde", "Caneca", "Café em grãos");
            finds("text=cafe", 2, "Caneca", "Café em grãos");
            finds("text=100%", 1, "Chá verde"); // % é texto comum, não curinga
            finds("text=cafe&category=Food", 1, "Café em grãos");
            finds("minPrice=20&maxPrice=30", 1, "Caneca");
            finds("inStock=true&order=PRICIEST", 3, "Café em grãos", "Chá preto", "Chá verde");
            finds("order=CHEAPEST&size=1&page=0", 4, "Chá preto");
            finds("order=CHEAPEST&size=1&page=1", 4, "Chá verde");
            mvc.perform(get("/api/products?page=9")).andExpect(jsonPath("$.items").isEmpty()).andExpect(jsonPath("$.total").value(4));
            mvc.perform(get("/api/products/totals")).andExpect(jsonPath("$.Food").value(3))
                    .andExpect(jsonPath("$.Toys").doesNotExist());

            for (String invalid : new String[] { "size=49", "size=0", "page=-1", "order=OUTRA", "minPrice=1e99999999" }) {
                mvc.perform(get("/api/products?" + invalid)).andExpect(status().isBadRequest());
            }
        } finally {
            jdbc.update("DELETE FROM products");
        }
    }

    private void finds(String query, int total, String... names) throws Exception {
        mvc.perform(get(URI.create("/api/products?" + query.replace("%", "%25"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.total").value(total))
                .andExpect(jsonPath("$.items[*].name").value(contains(names)));
    }
}
