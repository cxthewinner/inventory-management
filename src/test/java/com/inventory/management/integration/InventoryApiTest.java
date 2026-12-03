package com.inventory.management.integration;

import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.Map;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

@EnabledIfEnvironmentVariable(
        named = "INVENTORY_API_TEST",
        matches = "true"
)
class InventoryApiTest {

    private static final String BASE_URL =
            "http://localhost:8081";

    private static final HttpClient client =
            HttpClient.newBuilder()
                    .connectTimeout(Duration.ofSeconds(10))
                    .build();

    private static final JsonMapper mapper =
            JsonMapper.builder().build();

    private static final String TEST_PASSWORD =
            "Test12345!";

    private static String adminToken;

    // ==========================================
    // Test Utilities
    // ==========================================

    @BeforeAll
    static void setup() throws Exception {

        String username =
                System.getenv("TEST_ADMIN_USERNAME");

        String password =
                System.getenv("TEST_ADMIN_PASSWORD");

        assertNotNull(username,
                "TEST_ADMIN_USERNAME is required");

        assertNotNull(password,
                "TEST_ADMIN_PASSWORD is required");

        adminToken = login(username, password);

        JsonNode user = successJson(
                request("GET", "/api/users/me",
                        adminToken, null));

        assertEquals("ADMIN",
                user.get("role").asText());
    }

    private static String uniqueName(String prefix) {
        return prefix + "-" +
                UUID.randomUUID()
                        .toString()
                        .substring(0, 12);
    }

    private static HttpResponse<String> request(
            String method,
            String path,
            String token,
            Object body) throws Exception {

        HttpRequest.Builder builder =
                HttpRequest.newBuilder()
                        .uri(URI.create(BASE_URL + path))
                        .timeout(Duration.ofSeconds(20))
                        .header("Accept", "application/json");

        if (token != null) {
            builder.header(
                    "Authorization",
                    "Bearer " + token
            );
        }

        if (body != null) {
            builder.header(
                    "Content-Type",
                    "application/json"
            );

            builder.method(
                    method,
                    HttpRequest.BodyPublishers.ofString(
                            mapper.writeValueAsString(body)
                    )
            );
        } else {
            builder.method(
                    method,
                    HttpRequest.BodyPublishers.noBody()
            );
        }

        return client.send(
                builder.build(),
                HttpResponse.BodyHandlers.ofString()
        );
    }

    private static void assertSuccess(
            HttpResponse<String> response) {

        assertTrue(
                response.statusCode() >= 200 &&
                        response.statusCode() < 300,
                "HTTP " + response.statusCode()
                        + ": " + response.body()
        );
    }

    private static void assertStatus(
            int expected,
            HttpResponse<String> response) {

        assertEquals(
                expected,
                response.statusCode(),
                response.body()
        );
    }

    private static void assertBusinessError(
            HttpResponse<String> response) {

        int status = response.statusCode();

        assertTrue(
                status >= 400 &&
                        status < 500 &&
                        status != 401 &&
                        status != 403,
                "Expected business error, actual HTTP "
                        + status + ": " + response.body()
        );
    }

    private static JsonNode successJson(
            HttpResponse<String> response) {

        assertSuccess(response);

        return mapper.readTree(response.body());
    }

    private static String login(
            String username,
            String password) throws Exception {

        JsonNode result = successJson(
                request(
                        "POST",
                        "/api/auth/login",
                        null,
                        Map.of(
                                "username", username,
                                "password", password
                        )
                )
        );

        String token = result.get("token").asText();

        assertFalse(token.isBlank());

        return token;
    }

    private static long createCategory()
            throws Exception {

        return successJson(
                request(
                        "POST",
                        "/api/categories",
                        adminToken,
                        Map.of("name",
                                uniqueName("Category"))
                )
        ).get("id").asLong();
    }

    private static long createWarehouse()
            throws Exception {

        return successJson(
                request(
                        "POST",
                        "/api/warehouses",
                        adminToken,
                        Map.of("name",
                                uniqueName("Warehouse"))
                )
        ).get("id").asLong();
    }

