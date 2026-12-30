package br.com.catalogo;

import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.factory.PasswordEncoderFactories;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.security.web.authentication.logout.HttpStatusReturningLogoutSuccessHandler;

import jakarta.servlet.DispatcherType;

@Configuration
public class SecurityConfig {

    @Bean
    SecurityFilterChain security(HttpSecurity http, JdbcTemplate jdbc) throws Exception {
        LoginAttempts attempts = new LoginAttempts(jdbc);
        return http
                .authorizeHttpRequests(auth -> auth
                        // Sem isto, um erro 404 ou 400 viraria 401 ao passar pela página interna de erro.
                        .dispatcherTypeMatchers(DispatcherType.ERROR).permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/products/**", "/api/images/**", "/api/session").permitAll()
                        .anyRequest().authenticated())
                .formLogin(login -> login
                        .loginProcessingUrl("/api/login")
                        .successHandler((request, response, user) -> {
                            attempts.clear(request);
                            response.setStatus(204);
                        })
                        .failureHandler((request, response, error) -> response.setStatus(401)))
                .logout(logout -> logout
                        .logoutUrl("/api/logout")
                        .logoutSuccessHandler(new HttpStatusReturningLogoutSuccessHandler(HttpStatus.NO_CONTENT)))
                // Responde 401 em vez de redirecionar: quem mostra a tela de login é o front.
                .exceptionHandling(e -> e.authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)))
                .requestCache(cache -> cache.disable())
                // Token contra pedidos forjados por outros sites; o axios lê o cookie e devolve no cabeçalho.
                .csrf(csrf -> csrf.spa())
                .addFilterBefore(attempts, UsernamePasswordAuthenticationFilter.class)
                .build();
    }

    @Bean
    PasswordEncoder passwordEncoder() {
        return PasswordEncoderFactories.createDelegatingPasswordEncoder();
    }

    @Bean
    UserDetailsService userDetailsService(AccountRepository accounts) {
        return username -> accounts.findByUsername(username)
                .map(a -> User.withUsername(a.getUsername()).password(a.getPassword()).build())
                .orElseThrow(() -> new UsernameNotFoundException(username));
    }

    /** Cria o primeiro usuário a partir da configuração. Depois disso, mudar a configuração não troca a senha. */
    @Bean
    ApplicationRunner createFirstAccount(AccountRepository accounts, PasswordEncoder encoder,
            @Value("${catalogo.admin.username:}") String username,
            @Value("${catalogo.admin.password:}") String password) {
        return args -> {
            if (accounts.count() > 0) return;
            if (username.isBlank() || password.isBlank()) {
                LoggerFactory.getLogger(SecurityConfig.class).warn(
                        "Nenhum usuário cadastrado: defina CATALOGO_ADMIN_USERNAME e CATALOGO_ADMIN_PASSWORD para poder entrar.");
                return;
            }
            accounts.save(new Account(username, encoder.encode(password)));
        };
    }
}
