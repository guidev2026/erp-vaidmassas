package com.vaidmassas.service;

import com.vaidmassas.domain.entity.Ingredient;
import com.vaidmassas.dto.request.IngredientRequest;
import com.vaidmassas.dto.response.IngredientResponse;
import com.vaidmassas.exception.BusinessException;
import com.vaidmassas.exception.ResourceNotFoundException;
import com.vaidmassas.repository.IngredientRepository;
import com.vaidmassas.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class IngredientService {

    private final IngredientRepository ingredientRepository;
    private final ProductRepository productRepository;

    @Transactional(readOnly = true)
    public List<IngredientResponse> findAll() {
        return ingredientRepository.findAll().stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public IngredientResponse findById(Long id) {
        Ingredient ingredient = ingredientRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Ingrediente", id));
        return toResponse(ingredient);
    }

    @Transactional
    public IngredientResponse create(IngredientRequest request) {
        if (ingredientRepository.existsByName(request.getName())) {
            throw new BusinessException("Já existe um ingrediente com o nome: " + request.getName());
        }

        Ingredient ingredient = Ingredient.builder()
                .name(request.getName())
                .description(request.getDescription())
                .unit(request.getUnit())
                .stockQuantity(request.getStockQuantity() != null ? request.getStockQuantity() : 0.0)
                .active(true)
                .build();

        ingredient = ingredientRepository.save(ingredient);
        return toResponse(ingredient);
    }

    @Transactional
    public IngredientResponse update(Long id, IngredientRequest request) {
        Ingredient ingredient = ingredientRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Ingrediente", id));

        if (!ingredient.getName().equals(request.getName()) &&
                ingredientRepository.existsByName(request.getName())) {
            throw new BusinessException("Já existe um ingrediente com o nome: " + request.getName());
        }

        ingredient.setName(request.getName());
        ingredient.setDescription(request.getDescription());
        ingredient.setUnit(request.getUnit());
        if (request.getStockQuantity() != null) {
            ingredient.setStockQuantity(request.getStockQuantity());
        }

        ingredient = ingredientRepository.save(ingredient);
        return toResponse(ingredient);
    }

    @Transactional
    public void delete(Long id) {
        Ingredient ingredient = ingredientRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Ingrediente", id));

        // Regra: não deletar ingredientes em produtos ativos
        if (productRepository.existsIngredientInActiveProducts(id)) {
            throw new BusinessException(
                    "Não é possível excluir o ingrediente pois ele está vinculado a produtos ativos");
        }

        ingredient.setActive(false);
        ingredientRepository.save(ingredient);
    }

    private IngredientResponse toResponse(Ingredient ingredient) {
        return IngredientResponse.builder()
                .id(ingredient.getId())
                .name(ingredient.getName())
                .description(ingredient.getDescription())
                .unit(ingredient.getUnit())
                .stockQuantity(ingredient.getStockQuantity())
                .createdBy(ingredient.getCreatedBy())
                .createdAt(ingredient.getCreatedAt())
                .updatedBy(ingredient.getUpdatedBy())
                .updatedAt(ingredient.getUpdatedAt())
                .build();
    }
}