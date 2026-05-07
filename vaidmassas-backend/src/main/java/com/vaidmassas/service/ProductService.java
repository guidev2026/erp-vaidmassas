package com.vaidmassas.service;

import com.vaidmassas.domain.entity.Ingredient;
import com.vaidmassas.domain.entity.Product;
import com.vaidmassas.domain.entity.ProductIngredient;
import com.vaidmassas.dto.request.ProductIngredientRequest;
import com.vaidmassas.dto.request.ProductRequest;
import com.vaidmassas.dto.response.ProductIngredientResponse;
import com.vaidmassas.dto.response.ProductResponse;
import com.vaidmassas.exception.BusinessException;
import com.vaidmassas.exception.ResourceNotFoundException;
import com.vaidmassas.repository.CategoryRepository;
import com.vaidmassas.repository.IngredientRepository;
import com.vaidmassas.repository.ProductRepository;
import com.vaidmassas.repository.SaleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final IngredientRepository ingredientRepository;
    private final SaleRepository saleRepository;

    @Transactional(readOnly = true)
    public List<ProductResponse> findAll() {
        return productRepository.findAllActiveWithIngredients().stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public ProductResponse findById(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Produto", id));
        return toResponse(product);
    }

    @Transactional
    public ProductResponse create(ProductRequest request) {
        if (productRepository.existsByName(request.getName())) {
            throw new BusinessException("Já existe um produto com o nome: " + request.getName());
        }

        var category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Categoria", request.getCategoryId()));

        Product product = Product.builder()
                .name(request.getName())
                .description(request.getDescription())
                .price(request.getPrice())
                .stockQuantity(request.getStockQuantity() != null ? request.getStockQuantity() : 0)
                .category(category)
                .active(true)
                .build();

        if (request.getIngredients() != null && !request.getIngredients().isEmpty()) {
            for (ProductIngredientRequest ingReq : request.getIngredients()) {
                Ingredient ingredient = ingredientRepository.findById(ingReq.getIngredientId())
                        .orElseThrow(() -> new ResourceNotFoundException("Ingrediente", ingReq.getIngredientId()));

                ProductIngredient productIngredient = ProductIngredient.builder()
                        .product(product)
                        .ingredient(ingredient)
                        .quantity(ingReq.getQuantity())
                        .build();

                product.getIngredients().add(productIngredient);
            }
        }

        product = productRepository.save(product);
        return toResponse(product);
    }

    @Transactional
    public ProductResponse update(Long id, ProductRequest request) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Produto", id));

        if (!product.getName().equals(request.getName()) &&
                productRepository.existsByName(request.getName())) {
            throw new BusinessException("Já existe um produto com o nome: " + request.getName());
        }

        var category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Categoria", request.getCategoryId()));

        product.setName(request.getName());
        product.setDescription(request.getDescription());
        product.setPrice(request.getPrice());
        product.setCategory(category);
        if (request.getStockQuantity() != null) {
            product.setStockQuantity(request.getStockQuantity());
        }

        // Atualizar ingredientes
        product.getIngredients().clear();
        if (request.getIngredients() != null) {
            for (ProductIngredientRequest ingReq : request.getIngredients()) {
                Ingredient ingredient = ingredientRepository.findById(ingReq.getIngredientId())
                        .orElseThrow(() -> new ResourceNotFoundException("Ingrediente", ingReq.getIngredientId()));

                ProductIngredient productIngredient = ProductIngredient.builder()
                        .product(product)
                        .ingredient(ingredient)
                        .quantity(ingReq.getQuantity())
                        .build();

                product.getIngredients().add(productIngredient);
            }
        }

        product = productRepository.save(product);
        return toResponse(product);
    }

    @Transactional
    public void delete(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Produto", id));

        // Regra: não deletar produtos com vendas no mês atual
        if (saleRepository.existsByProductInCurrentMonth(id)) {
            throw new BusinessException(
                    "Não é possível excluir o produto pois ele possui vendas registradas no mês atual");
        }

        // Soft delete - apenas desativa
        product.setActive(false);
        productRepository.save(product);
    }

    private ProductResponse toResponse(Product product) {
        List<ProductIngredientResponse> ingredients = product.getIngredients().stream()
                .map(pi -> ProductIngredientResponse.builder()
                        .id(pi.getId())
                        .ingredientId(pi.getIngredient().getId())
                        .ingredientName(pi.getIngredient().getName())
                        .quantity(pi.getQuantity())
                        .build())
                .toList();

        return ProductResponse.builder()
                .id(product.getId())
                .name(product.getName())
                .description(product.getDescription())
                .price(product.getPrice())
                .stockQuantity(product.getStockQuantity())
                .active(product.getActive())
                .categoryId(product.getCategory().getId())
                .categoryName(product.getCategory().getName())
                .ingredients(ingredients)
                .createdBy(product.getCreatedBy())
                .createdAt(product.getCreatedAt())
                .updatedBy(product.getUpdatedBy())
                .updatedAt(product.getUpdatedAt())
                .build();
    }
}