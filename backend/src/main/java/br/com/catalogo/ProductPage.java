package br.com.catalogo;

import java.util.List;

/** Uma página de produtos e o total encontrado em todas elas. */
public record ProductPage(List<Product> items, long total) {
}
