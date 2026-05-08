package com.vaidmassas.service;

import com.vaidmassas.domain.entity.*;
import com.vaidmassas.dto.request.SaleItemRequest;
import com.vaidmassas.dto.request.SaleRequest;
import com.vaidmassas.dto.response.SaleItemResponse;
import com.vaidmassas.dto.response.SaleResponse;
import com.vaidmassas.exception.BusinessException;
import com.vaidmassas.exception.ResourceNotFoundException;
import com.vaidmassas.repository.IngredientRepository;
import com.vaidmassas.repository.ProductRepository;
import com.vaidmassas.repository.SaleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class SaleService {

    private static final int MAX_ITEMS_PER_TRANSACTION = 99;

    private final SaleRepository saleRepository;
    private final ProductRepository productRepository;
    private final IngredientRepository ingredientRepository;

    @Transactional(readOnly = true)
    public List<SaleResponse> findAll() {
        return saleRepository.findAllByOrderBySaleDateDesc().stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public SaleResponse findById(Long id) {
        Sale sale = saleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Venda", id));
        return toResponse(sale);
    }

    @Transactional
    public SaleResponse create(SaleRequest request) {
        if (request.getItems() == null || request.getItems().isEmpty()) {
            throw new BusinessException("A venda deve conter pelo menos um item");
        }

        Sale sale = Sale.builder()
                .customerName(request.getCustomerName())
                .customerDocument(request.getCustomerDocument())
                .status(SaleStatus.COMPLETED)
                .items(new ArrayList<>())
                .build();

        double totalAmount = 0.0;

        // Coletar todos os ingredientes necessários (produto -> quantidade)
        // Usamos LinkedHashMap para validar todos antes de baixar
        Map<Long, Double> ingredientRequired = new LinkedHashMap<>();
        Map<Long, String> ingredientNameMap = new LinkedHashMap<>();

        for (SaleItemRequest itemReq : request.getItems()) {
            Product product = productRepository.findByIdWithLock(itemReq.getProductId())
                    .orElseThrow(() -> new ResourceNotFoundException("Produto", itemReq.getProductId()));

            if (!product.getActive()) {
                throw new BusinessException("O produto '" + product.getName() + "' não está disponível");
            }

            if (itemReq.getQuantity() <= 0) {
                throw new BusinessException("A quantidade do produto '" + product.getName() + "' deve ser maior que zero");
            }

            if (itemReq.getQuantity() > MAX_ITEMS_PER_TRANSACTION) {
                throw new BusinessException(
                        "A quantidade do produto '" + product.getName() + "' excede o limite de "
                                + MAX_ITEMS_PER_TRANSACTION + " unidades por transação");
            }

            // Verificar receita do produto (BOM)
            if (product.getIngredients() == null || product.getIngredients().isEmpty()) {
                throw new BusinessException(
                        "O produto '" + product.getName() + "' não possui receita cadastrada");
            }

            // Acumular a quantidade necessária de cada ingrediente
            for (ProductIngredient pi : product.getIngredients()) {
                double totalNeeded = pi.getQuantity() * itemReq.getQuantity();
                Long ingId = pi.getIngredient().getId();
                ingredientRequired.merge(ingId, totalNeeded, Double::sum);
                ingredientNameMap.putIfAbsent(ingId, pi.getIngredient().getName());
            }
        }

        // Validar estoque de todos os ingredientes antes de baixar
        for (Map.Entry<Long, Double> entry : ingredientRequired.entrySet()) {
            Long ingredientId = entry.getKey();
            double required = entry.getValue();
            String ingName = ingredientNameMap.get(ingredientId);

            Ingredient ingredient = ingredientRepository.findByIdWithLock(ingredientId)
                    .orElseThrow(() -> new ResourceNotFoundException("Insumo", ingredientId));

            if (!ingredient.getActive()) {
                throw new BusinessException("O insumo '" + ingName + "' não está disponível");
            }

            if (ingredient.getStockQuantity() < required) {
                throw new BusinessException(
                        "Estoque insuficiente do insumo '" + ingName
                                + "'. Disponível: " + ingredient.getStockQuantity()
                                + " " + ingredient.getUnit()
                                + ", necessário: " + required + " " + ingredient.getUnit());
            }
        }

        // Segunda passagem: baixar o estoque dos ingredientes e criar os SaleItems
        for (SaleItemRequest itemReq : request.getItems()) {
            Product product = productRepository.findByIdWithLock(itemReq.getProductId())
                    .orElseThrow(() -> new ResourceNotFoundException("Produto", itemReq.getProductId()));

            // Baixar ingredientes
            for (ProductIngredient pi : product.getIngredients()) {
                double required = pi.getQuantity() * itemReq.getQuantity();

                Ingredient ingredient = ingredientRepository.findByIdWithLock(pi.getIngredient().getId())
                        .orElseThrow(() -> new ResourceNotFoundException("Insumo", pi.getIngredient().getId()));

                ingredient.setStockQuantity(ingredient.getStockQuantity() - required);
                ingredientRepository.save(ingredient);
            }

            SaleItem item = SaleItem.builder()
                    .sale(sale)
                    .product(product)
                    .productName(product.getName())
                    .quantity(itemReq.getQuantity())
                    .unitPrice(itemReq.getUnitPrice() != null ? itemReq.getUnitPrice() : product.getPrice())
                    .build();

            sale.getItems().add(item);
            totalAmount += item.getUnitPrice() * item.getQuantity();
        }

        sale.setTotalAmount(totalAmount);
        sale = saleRepository.save(sale);
        return toResponse(sale);
    }

    @Transactional
    public SaleResponse complete(Long id) {
        Sale sale = saleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Venda", id));

        if (sale.getStatus() == SaleStatus.COMPLETED) {
            throw new BusinessException("A venda já está concluída");
        }
        if (sale.getStatus() == SaleStatus.CANCELLED) {
            throw new BusinessException("Não é possível concluir uma venda cancelada");
        }

        sale.setStatus(SaleStatus.COMPLETED);
        sale = saleRepository.save(sale);
        return toResponse(sale);
    }

    @Transactional
    public void cancel(Long id) {
        Sale sale = saleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Venda", id));

        if (sale.getStatus() == SaleStatus.CANCELLED) {
            throw new BusinessException("A venda já está cancelada");
        }

        // Restaurar estoque dos ingredientes (BOM reversa)
        for (SaleItem item : sale.getItems()) {
            Product product = item.getProduct();

            for (ProductIngredient pi : product.getIngredients()) {
                double returnedQuantity = pi.getQuantity() * item.getQuantity();

                Ingredient ingredient = ingredientRepository.findByIdWithLock(pi.getIngredient().getId())
                        .orElseThrow(() -> new ResourceNotFoundException("Insumo", pi.getIngredient().getId()));

                ingredient.setStockQuantity(ingredient.getStockQuantity() + returnedQuantity);
                ingredientRepository.save(ingredient);
            }
        }

        sale.setStatus(SaleStatus.CANCELLED);
        saleRepository.save(sale);
    }

    private SaleResponse toResponse(Sale sale) {
        List<SaleItemResponse> items = sale.getItems().stream()
                .map(item -> SaleItemResponse.builder()
                        .id(item.getId())
                        .productId(item.getProduct().getId())
                        .productName(item.getProductName())
                        .quantity(item.getQuantity())
                        .unitPrice(item.getUnitPrice())
                        .subtotal(item.getUnitPrice() * item.getQuantity())
                        .build())
                .toList();

        return SaleResponse.builder()
                .id(sale.getId())
                .customerName(sale.getCustomerName())
                .customerDocument(sale.getCustomerDocument())
                .totalAmount(sale.getTotalAmount())
                .status(sale.getStatus())
                .items(items)
                .createdBy(sale.getCreatedBy())
                .createdAt(sale.getCreatedAt())
                .updatedBy(sale.getUpdatedBy())
                .updatedAt(sale.getUpdatedAt())
                .build();
    }

    @Transactional(readOnly = true)
    public boolean hasSalesThisMonth(Long productId) {
        return saleRepository.existsByProductInCurrentMonth(productId);
    }
}