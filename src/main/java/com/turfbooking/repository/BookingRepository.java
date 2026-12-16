
package com.turfbooking.repository;

import com.turfbooking.entity.Booking;
import com.turfbooking.entity.Booking.BookingStatus;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface BookingRepository
        extends JpaRepository<Booking, Long> {

    Optional<Booking> findByBookingReference(String bookingReference);

    List<Booking> findAllByOrderByCreatedAtDesc();

    List<Booking> findByBookingStatusOrderByCreatedAtDesc(
            BookingStatus bookingStatus);

    boolean existsBySlotId(Long slotId);

    long countByBookingStatus(BookingStatus bookingStatus);
}
