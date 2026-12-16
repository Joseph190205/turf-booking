
package com.turfbooking.controller;

import com.turfbooking.service.AdminService;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;

@Controller
@RequestMapping("/admin")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/login")
    public String login() {
        return "admin/login";
    }

    @GetMapping("/dashboard")
    public String dashboard(Model model) {

        model.addAttribute(
                "totalBookings",
                adminService.getTotalBookings());

        model.addAttribute(
                "todayBookings",
                adminService.getTodayBookings());

        model.addAttribute(
                "pendingBookings",
                adminService.getPendingBookings());

        model.addAttribute(
                "confirmedBookings",
                adminService.getConfirmedBookings());

        model.addAttribute(
                "bookings",
                adminService.getAllBookings());

        return "admin/dashboard";
    }
}
