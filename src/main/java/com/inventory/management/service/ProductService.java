
package com.inventory.management.service;

import com.inventory.management.model.Product;
import com.inventory.management.repository.ProductRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class ProductService {

    private final ProductRepository productRepository;

    // Constructor Injection
    public ProductService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    // READ: Get all products
    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    // READ: Get product by ID
    public Optional<Product> getProductById(Long id) {
        return productRepository.findById(id);
    }

    // CREATE: Create a new product
    public Product createProduct(Product product) {
        product.setId(null);
        return productRepository.save(product);
    }

    // UPDATE: Update an existing product
    public Optional<Product> updateProduct(
            Long id,
            Product updatedProduct) {

        Optional<Product> existingProduct =
                productRepository.findById(id);

        if (existingProduct.isEmpty()) {
            return Optional.empty();
        }

        Product product = existingProduct.get();

        product.setSku(updatedProduct.getSku());
        product.setName(updatedProduct.getName());
        product.setDescription(updatedProduct.getDescription());
        product.setPrice(updatedProduct.getPrice());
        product.setCategoryId(updatedProduct.getCategoryId());

        return Optional.of(productRepository.save(product)) ;
    }

    // DELETE: Delete a product
    public boolean deleteProduct(Long id) {

        if (!productRepository.existsById(id)) {
            return false;
        }

        productRepository.deleteById(id);

        return true;
    }
}
