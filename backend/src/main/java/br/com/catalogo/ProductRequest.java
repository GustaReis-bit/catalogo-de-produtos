package br.com.catalogo;

import java.math.BigDecimal;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

/** Mesmas regras do formulário do front (ProductForm.tsx). */
public record ProductRequest(
        @NotBlank @Size(min = 3, max = 255) String name,
        @NotBlank @Size(min = 10) String description,
        @NotNull @Positive @Digits(integer = 8, fraction = 2) BigDecimal price,
        @NotNull @Pattern(regexp = "Electronics|Clothing|Books|Home & Garden|Sports|Beauty|Toys|Food") String category,
        @NotNull @Size(max = 2048) String image,
        @NotNull @PositiveOrZero Integer stock,
        @PositiveOrZero @DecimalMax("5") @Digits(integer = 1, fraction = 1) BigDecimal rating) {
}
