
package com.turfbooking.service;

import com.turfbooking.dto.BookingRequest;
import com.turfbooking.entity.Booking;
import com.turfbooking.entity.TurfSlot;
import com.turfbooking.entity.TurfSlot.SlotStatus;
import com.turfbooking.repository.BookingRepository;
import com.turfbooking.repository.TurfSlotRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

@Service
public class BookingService {

    private final BookingRepository bookingRepository;
    private final TurfSlotRepository slotRepository;

    public BookingService(
            BookingRepository bookingRepository,
            TurfSlotRepository slotRepository) {
        this.bookingRepository = bookingRepository;
        this.slotRepository = slotRepository;
    }

    @Transactional
    public Booking createBooking(BookingRequest request) {

        TurfSlot slot = slotRepository
                .findByIdForUpdate(request.getSlotId())
                .orElseThrow(() ->
                        new IllegalArgumentException("Slot not found"));

        if (slot.getSlotDate().isBefore(LocalDate.now())) {
            throw new IllegalStateException(
                    "Past date bookings are not allowed");
        }

        if (slot.getStatus() != SlotStatus.AVAILABLE) {
            throw new IllegalStateException(
                    "This slot is no longer available");
        }

        Booking booking = new Booking();

        booking.setCustomerName(request.getCustomerName().trim());
        booking.setCustomerPhone(request.getCustomerPhone());
        booking.setCustomerEmail(request.getCustomerEmail());

        booking.setSlot(slot);

        // Confirm booking immediately.
        booking.setBookingStatus(
                Booking.BookingStatus.CONFIRMED);

        // Customer pays directly at the turf.
        slot.setStatus(SlotStatus.BOOKED);

        slotRepository.save(slot);

        return bookingRepository.save(booking);
    }
}
