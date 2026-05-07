package com.vaidmassas.dto.response;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductIngredientResponse {

    private Long id;
    private Long ingredientId;
    private String ingredientName;
    private Double quantity;
    private String unit;
}