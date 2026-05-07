package com.vaidmassas.controller;

import com.vaidmassas.dto.request.IngredientRequest;
import com.vaidmassas.dto.response.IngredientResponse;
import com.vaidmassas.service.IngredientService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/ingredients")
@RequiredArgsConstructor
@Tag(name = "Ingredientes", description = "Gerenciamento de ingredientes utilizados nos produtos")
@SecurityRequirement(name = "bearerAuth")
public class IngredientController {

    private final IngredientService ingredientService;

    @Operation(summary = "Listar todos os ingredientes", description = "Retorna uma lista de todos os ingredientes cadastrados")
    @GetMapping
    public ResponseEntity<List<IngredientResponse>> findAll() {
        return ResponseEntity.ok(ingredientService.findAll());
    }

    @Operation(summary = "Buscar ingrediente por ID", description = "Retorna um ingrediente específico pelo seu ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Ingrediente encontrado"),
        @ApiResponse(responseCode = "404", description = "Ingrediente não encontrado")
    })
    @GetMapping("/{id}")
    public ResponseEntity<IngredientResponse> findById(@PathVariable Long id) {
        return ResponseEntity.ok(ingredientService.findById(id));
    }

    @Operation(summary = "Criar ingrediente", description = "Cria um novo ingrediente (Apenas ADMIN)")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "201", description = "Ingrediente criado com sucesso"),
        @ApiResponse(responseCode = "400", description = "Dados inválidos")
    })
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<IngredientResponse> create(@Valid @RequestBody IngredientRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ingredientService.create(request));
    }

    @Operation(summary = "Atualizar ingrediente", description = "Atualiza os dados de um ingrediente existente (Apenas ADMIN)")
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<IngredientResponse> update(@PathVariable Long id, @Valid @RequestBody IngredientRequest request) {
        return ResponseEntity.ok(ingredientService.update(id, request));
    }

    @Operation(summary = "Excluir ingrediente", description = "Remove um ingrediente do sistema (Apenas ADMIN)")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "204", description = "Ingrediente excluído com sucesso"),
        @ApiResponse(responseCode = "404", description = "Ingrediente não encontrado")
    })
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        ingredientService.delete(id);
        return ResponseEntity.noContent().build();
    }
}