
package com.turfbooking.repository;

import com.turfbooking.entity.TurfSlot;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface TurfSlotRepository extends JpaRepository<TurfSlot, Long> {

    List<TurfSlot> findBySlotDateOrderByStartTimeAsc(LocalDate slotDate);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT s FROM TurfSlot s WHERE s.id = :id")
    Optional<TurfSlot> findByIdForUpdate(@Param("id") Long id);
}
