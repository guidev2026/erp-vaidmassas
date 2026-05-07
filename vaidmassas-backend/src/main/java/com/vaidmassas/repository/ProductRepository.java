package com.vaidmassas.repository;

import com.vaidmassas.domain.entity.Product;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {

    boolean existsByName(String name);

    @Query("SELECT p FROM Product p LEFT JOIN FETCH p.ingredients WHERE p.active = true")
    List<Product> findAllActiveWithIngredients();

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT p FROM Product p WHERE p.id = :id")
    Optional<Product> findByIdWithLock(@Param("id") Long id);

    @Query("SELECT COUNT(pi) > 0 FROM Product p JOIN p.ingredients pi WHERE pi.ingredient.id = :ingredientId AND p.active = true")
    boolean existsIngredientInActiveProducts(@Param("ingredientId") Long ingredientId);
}