    private static long createProduct(long categoryId)
            throws Exception {

        return successJson(
                request(
                        "POST",
                        "/api/products",
                        adminToken,
                        Map.of(
                                "sku", uniqueName("TEST"),
                                "name", "Test Product",
                                "description", "JUnit test",
                                "price", 100,
                                "categoryId", categoryId
                        )
                )
        ).get("id").asLong();
    }

    private static long createProduct()
            throws Exception {

        return createProduct(createCategory());
    }

    private static HttpResponse<String> stock(
            String type,
            long productId,
            long warehouseId,
            int quantity,
            String token) throws Exception {

        return request(
                "POST",
                "/api/inventory-transactions/" + type,
                token,
                Map.of(
                        "productId", productId,
                        "warehouseId", warehouseId,
                        "quantity", quantity,
                        "note", "JUnit automated test"
                )
        );
    }

    private static HttpResponse<String> transfer(
            long productId,
            long sourceId,
            long targetId,
            int quantity,
            String token) throws Exception {

        return request(
                "POST",
                "/api/transfers",
                token,
                Map.of(
                        "productId", productId,
                        "sourceWarehouseId", sourceId,
                        "targetWarehouseId", targetId,
                        "quantity", quantity,
                        "note", "JUnit transfer test"
                )
        );
    }

    private static int getQuantity(
            long productId,
            long warehouseId) throws Exception {

        JsonNode result = successJson(
                request(
                        "GET",
                        "/api/inventory/"
                                + productId + "/"
                                + warehouseId,
                        adminToken,
                        null
                )
        );

        return result.get("quantity").asInt();
    }

    private static JsonNode getProductInventory(
            long productId) throws Exception {

        return successJson(
                request(
                        "GET",
                        "/api/inventory/product/" + productId,
                        adminToken,
                        null
                )
        );
    }

    private static int totalQuantity(long productId)
            throws Exception {

        int total = 0;

        for (JsonNode item : getProductInventory(productId)) {
            total += item.get("quantity").asInt();
        }

        return total;
    }

    private static JsonNode getTransactions(
            long productId,
            long warehouseId) throws Exception {

        return successJson(
                request(
                        "GET",
                        "/api/inventory-transactions/"
                                + productId + "/"
                                + warehouseId,
                        adminToken,
                        null
                )
        );
    }

    private static int countTransfers(long productId)
            throws Exception {

        JsonNode records = successJson(
                request("GET", "/api/transfers",
                        adminToken, null)
        );

        int count = 0;

        for (JsonNode record : records) {
            if (record.get("productId").asLong() == productId) {
                count++;
            }
        }

        return count;
    }

    private static String registerStaff()
            throws Exception {

        String username = uniqueName("staff");

        JsonNode result = successJson(
                request(
                        "POST",
                        "/api/auth/register",
                        null,
                        Map.of(
                                "username", username,
                                "email", username + "@example.com",
                                "password", TEST_PASSWORD
                        )
                )
        );

        assertEquals(
                "STAFF",
                result.get("user")
                        .get("role").asText()
        );

        return result.get("token").asText();
    }

    // ==========================================
    // Category Tests
    // ==========================================

    @Test
    void categoryCrud() throws Exception {

        long id = createCategory();

        String path = "/api/categories/" + id;

        String newName =
                uniqueName("UpdatedCategory");

        assertSuccess(
                request("PUT", path, adminToken,
                        Map.of("name", newName))
        );

        JsonNode category = successJson(
                request("GET", path, adminToken, null)
        );

        assertEquals(newName,
                category.get("name").asText());

        assertStatus(204,
                request("DELETE", path, adminToken, null));

        assertStatus(404,
                request("GET", path, adminToken, null));
    }

    @Test
    void referencedCategoryCannotBeDeleted()
            throws Exception {

        long categoryId = createCategory();

        createProduct(categoryId);

        assertStatus(
                409,
                request(
                        "DELETE",
                        "/api/categories/" + categoryId,
                        adminToken,
                        null
                )
        );

        assertSuccess(
                request(
                        "GET",
                        "/api/categories/" + categoryId,
                        adminToken,
                        null
                )
        );
    }

    // ==========================================
    // Warehouse Tests
    // ==========================================

