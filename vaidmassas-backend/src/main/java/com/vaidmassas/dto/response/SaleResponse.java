package com.vaidmassas.dto.response;

import com.vaidmassas.domain.entity.SaleStatus;
import lombok.*;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SaleResponse {

    private Long id;
    private String customerName;
    private String customerDocument;
    private Double totalAmount;
    private SaleStatus status;
    private LocalDateTime saleDate;
    private List<SaleItemResponse> items;
    private String createdBy;
    private LocalDateTime createdAt;
    private String updatedBy;
    private LocalDateTime updatedAt;
}