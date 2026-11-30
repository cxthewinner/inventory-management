
package com.inventory.management.controller;

import com.inventory.management.model.Category;
import com.inventory.management.service.CategoryService;
import com.inventory.management.service.CategoryService.DeleteCategoryResult;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/categories")
public class CategoryController {

    private final CategoryService categoryService;

    // Constructor Injection
    public CategoryController(CategoryService categoryService) {
        this.categoryService = categoryService;
    }

    // GET: Get all categories
    @GetMapping
    public List<Category> getAllCategories() {
        return categoryService.getAllCategories();
    }

    // GET: Get category by ID
    @GetMapping("/{id}")
    public ResponseEntity<Category> getCategoryById(
            @PathVariable Long id) {

        return ResponseEntity.of(
                categoryService.getCategoryById(id)
        );
    }

    // POST: Create category
    @PostMapping
    public ResponseEntity<Category> createCategory(
            @RequestBody Category category) {

        Category createdCategory =
                categoryService.createCategory(category);

        URI location = ServletUriComponentsBuilder
                .fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(createdCategory.getId())
                .toUri();

        return ResponseEntity
                .created(location)
                .body(createdCategory);
    }

    // PUT: Update category
    @PutMapping("/{id}")
    public ResponseEntity<Category> updateCategory(
            @PathVariable Long id,
            @RequestBody Category updatedCategory) {

        return ResponseEntity.of(
                categoryService.updateCategory(id, updatedCategory)
        );
    }

    // DELETE: Delete category
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCategory(
            @PathVariable Long id) {

        DeleteCategoryResult result =
                categoryService.deleteCategory(id);

        return switch (result) {

            case DELETED ->
                    ResponseEntity.noContent().build();

            case NOT_FOUND ->
                    ResponseEntity.notFound().build();

            case IN_USE ->
                    ResponseEntity.status(HttpStatus.CONFLICT).build();
        };
    }
}
