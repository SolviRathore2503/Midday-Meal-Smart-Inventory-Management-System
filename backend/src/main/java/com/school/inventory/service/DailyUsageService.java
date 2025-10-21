package com.school.inventory.service;

import com.school.inventory.entity.DailyUsage;
import com.school.inventory.entity.Inventory;
import com.school.inventory.entity.User;
import com.school.inventory.repository.DailyUsageRepository;
import com.school.inventory.repository.InventoryRepository;
import com.school.inventory.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.util.List;

@Service
public class DailyUsageService {
    @Autowired
    private DailyUsageRepository dailyUsageRepository;

    @Autowired
    private InventoryRepository inventoryRepository;

    @Autowired
    private UserRepository userRepository;

    public DailyUsage logUsage(Long itemId, int quantityUsed, Long staffId) {
        Inventory item = inventoryRepository.findById(itemId).orElse(null);
        User staff = userRepository.findById(staffId).orElse(null);

        if (item == null || staff == null || item.getQuantity() < quantityUsed) {
            return null;  // Invalid: item/staff not found or insufficient stock
        }

        // Deduct from inventory
        item.setQuantity(item.getQuantity() - quantityUsed);
        inventoryRepository.save(item);

        // Log usage
        DailyUsage usage = new DailyUsage(item, quantityUsed, staff);
        usage.setUsageDate(LocalDate.now());
        return dailyUsageRepository.save(usage);
    }

    public List<DailyUsage> getAllUsages() {
        return dailyUsageRepository.findAll();
    }

    public List<DailyUsage> getUsagesByDate(LocalDate date) {
        return dailyUsageRepository.findByUsageDate(date);
    }
}