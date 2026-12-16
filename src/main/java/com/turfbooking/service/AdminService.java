
package com.turfbooking.service;

import com.turfbooking.entity.Booking;
import com.turfbooking.entity.Booking.BookingStatus;
import com.turfbooking.repository.BookingRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;

@Service
public class AdminService {

    private final BookingRepository bookingRepository;

    public AdminService(BookingRepository bookingRepository) {
        this.bookingRepository = bookingRepository;
    }

    public long getTotalBookings() {
        return bookingRepository.count();
    }

    public long getTodayBookings() {
        return bookingRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .filter(b -> b.getSlot().getSlotDate()
                        .equals(LocalDate.now()))
                .count();
    }

    public long getPendingBookings() {
        return bookingRepository
                .countByBookingStatus(BookingStatus.PENDING);
    }

    public long getConfirmedBookings() {
        return bookingRepository
                .countByBookingStatus(BookingStatus.CONFIRMED);
    }

    public java.util.List<Booking> getAllBookings() {
        return bookingRepository.findAllByOrderByCreatedAtDesc();
    }
}
