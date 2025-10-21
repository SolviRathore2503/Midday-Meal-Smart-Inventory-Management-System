package com.school.inventory.service;

import com.school.inventory.entity.Inventory;
import com.school.inventory.repository.InventoryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class InventoryService {
    @Autowired
    private InventoryRepository inventoryRepository;

    // Retrieves all inventory items
    public List<Inventory> getAllInventory() {
        return inventoryRepository.findAll();
    }

    // Retrieves inventory by ID
    public Inventory getInventoryById(Long id) {
        return inventoryRepository.findById(id).orElse(null);
    }

    // Saves or updates an inventory item
    public Inventory saveInventory(Inventory inventory) {
        return inventoryRepository.save(inventory);
    }

    // Updates quantity for an existing item
    public void updateQuantity(Long id, int newQuantity,int newThreshold,LocalDate expiryDate) {
        Inventory inv = getInventoryById(id);
        if (inv != null) {
            inv.setQuantity(newQuantity);
            inv.setLowThreshold(newThreshold);
            inv.setExpiryDate(expiryDate);
        
            saveInventory(inv);
        }
    }

    // Retrieves items with low stock (quantity < lowThreshold)
    public List<Inventory> getLowStockItems() {
        return inventoryRepository.findLowStockItems();
    }

    // Retrieves expired items (expiryDate < today)
    public List<Inventory> getExpiredItems() {
        return inventoryRepository.findExpiredItems();
    }
}