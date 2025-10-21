package com.school.inventory.controller;

import com.school.inventory.entity.Inventory;
import com.school.inventory.service.InventoryService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;


@RestController
@RequestMapping("/api/inventory")
@CrossOrigin(origins = "*")
public class InventoryController {
    @Autowired
    private InventoryService inventoryService;

    // GET all inventory (admin + staff)
    @GetMapping
    public List<Inventory> getAll() {
        return inventoryService.getAllInventory();
    }

    // GET low stock / expired (admin + staff)
    @GetMapping("/low-stock")
    public List<Inventory> getLowStock() {
        return inventoryService.getLowStockItems();
    }

    @GetMapping("/expired")
    public List<Inventory> getExpired() {
        return inventoryService.getExpiredItems();
    }

    // GET by ID (admin + staff)
    @GetMapping("/{id}")
    public ResponseEntity<Inventory> getById(@PathVariable Long id) {
        Inventory inv = inventoryService.getInventoryById(id);
        if (inv != null) return ResponseEntity.ok(inv);
        return ResponseEntity.notFound().build();
    }
     public static class QuantityUpdateRequest {
        public int quantity;
        public int lowThreshold;
        public LocalDate expiryDate;
        public String role;
    }
    

    // POST add new inventory (ADMIN only)
    @PostMapping
    public ResponseEntity<?> add(@RequestBody Inventory inventory, @RequestParam String role) {
        if (!"ADMIN".equals(role)) {
            return ResponseEntity.status(403).body("Only ADMIN can add inventory");
        }
        return ResponseEntity.ok(inventoryService.saveInventory(inventory));
    }
   


    // PUT update quantity (ADMIN only)
    @PutMapping("/{id}/quantity")
    public ResponseEntity<?> updateQuantity(@PathVariable Long id,  @RequestBody QuantityUpdateRequest request) {
       // if (!"ADMIN".equals(role)) {
           // return ResponseEntity.status(403).body("Only ADMIN can update quantity");
        //}


        inventoryService.updateQuantity(id, request.quantity, request.lowThreshold,request.expiryDate);
        return ResponseEntity.ok("Quantity updated successfully");
    }
}
