package com.vaidmassas.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import lombok.*;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SaleRequest {

    private String customerName;

    private String customerDocument;

    @NotEmpty
    @Valid
    private List<SaleItemRequest> items;
}