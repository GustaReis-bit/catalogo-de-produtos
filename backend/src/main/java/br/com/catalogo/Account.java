package br.com.catalogo;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "users")
public class Account {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String username;
    private String password;

    protected Account() { } // exigido pelo JPA

    Account(String username, String passwordHash) {
        this.username = username;
        this.password = passwordHash;
    }

    public String getUsername() { return username; }
    public String getPassword() { return password; }

    void setPasswordHash(String passwordHash) { this.password = passwordHash; }
}
