
package com.turfbooking.service;

import com.turfbooking.entity.TurfSlot;
import com.turfbooking.entity.TurfSlot.SlotStatus;
import com.turfbooking.repository.TurfSlotRepository;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Component
public class SlotInitializationService implements CommandLineRunner {

    private final TurfSlotRepository slotRepository;

    public SlotInitializationService(TurfSlotRepository slotRepository) {
        this.slotRepository = slotRepository;
    }

    @Override
    public void run(String... args) {

        List<LocalTime> startTimes = List.of(
                LocalTime.of(6, 0),
                LocalTime.of(7, 0),
                LocalTime.of(8, 0),
                LocalTime.of(9, 0),
                LocalTime.of(17, 0),
                LocalTime.of(18, 0),
                LocalTime.of(19, 0),
                LocalTime.of(20, 0)
        );

        BigDecimal slotPrice = new BigDecimal("500.00");

        int createdSlots = 0;

        // Generate slots for the next 30 days.
        for (int day = 0; day < 30; day++) {

            LocalDate date = LocalDate.now().plusDays(day);

            List<TurfSlot> existingSlots =
                    slotRepository.findBySlotDateOrderByStartTimeAsc(date);

            for (LocalTime startTime : startTimes) {

                boolean alreadyExists = existingSlots.stream()
                        .anyMatch(slot ->
                                slot.getStartTime().equals(startTime));

                if (alreadyExists) {
                    continue;
                }

                TurfSlot slot = new TurfSlot();

                slot.setSlotDate(date);
                slot.setStartTime(startTime);
                slot.setEndTime(startTime.plusHours(1));
                slot.setPrice(slotPrice);
                slot.setStatus(SlotStatus.AVAILABLE);

                slotRepository.save(slot);

                createdSlots++;
            }
        }

        System.out.println("------------------------------------");
        System.out.println("TURF SLOT INITIALIZATION COMPLETED");
        System.out.println("New slots created: " + createdSlots);
        System.out.println("------------------------------------");
    }
}
