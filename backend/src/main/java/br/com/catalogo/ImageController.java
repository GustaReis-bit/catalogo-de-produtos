package br.com.catalogo;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.UUID;

import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/images")
public class ImageController {

    public record Uploaded(String url) { }

    private final ImageRepository images;

    public ImageController(ImageRepository images) {
        this.images = images;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    public Uploaded upload(@RequestParam MultipartFile file) throws IOException {
        byte[] data = file.getBytes();
        String type = detectType(data);
        if (type == null) {
            throw new ResponseStatusException(HttpStatus.UNSUPPORTED_MEDIA_TYPE);
        }
        // Uma hora de folga: a foto é enviada um pouco antes de o produto ser salvo.
        images.deleteUnused(Instant.now().minus(Duration.ofHours(1)));
        return new Uploaded("/api/images/" + images.save(new Image(type, data)).getId());
    }

    @GetMapping("/{id}")
    public ResponseEntity<byte[]> get(@PathVariable UUID id) {
        Image image = images.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(image.getContentType()))
                // Uma foto nunca muda de conteúdo: trocar a foto cria outro id.
                .cacheControl(CacheControl.maxAge(Duration.ofDays(365)).cachePublic().immutable())
                .header("X-Content-Type-Options", "nosniff")
                .body(image.getData());
    }

    /** Olha os primeiros bytes: o nome e o tipo informados por quem envia podem mentir. */
    private static String detectType(byte[] data) {
        String start = new String(data, 0, Math.min(data.length, 12), StandardCharsets.ISO_8859_1);
        if (start.startsWith("\u00FF\u00D8\u00FF")) return "image/jpeg";
        if (start.startsWith("\u0089PNG\r\n\u001A\n")) return "image/png";
        if (start.startsWith("RIFF") && start.endsWith("WEBP")) return "image/webp";
        return null;
    }
}
