package br.com.catalogo;

import java.io.IOException;

import org.springframework.http.HttpMethod;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.web.servlet.util.matcher.PathPatternRequestMatcher;
import org.springframework.security.web.util.matcher.OrRequestMatcher;
import org.springframework.security.web.util.matcher.RequestMatcher;
import org.springframework.web.filter.OncePerRequestFilter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

/**
 * Limita, por IP, as tentativas de acertar a senha: no login e na troca de senha. Fica no banco porque a API pode dormir ou ter várias cópias.
 * Não é um componente do Spring de propósito: assim só roda dentro do Spring Security, e não em todo pedido.
 */
// shortcut: quem tem muitos IPs contorna o limite; se virar problema, usar o firewall da Vercel.
class LoginAttempts extends OncePerRequestFilter {

    private static final int MAX = 5;
    private static final RequestMatcher CHECKS_PASSWORD = new OrRequestMatcher(
            PathPatternRequestMatcher.withDefaults().matcher(HttpMethod.POST, "/api/login"),
            PathPatternRequestMatcher.withDefaults().matcher(HttpMethod.PUT, "/api/session/password"));

    private final JdbcTemplate jdbc;

    LoginAttempts(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        return !CHECKS_PASSWORD.matches(request);
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        // Conta antes de conferir a senha, em um só comando: pedidos simultâneos não passam do limite.
        int attempts = jdbc.queryForObject("""
                INSERT INTO login_attempts AS a VALUES (?, 1, now())
                ON CONFLICT (ip) DO UPDATE SET
                    attempts = CASE WHEN a.started_at < now() - interval '15 minutes' THEN 1 ELSE a.attempts + 1 END,
                    started_at = CASE WHEN a.started_at < now() - interval '15 minutes' THEN now() ELSE a.started_at END
                RETURNING attempts""", Integer.class, request.getRemoteAddr());
        if (attempts > MAX) {
            response.setStatus(429);
            return;
        }
        chain.doFilter(request, response);
        if (response.getStatus() == 204) clear(request);
    }

    /** Depois de uma senha certa, zera a contagem deste IP e apaga as vencidas. */
    private void clear(HttpServletRequest request) {
        jdbc.update("DELETE FROM login_attempts WHERE ip = ? OR started_at < now() - interval '15 minutes'",
                request.getRemoteAddr());
    }
}
