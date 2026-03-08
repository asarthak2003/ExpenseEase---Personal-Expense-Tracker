package com.expenseease;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class ExpenseeaseApplication {

	public static void main(String[] args) {
		SpringApplication.run(ExpenseeaseApplication.class, args);
		System.out.println("===========================================");
        System.out.println("  ExpenseEase API is running!");
        System.out.println("  URL: http://localhost:8080");
        System.out.println("===========================================");
	}

}
