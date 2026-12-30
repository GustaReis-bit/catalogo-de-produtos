package br.com.catalogo;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface ProductRepository extends JpaRepository<Product, Long> {

    /** Texto e categoria vazios não filtram. */
    // shortcut: a busca lê a tabela inteira; com dezenas de milhares de produtos, criar um índice pg_trgm.
    @Query("""
            SELECT p FROM Product p
            WHERE locate(lower(function('unaccent', :text)),
                         lower(function('unaccent', concat(p.name, ' ', p.description)))) > 0
              AND (:category = '' OR p.category = :category)
              AND p.price BETWEEN :minPrice AND :maxPrice
              AND p.stock >= :minStock""")
    Page<Product> search(String text, String category, BigDecimal minPrice, BigDecimal maxPrice, int minStock,
            Pageable page);

    interface CategoryTotal {
        String getCategory();
        long getTotal();
    }

    @Query("SELECT p.category AS category, count(p) AS total FROM Product p GROUP BY p.category")
    List<CategoryTotal> countByCategory();
}
