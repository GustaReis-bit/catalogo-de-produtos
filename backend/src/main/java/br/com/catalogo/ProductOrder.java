package br.com.catalogo;

import org.springframework.data.domain.Sort;

/** Ordens aceitas pela API. O id desempata, para um produto não repetir nem sumir entre páginas. */
public enum ProductOrder {

    NEWEST(Sort.by("createdAt").descending()),
    CHEAPEST(Sort.by("price")),
    PRICIEST(Sort.by("price").descending());

    final Sort sort;

    ProductOrder(Sort sort) {
        this.sort = sort.and(Sort.by("id").descending());
    }
}
