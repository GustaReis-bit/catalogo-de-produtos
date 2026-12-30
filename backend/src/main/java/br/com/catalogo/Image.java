package br.com.catalogo;

import java.time.Instant;
import java.util.UUID;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "images")
public class Image {

    @Id
    @GeneratedValue
    private UUID id;
    private String contentType;
    private byte[] data;
    private Instant createdAt = Instant.now();

    protected Image() { } // exigido pelo JPA

    Image(String contentType, byte[] data) {
        this.contentType = contentType;
        this.data = data;
    }

    public UUID getId() { return id; }
    public String getContentType() { return contentType; }
    public byte[] getData() { return data; }
}
