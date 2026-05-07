package com.vaidmassas.controller;

import com.vaidmassas.dto.request.SaleRequest;
import com.vaidmassas.dto.response.SaleResponse;
import com.vaidmassas.service.SaleService;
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
@RequestMapping("/api/sales")
@RequiredArgsConstructor
@Tag(name = "Vendas", description = "Gerenciamento de vendas e pedidos")
@SecurityRequirement(name = "bearerAuth")
public class SaleController {

    private final SaleService saleService;

    @Operation(summary = "Listar todas as vendas", description = "Retorna uma lista de todas as vendas realizadas")
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'OPERATOR')")
    public ResponseEntity<List<SaleResponse>> findAll() {
        return ResponseEntity.ok(saleService.findAll());
    }

    @Operation(summary = "Buscar venda por ID", description = "Retorna uma venda específica pelo seu ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Venda encontrada"),
        @ApiResponse(responseCode = "404", description = "Venda não encontrada")
    })
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'OPERATOR')")
    public ResponseEntity<SaleResponse> findById(@PathVariable Long id) {
        return ResponseEntity.ok(saleService.findById(id));
    }

    @Operation(summary = "Criar venda", description = "Registra uma nova venda com itens do cardápio")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "201", description = "Venda criada com sucesso"),
        @ApiResponse(responseCode = "400", description = "Dados inválidos")
    })
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'OPERATOR')")
    public ResponseEntity<SaleResponse> create(@Valid @RequestBody SaleRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(saleService.create(request));
    }

    @Operation(summary = "Concluir venda", description = "Altera o status de uma venda para concluída")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Venda concluída com sucesso"),
        @ApiResponse(responseCode = "404", description = "Venda não encontrada")
    })
    @PutMapping("/{id}/complete")
    @PreAuthorize("hasAnyRole('ADMIN', 'OPERATOR')")
    public ResponseEntity<SaleResponse> complete(@PathVariable Long id) {
        return ResponseEntity.ok(saleService.complete(id));
    }

    @Operation(summary = "Cancelar venda", description = "Cancela uma venda existente (Apenas ADMIN)")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "204", description = "Venda cancelada com sucesso"),
        @ApiResponse(responseCode = "404", description = "Venda não encontrada")
    })
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> cancel(@PathVariable Long id) {
        saleService.cancel(id);
        return ResponseEntity.noContent().build();
    }
}