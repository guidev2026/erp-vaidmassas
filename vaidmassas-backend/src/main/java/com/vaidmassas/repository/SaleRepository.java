package com.vaidmassas.repository;

import com.vaidmassas.domain.entity.Sale;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SaleRepository extends JpaRepository<Sale, Long> {

    List<Sale> findAllByOrderBySaleDateDesc();

    @Query(value = "SELECT EXISTS (SELECT 1 FROM sales s " +
            "JOIN sale_items si ON si.sale_id = s.id " +
            "WHERE si.product_id = :productId " +
            "AND s.status != 'CANCELLED' " +
            "AND EXTRACT(MONTH FROM s.sale_date) = EXTRACT(MONTH FROM CURRENT_DATE) " +
            "AND EXTRACT(YEAR FROM s.sale_date) = EXTRACT(YEAR FROM CURRENT_DATE))",
            nativeQuery = true)
    boolean existsByProductInCurrentMonth(@Param("productId") Long productId);
}