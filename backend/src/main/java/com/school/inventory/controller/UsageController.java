package com.school.inventory.controller;

import com.school.inventory.entity.DailyUsage;
import com.school.inventory.service.DailyUsageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/usage")
@CrossOrigin(origins = "*")
public class UsageController {
    @Autowired
    private DailyUsageService dailyUsageService;

    // POST log daily usage (deducts from stock)
    @PostMapping
    public ResponseEntity<DailyUsage> logUsage(@RequestBody UsageRequest request) {
        DailyUsage usage = dailyUsageService.logUsage(request.getItemId(), request.getQuantityUsed(), request.getStaffId());
        if (usage != null) {
            return ResponseEntity.ok(usage);  // Success: returns logged usage
        }
        return ResponseEntity.badRequest().build();  // 400: invalid (e.g., insufficient stock)
    }

    // GET all usage logs
    @GetMapping
    public List<DailyUsage> getAll() {
        return dailyUsageService.getAllUsages();
    }

    // GET usage by specific date (e.g., /api/usage/date/2025-10-05)
    @GetMapping("/date/{date}")
    public List<DailyUsage> getByDate(@PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return dailyUsageService.getUsagesByDate(date);
    }
}

// Inner class for usage request (DTO)
class UsageRequest {
    private Long itemId;
    private int quantityUsed;
    private Long staffId;

    public Long getItemId() { return itemId; }
    public void setItemId(Long itemId) { this.itemId = itemId; }
    public int getQuantityUsed() { return quantityUsed; }
    public void setQuantityUsed(int quantityUsed) { this.quantityUsed = quantityUsed; }
    public Long getStaffId() { return staffId; }
    public void setStaffId(Long staffId) { this.staffId = staffId; }
}