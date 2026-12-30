package br.com.catalogo;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockMultipartFile;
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
class ImageControllerTest {

    private static final byte[] PNG = { (byte) 0x89, 'P', 'N', 'G', '\r', '\n', 0x1A, '\n', 1, 2, 3, 4 };

    @Container
    @ServiceConnection
    static PostgreSQLContainer postgres = new PostgreSQLContainer("postgres:18-alpine");

    @Autowired
    MockMvc mvc;
    @Autowired
    JdbcTemplate jdbc;

    private String upload() throws Exception {
        // Nome e tipo errados de propósito: quem decide é o conteúdo.
        String body = mvc.perform(multipart("/api/images")
                        .file(new MockMultipartFile("file", "foto.txt", "text/plain", PNG)).with(csrf()))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return JsonPath.read(body, "$.url");
    }

    @Test
    void guardaEDevolveAFoto() throws Exception {
        mvc.perform(get(upload()))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.IMAGE_PNG))
                .andExpect(content().bytes(PNG));
        mvc.perform(get("/api/images/00000000-0000-0000-0000-000000000000")).andExpect(status().isNotFound());
    }

    @Test
    void recusaArquivoQueNaoEImagem() throws Exception {
        for (String fake : new String[] { "", "<svg onload='alert(1)'/>", "RIFF" }) {
            mvc.perform(multipart("/api/images")
                            .file(new MockMultipartFile("file", "foto.png", "image/png", fake.getBytes())).with(csrf()))
                    .andExpect(status().isUnsupportedMediaType());
        }
    }

    @Test
    void apagaSoAsFotosAntigasSemProduto() throws Exception {
        String used = upload();
        String unused = upload();
        mvc.perform(post("/api/products").with(csrf()).contentType(MediaType.APPLICATION_JSON).content("""
                {"name":"Vaso","description":"Descrição do produto","price":10,
                 "category":"Toys","image":"%s","stock":1}""".formatted(used))).andExpect(status().isCreated());
        assertEquals(2, jdbc.update("UPDATE images SET created_at = now() - interval '2 hours' WHERE '/api/images/' || id IN (?, ?)",
                used, unused));

        String recent = upload(); // cada envio faz a limpeza
        upload();

        mvc.perform(get(used)).andExpect(status().isOk());
        mvc.perform(get(recent)).andExpect(status().isOk());
        mvc.perform(get(unused)).andExpect(status().isNotFound());
    }
}
