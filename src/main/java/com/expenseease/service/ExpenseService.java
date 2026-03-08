package com.expenseease.service;

import com.expenseease.dto.ExpenseRequest;
import com.expenseease.dto.ExpenseResponse;
import com.expenseease.entity.Expense;
import com.expenseease.entity.User;
import com.expenseease.exception.BadRequestException;
import com.expenseease.exception.ResourceNotFoundException;
import com.expenseease.repository.ExpenseRepository;
import com.expenseease.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class ExpenseService {

    private final ExpenseRepository expenseRepository;
    private final UserRepository userRepository;

    @Transactional
    public ExpenseResponse createExpense(ExpenseRequest request) {
        User currentUser = getCurrentUser();
        log.info("Creating expense for user: {}", currentUser.getEmail());

        Expense expense = Expense.builder()
                .title(request.getTitle())
                .amount(request.getAmount())
                .category(request.getCategory())
                .date(request.getDate())
                .description(request.getDescription())
                .user(currentUser)
                .build();

        Expense saved = expenseRepository.save(expense);
        log.info("Expense created with id: {}", saved.getId());
        return mapToResponse(saved);
    }

    public List<ExpenseResponse> getAllExpenses(String category, LocalDate startDate, LocalDate endDate) {
        User currentUser = getCurrentUser();
        Long userId = currentUser.getId();

        List<Expense> expenses;

        if (category != null && !category.isBlank()) {
            // Filter by category
            expenses = expenseRepository.findByUserIdAndCategoryIgnoreCaseOrderByDateDesc(userId, category);
        } else if (startDate != null && endDate != null) {
            // Filter by date range
            if (startDate.isAfter(endDate)) {
                throw new BadRequestException("Start date cannot be after end date");
            }
            expenses = expenseRepository.findByUserIdAndDateBetweenOrderByDateDesc(userId, startDate, endDate);
        } else {
            // Get all expenses
            expenses = expenseRepository.findByUserIdOrderByDateDesc(userId);
        }

        return expenses.stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public ExpenseResponse getExpenseById(Long expenseId) {
        User currentUser = getCurrentUser();

        Expense expense = expenseRepository.findByIdAndUserId(expenseId, currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Expense not found with id: " + expenseId));

        return mapToResponse(expense);
    }

    @Transactional
    public ExpenseResponse updateExpense(Long expenseId, ExpenseRequest request) {
        User currentUser = getCurrentUser();

        Expense expense = expenseRepository.findByIdAndUserId(expenseId, currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Expense not found with id: " + expenseId));

        // Update fields
        expense.setTitle(request.getTitle());
        expense.setAmount(request.getAmount());
        expense.setCategory(request.getCategory());
        expense.setDate(request.getDate());
        expense.setDescription(request.getDescription());

        Expense updated = expenseRepository.save(expense);
        log.info("Expense {} updated by user: {}", expenseId, currentUser.getEmail());
        return mapToResponse(updated);
    }

    //Delete an expense
    @Transactional
    public void deleteExpense(Long expenseId) {
        User currentUser = getCurrentUser();

        Expense expense = expenseRepository.findByIdAndUserId(expenseId, currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Expense not found with id: " + expenseId));

        expenseRepository.delete(expense);
        log.info("Expense {} deleted by user: {}", expenseId, currentUser.getEmail());
    }

    //Get expense summary
    public Map<String, Object> getExpenseSummary() {
        User currentUser = getCurrentUser();
        Long userId = currentUser.getId();

        BigDecimal totalAmount = expenseRepository.getTotalAmountByUserId(userId);
        long totalCount = expenseRepository.countByUserId(userId);
        List<Object[]> categoryBreakdown = expenseRepository.getTotalAmountGroupedByCategory(userId);

        Map<String, BigDecimal> categoryMap = new HashMap<>();
        for (Object[] row : categoryBreakdown) {
            categoryMap.put((String) row[0], (BigDecimal) row[1]);
        }

        Map<String, Object> summary = new HashMap<>();
        summary.put("totalAmount", totalAmount);
        summary.put("totalExpenses", totalCount);
        summary.put("categoryBreakdown", categoryMap);
        summary.put("userName", currentUser.getName());

        return summary;
    }

    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext()
                .getAuthentication()
                .getName();  // returns email (username)

        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    private ExpenseResponse mapToResponse(Expense expense) {
        return ExpenseResponse.builder()
                .id(expense.getId())
                .title(expense.getTitle())
                .amount(expense.getAmount())
                .category(expense.getCategory())
                .date(expense.getDate())
                .description(expense.getDescription())
                .userId(expense.getUser().getId())
                .createdAt(expense.getCreatedAt())
                .updatedAt(expense.getUpdatedAt())
                .build();
    }
}
