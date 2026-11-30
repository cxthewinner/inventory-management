package com.inventory.management.service;

import com.inventory.management.model.Category;
import com.inventory.management.repository.CategoryRepository;
import com.inventory.management.repository.ProductRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;

    // Constructor Injection
    public CategoryService(
            CategoryRepository categoryRepository,
            ProductRepository productRepository) {

        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
    }

    // READ: Get all categories
    public List<Category> getAllCategories() {
        return categoryRepository.findAll();
    }

    // READ: Get category by ID
    public Optional<Category> getCategoryById(Long id) {
        return categoryRepository.findById(id);
    }

    // CREATE: Create category
    public Category createCategory(Category category) {

        category.setId(null);

        return categoryRepository.save(category);
    }

    // UPDATE: Update category
    public Optional<Category> updateCategory(
            Long id,
            Category updatedCategory) {

        Optional<Category> existingCategory =
                categoryRepository.findById(id);

        if (existingCategory.isEmpty()) {
            return Optional.empty();
        }

        Category category = existingCategory.get();

        category.setName(updatedCategory.getName());

        return Optional.of(
                categoryRepository.save(category)
        );
    }

    // DELETE: Delete category
    @Transactional
    public DeleteCategoryResult deleteCategory(Long id) {

        Optional<Category> existingCategory =
                categoryRepository.findById(id);

        if (existingCategory.isEmpty()) {
            return DeleteCategoryResult.NOT_FOUND;
        }

        // Check whether any product uses this category
        if (productRepository.existsByCategoryId(id)) {
            return DeleteCategoryResult.IN_USE;
        }

        categoryRepository.delete(existingCategory.get());

        return DeleteCategoryResult.DELETED;
    }

    public enum DeleteCategoryResult {
        DELETED,
        NOT_FOUND,
        IN_USE
    }
}