    @Test
    void warehouseCrud() throws Exception {

        long id = createWarehouse();

        String path = "/api/warehouses/" + id;

        String newName =
                uniqueName("UpdatedWarehouse");

        assertSuccess(
                request("PUT", path, adminToken,
                        Map.of("name", newName))
        );

        JsonNode warehouse = successJson(
                request("GET", path, adminToken, null)
        );

        assertEquals(newName,
                warehouse.get("name").asText());

        assertStatus(204,
                request("DELETE", path, adminToken, null));

        assertStatus(404,
                request("GET", path, adminToken, null));
    }

    @Test
    void warehouseWithInventoryCannotBeDeleted()
            throws Exception {

        long productId = createProduct();
        long warehouseId = createWarehouse();

        assertSuccess(
                stock("in", productId,
                        warehouseId, 10, adminToken)
        );

        assertStatus(
                409,
                request(
                        "DELETE",
                        "/api/warehouses/" + warehouseId,
                        adminToken,
                        null
                )
        );

        assertEquals(
                10,
                getQuantity(productId, warehouseId)
        );
    }

    // ==========================================
    // Inventory Tests
    // ==========================================

    @Test
    void inventoryCanBeQueriedByCompositeKey()
            throws Exception {

        long productId = createProduct();

        long warehouseA = createWarehouse();
        long warehouseB = createWarehouse();

        assertSuccess(
                stock("in", productId,
                        warehouseA, 30, adminToken)
        );

        assertSuccess(
                stock("in", productId,
                        warehouseB, 20, adminToken)
        );

        assertEquals(
                30,
                getQuantity(productId, warehouseA)
        );

        assertEquals(
                20,
                getQuantity(productId, warehouseB)
        );

        assertEquals(
                2,
                getProductInventory(productId).size()
        );

        assertEquals(
                50,
                totalQuantity(productId)
        );

        JsonNode warehouseInventory = successJson(
                request(
                        "GET",
                        "/api/inventory/warehouse/"
                                + warehouseA,
                        adminToken,
                        null
                )
        );

        assertEquals(1, warehouseInventory.size());

        assertEquals(
                productId,
                warehouseInventory.get(0)
                        .get("productId").asLong()
        );
    }

    // ==========================================
    // Stock Transaction Tests
    // ==========================================

    @Test
    void stockInIncreasesInventory()
            throws Exception {

        long productId = createProduct();
        long warehouseId = createWarehouse();

        assertSuccess(
                stock("in", productId,
                        warehouseId, 100, adminToken)
        );

        assertSuccess(
                stock("in", productId,
                        warehouseId, 20, adminToken)
        );

        assertEquals(
                120,
                getQuantity(productId, warehouseId)
        );

        JsonNode history =
                getTransactions(productId, warehouseId);

        assertEquals(2, history.size());

        for (JsonNode record : history) {
            assertEquals(
                    "IN",
                    record.get("transactionType").asText()
            );
        }
    }

    @Test
    void stockOutDecreasesInventory()
            throws Exception {

        long productId = createProduct();
        long warehouseId = createWarehouse();

        assertSuccess(
                stock("in", productId,
                        warehouseId, 100, adminToken)
        );

        assertSuccess(
                stock("out", productId,
                        warehouseId, 30, adminToken)
        );

        assertEquals(
                70,
                getQuantity(productId, warehouseId)
        );

        assertEquals(
                2,
                getTransactions(productId, warehouseId)
                        .size()
        );
    }

    @Test
    void invalidQuantityIsRejected()
            throws Exception {

        long productId = createProduct();
        long warehouseId = createWarehouse();

        assertSuccess(
                stock("in", productId,
                        warehouseId, 10, adminToken)
        );

        assertBusinessError(
                stock("in", productId,
                        warehouseId, 0, adminToken)
        );

        assertBusinessError(
                stock("out", productId,
                        warehouseId, -5, adminToken)
        );

        assertEquals(
                10,
                getQuantity(productId, warehouseId)
        );

        assertEquals(
                1,
                getTransactions(productId, warehouseId)
                        .size()
        );
    }

    @Test
    void insufficientStockDoesNotChangeInventory()
            throws Exception {

        long productId = createProduct();
        long warehouseId = createWarehouse();

        assertSuccess(
                stock("in", productId,
                        warehouseId, 10, adminToken)
        );

        assertBusinessError(
                stock("out", productId,
                        warehouseId, 100, adminToken)
        );

        assertEquals(
                10,
                getQuantity(productId, warehouseId)
        );

        assertEquals(
                1,
                getTransactions(productId, warehouseId)
                        .size()
        );
    }

