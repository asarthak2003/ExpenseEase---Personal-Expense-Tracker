package com.expenseease.controller;

import com.expenseease.dto.ApiResponse;
import com.expenseease.dto.ExpenseRequest;
import com.expenseease.dto.ExpenseResponse;
import com.expenseease.service.ExpenseService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/expenses")
@RequiredArgsConstructor
public class ExpenseController {

    private final ExpenseService expenseService;

    @GetMapping
    public ResponseEntity<ApiResponse<Map<String, Object>>> getExpenses(
            @RequestParam(defaultValue = "")           String search,
            @RequestParam(defaultValue = "")           String category,
            @RequestParam(defaultValue = "date-desc")  String sort,
            @RequestParam(defaultValue = "1")          int page,
            @RequestParam(defaultValue = "10")         int size,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate
    ) {
        List<ExpenseResponse> all = expenseService.getAllExpenses(null, startDate, endDate);

        // Search filter — IN JAVA
        if (!search.isBlank()) {
            String q = search.toLowerCase();
            all = all.stream()
                    .filter(e -> e.getTitle().toLowerCase().contains(q)
                            || (e.getDescription() != null && e.getDescription().toLowerCase().contains(q)))
                    .collect(Collectors.toList());
        }

        // Category filter — IN JAVA
        if (!category.isBlank()) {
            all = all.stream()
                    .filter(e -> e.getCategory().equalsIgnoreCase(category))
                    .collect(Collectors.toList());
        }

        // Sort — IN JAVA
        Comparator<ExpenseResponse> cmp = switch (sort) {
            case "date-asc"    -> Comparator.comparing(ExpenseResponse::getDate);
            case "amount-desc" -> Comparator.comparing(ExpenseResponse::getAmount).reversed();
            case "amount-asc"  -> Comparator.comparing(ExpenseResponse::getAmount);
            case "title-asc"   -> Comparator.comparing(e -> e.getTitle().toLowerCase());
            default            -> Comparator.comparing(ExpenseResponse::getDate).reversed();
        };
        all.sort(cmp);

        // Pagination — IN JAVA
        int totalItems = all.size();
        int totalPages = Math.max(1, (int) Math.ceil((double) totalItems / size));
        page = Math.max(1, Math.min(page, totalPages));
        int from = (page - 1) * size;
        int to   = Math.min(from + size, totalItems);

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("expenses",   all.subList(from, to));
        result.put("page",       page);
        result.put("totalPages", totalPages);
        result.put("totalItems", totalItems);
        result.put("pageStart",  totalItems == 0 ? 0 : from + 1);
        result.put("pageEnd",    to);
        result.put("search",     search);
        result.put("category",   category);
        result.put("sort",       sort);

        return ResponseEntity.ok(ApiResponse.success("Expenses retrieved", result));
    }

    @GetMapping("/summary")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getSummary() {
        List<ExpenseResponse> all = expenseService.getAllExpenses(null, null, null);

        BigDecimal total = all.stream()
                .map(ExpenseResponse::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        long count = all.size();

        BigDecimal average = count > 0
                ? total.divide(BigDecimal.valueOf(count), 2, RoundingMode.HALF_UP)
                : BigDecimal.ZERO;

        LocalDate now = LocalDate.now();
        BigDecimal monthTotal = all.stream()
                .filter(e -> e.getDate().getYear()  == now.getYear()
                          && e.getDate().getMonth() == now.getMonth())
                .map(ExpenseResponse::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // Category breakdown sorted by amount desc — IN JAVA
        Map<String, BigDecimal> catBreakdown = all.stream()
                .collect(Collectors.groupingBy(
                        ExpenseResponse::getCategory,
                        Collectors.reducing(BigDecimal.ZERO, ExpenseResponse::getAmount, BigDecimal::add)))
                .entrySet().stream()
                .sorted(Map.Entry.<String, BigDecimal>comparingByValue().reversed())
                .collect(Collectors.toMap(Map.Entry::getKey, Map.Entry::getValue,
                        (a, b) -> a, LinkedHashMap::new));

        // Category percentages — IN JAVA
        Map<String, Integer> catPercents = new LinkedHashMap<>();
        if (total.compareTo(BigDecimal.ZERO) > 0) {
            catBreakdown.forEach((cat, amt) -> {
                int pct = amt.multiply(BigDecimal.valueOf(100))
                        .divide(total, 0, RoundingMode.HALF_UP)
                        .intValue();
                catPercents.put(cat, pct);
            });
        }

        // Top category — IN JAVA
        String topCategory = catBreakdown.isEmpty() ? null
                : catBreakdown.entrySet().iterator().next().getKey();

        // Last 12 months — IN JAVA
        DateTimeFormatter mFmt = DateTimeFormatter.ofPattern("MMM yyyy");
        Map<String, BigDecimal> monthlyTotals = new LinkedHashMap<>();
        Map<String, Long>       monthlyCounts = new LinkedHashMap<>();
        all.stream()
                .collect(Collectors.groupingBy(e -> e.getDate().withDayOfMonth(1)))
                .entrySet().stream()
                .sorted(Map.Entry.<LocalDate, List<ExpenseResponse>>comparingByKey().reversed())
                .limit(12)
                .forEach(entry -> {
                    String label = entry.getKey().format(mFmt);
                    BigDecimal sum = entry.getValue().stream()
                            .map(ExpenseResponse::getAmount)
                            .reduce(BigDecimal.ZERO, BigDecimal::add);
                    monthlyTotals.put(label, sum);
                    monthlyCounts.put(label, (long) entry.getValue().size());
                });

        // Recent 5 — IN JAVA
        List<ExpenseResponse> recent = all.stream()
                .sorted(Comparator.comparing(ExpenseResponse::getDate).reversed())
                .limit(5)
                .collect(Collectors.toList());

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("totalAmount",       total);
        result.put("totalExpenses",     count);
        result.put("average",           average);
        result.put("monthTotal",        monthTotal);
        result.put("monthLabel",        now.format(DateTimeFormatter.ofPattern("MMMM yyyy")));
        result.put("topCategory",       topCategory);
        result.put("categoryBreakdown", catBreakdown);
        result.put("categoryPercents",  catPercents);
        result.put("monthlyTotals",     monthlyTotals);
        result.put("monthlyCounts",     monthlyCounts);
        result.put("recentExpenses",    recent);

        return ResponseEntity.ok(ApiResponse.success("Summary retrieved", result));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ExpenseResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("OK", expenseService.getExpenseById(id)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<ExpenseResponse>> create(
            @Valid @RequestBody ExpenseRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Expense created", expenseService.createExpense(request)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<ExpenseResponse>> update(
            @PathVariable Long id, @Valid @RequestBody ExpenseRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Expense updated", expenseService.updateExpense(id, request)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        expenseService.deleteExpense(id);
        return ResponseEntity.ok(ApiResponse.success("Expense deleted", null));
    }
}