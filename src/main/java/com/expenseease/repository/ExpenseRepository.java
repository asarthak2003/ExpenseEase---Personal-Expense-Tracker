package com.expenseease.repository;

import com.expenseease.entity.Expense;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface ExpenseRepository extends JpaRepository<Expense, Long> {

    // Get all expenses for a specific user
    List<Expense> findByUserIdOrderByDateDesc(Long userId);

    // Find a specific expense by id AND userId
    Optional<Expense> findByIdAndUserId(Long id, Long userId);

    // Filter expenses by category for a user
    List<Expense> findByUserIdAndCategoryIgnoreCaseOrderByDateDesc(Long userId, String category);

    // Filter expenses by date range
    List<Expense> findByUserIdAndDateBetweenOrderByDateDesc(Long userId, LocalDate startDate, LocalDate endDate);

    // Get total spending for a user
    @Query("SELECT COALESCE(SUM(e.amount), 0) FROM Expense e WHERE e.user.id = :userId")
    BigDecimal getTotalAmountByUserId(@Param("userId") Long userId);

    // Get total spending by category for a user
    @Query("SELECT e.category, COALESCE(SUM(e.amount), 0) FROM Expense e WHERE e.user.id = :userId GROUP BY e.category")
    List<Object[]> getTotalAmountGroupedByCategory(@Param("userId") Long userId);

    // Count total expenses for a user
    long countByUserId(Long userId);
}
