package br.com.catalogo;

import java.math.BigDecimal;
import java.time.Instant;

import org.hibernate.annotations.Formula;

import com.fasterxml.jackson.annotation.JsonFormat;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "products")
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @JsonFormat(shape = JsonFormat.Shape.STRING) // o front trata o id como string
    private Long id;
    private String name;
    private String description;
    private BigDecimal price;
    private String category;
    private String image;
    private int stock;
    /** Média dos votos; nula enquanto ninguém votou. */
    @Formula("(select round(avg(r.stars), 1) from ratings r where r.product_id = id)")
    private BigDecimal rating;
    @Formula("(select count(*) from ratings r where r.product_id = id)")
    private long ratingCount;
    private Instant createdAt = Instant.now();

    void apply(ProductRequest request) {
        name = request.name();
        description = request.description();
        price = request.price();
        category = request.category();
        image = request.image();
        stock = request.stock();
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public String getDescription() { return description; }
    public BigDecimal getPrice() { return price; }
    public String getCategory() { return category; }
    public String getImage() { return image; }
    public int getStock() { return stock; }
    public BigDecimal getRating() { return rating; }
    public long getRatingCount() { return ratingCount; }
    public Instant getCreatedAt() { return createdAt; }
}
