package com.vaidmassas.dto.request;

import jakarta.validation.constraints.Positive;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductIngredientRequest {

    private Long ingredientId;

    @Positive
    private Double quantity;
}