package com.school.inventory.entity;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "daily_usage")
public class DailyUsage {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "item_id", nullable = false)
    private Inventory item;

    @Column(name = "quantity_used", nullable = false)
    private int quantityUsed;

    @Column(name = "usage_date", nullable = false)
    private LocalDate usageDate = LocalDate.now();

    @ManyToOne
    @JoinColumn(name = "staff_id")
    private User staff;

    // Constructors
    public DailyUsage() {}

    public DailyUsage(Inventory item, int quantityUsed, User staff) {
        this.item = item;
        this.quantityUsed = quantityUsed;
        this.staff = staff;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Inventory getItem() { return item; }
    public void setItem(Inventory item) { this.item = item; }

    public int getQuantityUsed() { return quantityUsed; }
    public void setQuantityUsed(int quantityUsed) { this.quantityUsed = quantityUsed; }

    public LocalDate getUsageDate() { return usageDate; }
    public void setUsageDate(LocalDate usageDate) { this.usageDate = usageDate; }

    public User getStaff() { return staff; }
    public void setStaff(User staff) { this.staff = staff; }
}