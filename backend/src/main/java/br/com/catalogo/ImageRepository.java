package br.com.catalogo;

import java.time.Instant;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.NativeQuery;

public interface ImageRepository extends JpaRepository<Image, UUID> {

    /** Apaga fotos que nenhum produto usa: trocadas, de produtos excluídos ou de cadastros não concluídos. */
    @Modifying
    @NativeQuery("""
            DELETE FROM images i
            WHERE i.created_at < :before
              AND NOT EXISTS (SELECT 1 FROM products p WHERE p.image LIKE '%/api/images/' || i.id)""")
    int deleteUnused(Instant before);
}
