
package com.turfbooking.controller;

import com.turfbooking.dto.BookingRequest;
import com.turfbooking.entity.Booking;
import com.turfbooking.service.BookingService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> createBooking(
            @Valid @RequestBody BookingRequest request) {

        Booking booking = bookingService.createBooking(request);

        return Map.of(
                "message",
                "Booking confirmed. Pay offline at the turf.",

                "bookingReference",
                booking.getBookingReference(),

                "bookingStatus",
                booking.getBookingStatus(),

                "paymentStatus",
                "OFFLINE - UNPAID",

                "slotId",
                booking.getSlot().getId()
        );
    }
}
