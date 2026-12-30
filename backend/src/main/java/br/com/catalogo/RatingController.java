package br.com.catalogo;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

@RestController
public class RatingController {

    public record Vote(@Min(1) @Max(5) int stars) { }

    private final ProductController products;
    private final JdbcTemplate jdbc;

    public RatingController(ProductController products, JdbcTemplate jdbc) {
        this.products = products;
        this.jdbc = jdbc;
    }

    /** Voto de um visitante, sem login. Devolve o produto com a média nova. */
    // shortcut: quem divide a mesma rede divide o voto; se houver contas de cliente, um voto por conta.
    @PutMapping("/api/products/{id}/rating")
    public Product rate(@PathVariable Long id, @Valid @RequestBody Vote vote, HttpServletRequest request) {
        products.get(id); // 404 se não existir
        // O IP é um dado pessoal: fica só o tempo de impedir votos repetidos.
        jdbc.update("UPDATE ratings SET ip = NULL WHERE ip IS NOT NULL AND created_at < now() - interval '30 days'");
        jdbc.update("""
                INSERT INTO ratings (product_id, ip, stars) VALUES (?, ?, ?)
                ON CONFLICT (product_id, ip) DO UPDATE SET stars = EXCLUDED.stars""",
                id, request.getRemoteAddr(), vote.stars());
        return products.get(id);
    }
}
