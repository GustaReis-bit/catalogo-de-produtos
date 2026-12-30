package br.com.catalogo;

import java.security.Principal;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class SessionController {

    public record Session(String username) { }

    /** Quem está conectado; username nulo para visitantes. */
    @GetMapping("/api/session")
    public Session current(Principal user) {
        return new Session(user == null ? null : user.getName());
    }
}
