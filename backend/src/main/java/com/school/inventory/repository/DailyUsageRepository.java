package com.school.inventory.repository;

import com.school.inventory.entity.DailyUsage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.List;

@Repository
public interface DailyUsageRepository extends JpaRepository<DailyUsage, Long> {
    List<DailyUsage> findByUsageDate(LocalDate date);
}