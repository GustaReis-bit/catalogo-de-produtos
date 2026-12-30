package br.com.catalogo;

import java.nio.charset.StandardCharsets;
import java.security.Principal;

import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

@RestController
@RequestMapping("/api/session")
public class SessionController {

    public record Session(String username) { }

    /** Mínimo igual ao da tela (PasswordPage.tsx). */
    public record PasswordChange(@NotNull String current, @NotNull @Size(min = 12) String next) { }

    private final AccountRepository accounts;
    private final PasswordEncoder encoder;
    private final JdbcTemplate jdbc;

    public SessionController(AccountRepository accounts, PasswordEncoder encoder, JdbcTemplate jdbc) {
        this.accounts = accounts;
        this.encoder = encoder;
        this.jdbc = jdbc;
    }

    /** Quem está conectado; username nulo para visitantes. */
    @GetMapping
    public Session current(Principal user) {
        return new Session(user == null ? null : user.getName());
    }

    /** Troca a senha e encerra as sessões dos outros aparelhos: quem entrou com a senha antiga sai. */
    @PutMapping("/password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    public void changePassword(@Valid @RequestBody PasswordChange change, Principal user, HttpServletRequest request) {
        // O bcrypt só aceita 72 bytes, e letras com acento ocupam dois.
        if (change.next().getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        }
        Account account = accounts.findByUsername(user.getName()).orElseThrow();
        if (!encoder.matches(change.current(), account.getPassword())) {
            // Não é 401: para o front, 401 quer dizer que a sessão terminou.
            throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_CONTENT);
        }
        account.setPasswordHash(encoder.encode(change.next()));
        jdbc.update("DELETE FROM spring_session WHERE principal_name = ? AND session_id <> ?",
                user.getName(), request.getSession().getId());
        request.changeSessionId(); // uma cópia do cookie deste aparelho também deixa de valer
    }
}