    // ==========================================
    // Warehouse Transfer Tests
    // ==========================================

    @Test
    void transferPreservesTotalInventory()
            throws Exception {

        long productId = createProduct();

        long source = createWarehouse();
        long target = createWarehouse();

        assertSuccess(
                stock("in", productId,
                        source, 100, adminToken)
        );

        assertSuccess(
                stock("in", productId,
                        target, 20, adminToken)
        );

        assertSuccess(
                transfer(
                        productId,
                        source,
                        target,
                        30,
                        adminToken
                )
        );

        assertEquals(
                70,
                getQuantity(productId, source)
        );

        assertEquals(
                50,
                getQuantity(productId, target)
        );

        assertEquals(
                120,
                totalQuantity(productId)
        );

        assertEquals(1, countTransfers(productId));

        JsonNode sourceHistory =
                getTransactions(productId, source);

        JsonNode targetHistory =
                getTransactions(productId, target);

        assertEquals(2, sourceHistory.size());
        assertEquals(2, targetHistory.size());

        boolean foundOut = false;
        boolean foundIn = false;

        for (JsonNode record : sourceHistory) {
            if ("OUT".equals(
                    record.get("transactionType").asText())
                    && record.get("quantity").asInt() == 30) {
                foundOut = true;
            }
        }

        for (JsonNode record : targetHistory) {
            if ("IN".equals(
                    record.get("transactionType").asText())
                    && record.get("quantity").asInt() == 30) {
                foundIn = true;
            }
        }

        assertTrue(foundOut);
        assertTrue(foundIn);
    }

    @Test
    void sameWarehouseTransferIsRejected()
            throws Exception {

        long productId = createProduct();
        long warehouseId = createWarehouse();

        assertSuccess(
                stock("in", productId,
                        warehouseId, 100, adminToken)
        );

        assertBusinessError(
                transfer(
                        productId,
                        warehouseId,
                        warehouseId,
                        20,
                        adminToken
                )
        );

        assertEquals(
                100,
                getQuantity(productId, warehouseId)
        );

        assertEquals(0, countTransfers(productId));
    }

    @Test
    void insufficientTransferDoesNotChangeInventory()
            throws Exception {

        long productId = createProduct();

        long source = createWarehouse();
        long target = createWarehouse();

        assertSuccess(
                stock("in", productId,
                        source, 10, adminToken)
        );

        assertSuccess(
                stock("in", productId,
                        target, 20, adminToken)
        );

        assertBusinessError(
                transfer(
                        productId,
                        source,
                        target,
                        100,
                        adminToken
                )
        );

        assertEquals(
                10,
                getQuantity(productId, source)
        );

        assertEquals(
                20,
                getQuantity(productId, target)
        );

        assertEquals(
                30,
                totalQuantity(productId)
        );

        assertEquals(0, countTransfers(productId));

        assertEquals(
                1,
                getTransactions(productId, source).size()
        );

        assertEquals(
                1,
                getTransactions(productId, target).size()
        );
    }

    // ==========================================
    // User Management Tests
    // ==========================================

    @Test
    void adminCanCreateManager()
            throws Exception {

        String username = uniqueName("manager");

        JsonNode user = successJson(
                request(
                        "POST",
                        "/api/users",
                        adminToken,
                        Map.of(
                                "username", username,
                                "email", username + "@example.com",
                                "password", TEST_PASSWORD,
                                "role", "MANAGER"
                        )
                )
        );

        assertEquals(
                "MANAGER",
                user.get("role").asText()
        );

        assertTrue(user.get("enabled").asBoolean());

        assertFalse(user.has("password"));
        assertFalse(user.has("passwordHash"));

        String token = login(username, TEST_PASSWORD);

        JsonNode currentUser = successJson(
                request(
                        "GET",
                        "/api/users/me",
                        token,
                        null
                )
        );

        assertEquals(
                "MANAGER",
                currentUser.get("role").asText()
        );

        long id = user.get("id").asLong();

        assertSuccess(
                request(
                        "GET",
                        "/api/users/" + id,
                        adminToken,
                        null
                )
        );
    }

