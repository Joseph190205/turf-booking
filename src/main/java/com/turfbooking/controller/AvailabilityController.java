
package com.turfbooking.controller;

import com.turfbooking.entity.TurfSlot;
import com.turfbooking.entity.TurfSlot.SlotStatus;
import com.turfbooking.repository.TurfSlotRepository;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/slots")
public class AvailabilityController {

    private final TurfSlotRepository slotRepository;

    public AvailabilityController(
            TurfSlotRepository slotRepository) {
        this.slotRepository = slotRepository;
    }

    @GetMapping
    public List<Map<String, Object>> getAvailableSlots(
        @RequestParam
        @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
        LocalDate date
    ) {

        if (date.isBefore(LocalDate.now())) {
            throw new IllegalArgumentException(
                "Past dates are not allowed"
            );
        }

        return slotRepository
            .findBySlotDateOrderByStartTimeAsc(date)
            .stream()
            .map(slot -> Map.<String, Object>of(
                "id", slot.getId(),
                "date", slot.getSlotDate(),
                "startTime", slot.getStartTime(),
                "endTime", slot.getEndTime(),
                "price", slot.getPrice(),
                "status", slot.getStatus()
            ))
            .toList();
    }
}