    @Test
    void duplicateUsernameIsRejected()
            throws Exception {

        String username = uniqueName("duplicate");

        assertSuccess(
                request(
                        "POST",
                        "/api/users",
                        adminToken,
                        Map.of(
                                "username", username,
                                "email", username + "@example.com",
                                "password", TEST_PASSWORD,
                                "role", "STAFF"
                        )
                )
        );

        assertBusinessError(
                request(
                        "POST",
                        "/api/users",
                        adminToken,
                        Map.of(
                                "username", username,
                                "email", username + "2@example.com",
                                "password", TEST_PASSWORD,
                                "role", "STAFF"
                        )
                )
        );
    }

    @Test
    void registeredUserHasStaffRole()
            throws Exception {

        String token = registerStaff();

        JsonNode user = successJson(
                request(
                        "GET",
                        "/api/users/me",
                        token,
                        null
                )
        );

        assertEquals(
                "STAFF",
                user.get("role").asText()
        );
    }

    // ==========================================
    // Security Tests
    // ==========================================

    @Test
    void unauthenticatedRequestIsRejected()
            throws Exception {

        assertStatus(
                401,
                request(
                        "GET",
                        "/api/products",
                        null,
                        null
                )
        );
    }

    @Test
    void invalidJwtIsRejected()
            throws Exception {

        assertStatus(
                401,
                request(
                        "GET",
                        "/api/products",
                        "invalid-jwt-token",
                        null
                )
        );
    }

    @Test
    void staffPermissionsAreEnforced()
            throws Exception {

        String staffToken = registerStaff();

        long productId = createProduct();

        long source = createWarehouse();
        long target = createWarehouse();

        // STAFF can read inventory.

        assertSuccess(
                request(
                        "GET",
                        "/api/products",
                        staffToken,
                        null
                )
        );

        assertSuccess(
                request(
                        "GET",
                        "/api/inventory",
                        staffToken,
                        null
                )
        );

        // STAFF cannot create categories.

        assertStatus(
                403,
                request(
                        "POST",
                        "/api/categories",
                        staffToken,
                        Map.of(
                                "name",
                                uniqueName("Forbidden")
                        )
                )
        );

        // STAFF cannot manage users.

        assertStatus(
                403,
                request(
                        "GET",
                        "/api/users",
                        staffToken,
                        null
                )
        );

        // STAFF can perform stock transactions.

        assertSuccess(
                stock(
                        "in",
                        productId,
                        source,
                        10,
                        staffToken
                )
        );

        assertSuccess(
                stock(
                        "out",
                        productId,
                        source,
                        2,
                        staffToken
                )
        );

        // STAFF cannot create transfers.

        assertStatus(
                403,
                transfer(
                        productId,
                        source,
                        target,
                        3,
                        staffToken
                )
        );

        assertEquals(
                8,
                getQuantity(productId, source)
        );

        assertEquals(0, countTransfers(productId));
    }

    @Test
    void managerPermissionsAreEnforced()
            throws Exception {

        String username = uniqueName("manager");

        assertSuccess(
                request(
                        "POST",
                        "/api/users",
                        adminToken,
                        Map.of(
                                "username", username,
                                "email", username + "@example.com",
                                "password", TEST_PASSWORD,
                                "role", "MANAGER"
                        )
                )
        );

        String managerToken =
                login(username, TEST_PASSWORD);

        assertSuccess(
                request(
                        "POST",
                        "/api/categories",
                        managerToken,
                        Map.of(
                                "name",
                                uniqueName("ManagerCategory")
                        )
                )
        );

        long productId = createProduct();
        long source = createWarehouse();
        long target = createWarehouse();

        assertSuccess(
                stock("in", productId,
                        source, 10, managerToken)
        );

        assertSuccess(
                transfer(
                        productId,
                        source,
                        target,
                        3,
                        managerToken
                )
        );

        assertEquals(7, getQuantity(productId, source));
        assertEquals(3, getQuantity(productId, target));

        assertStatus(
                403,
                request(
                        "GET",
                        "/api/users",
                        managerToken,
                        null
                )
        );
    }
}
