
document.addEventListener("DOMContentLoaded", function () {

    // =====================================================
    // LOADER
    // =====================================================

    const loader = document.getElementById("loader");

    window.addEventListener("load", () => {
        setTimeout(() => loader?.classList.add("hide"), 500);
    });


    // =====================================================
    // NAVBAR
    // =====================================================

    const navbar = document.getElementById("navbar");

    window.addEventListener("scroll", () => {
        navbar?.classList.toggle("scrolled", window.scrollY > 40);
    });


    // =====================================================
    // MOBILE MENU
    // =====================================================

    const hamburger = document.getElementById("hamburger");
    const navLinks = document.getElementById("navLinks");

    function closeMenu() {
        hamburger?.classList.remove("active");
        navLinks?.classList.remove("open");
        document.body.classList.remove("menu-open");
        hamburger?.setAttribute("aria-expanded", "false");
    }

    hamburger?.addEventListener("click", () => {
        const open = navLinks.classList.toggle("open");

        hamburger.classList.toggle("active", open);
        hamburger.setAttribute("aria-expanded", String(open));

        document.body.classList.toggle("menu-open", open);
    });

    document.querySelectorAll(".nav-link, .mobile-book")
        .forEach(link => link.addEventListener("click", closeMenu));

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            closeMenu();
        }
    });


    // =====================================================
    // ACTIVE NAVIGATION
    // =====================================================

    const sections = document.querySelectorAll("main section[id]");
    const links = document.querySelectorAll(".nav-link");

    if ("IntersectionObserver" in window) {

        const navObserver = new IntersectionObserver(entries => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    links.forEach(link => {

                        link.classList.toggle(
                            "active",
                            link.getAttribute("href") === "#" + entry.target.id
                        );

                    });

                }

            });

        }, { threshold: 0.3 });

        sections.forEach(section => navObserver.observe(section));
    }


    // =====================================================
    // REVEAL ANIMATIONS
    // =====================================================

    const revealElements = document.querySelectorAll(".reveal");

    if ("IntersectionObserver" in window) {

        const observer = new IntersectionObserver((entries, obs) => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    entry.target.classList.add("visible");
                    obs.unobserve(entry.target);

                }

            });

        }, { threshold: 0.12 });

        revealElements.forEach(el => observer.observe(el));

    } else {

        revealElements.forEach(el => el.classList.add("visible"));

    }


    // =====================================================
    // CURRENT YEAR
    // =====================================================

    const yearElement = document.getElementById("currentYear");

    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }


    // =====================================================
    // BOOKING ELEMENTS
    // =====================================================

    const dateInput = document.getElementById("bookingDate");
    const slotGrid = document.getElementById("slotGrid");
    const selectedSlot = document.getElementById("selectedSlot");
    const summarySlot = document.getElementById("summarySlot");
    const bookingForm = document.getElementById("bookingForm");

    const submitButton = bookingForm?.querySelector(".booking-submit");

    let availableSlots = [];


    // =====================================================
    // LOCAL DATE
    // =====================================================

    function localDateString() {

        const date = new Date();

        return [
            date.getFullYear(),
            String(date.getMonth() + 1).padStart(2, "0"),
            String(date.getDate()).padStart(2, "0")
        ].join("-");

    }


    if (dateInput) {

        dateInput.min = localDateString();
        dateInput.value = localDateString();

    }


    // =====================================================
    // RESET SLOT SELECTION
    // =====================================================

    function resetSelection() {

        if (selectedSlot) {
            selectedSlot.value = "";
        }

        if (summarySlot) {
            summarySlot.textContent = "Not selected";
            delete summarySlot.dataset.price;
        }

    }


    // =====================================================
    // LOAD DATABASE SLOTS
    // =====================================================

    async function loadSlots() {

        if (!dateInput || !slotGrid) return;

        const date = dateInput.value;

        resetSelection();

        slotGrid.innerHTML =
            '<p class="slot-message">Loading available slots...</p>';

        try {

            const response = await fetch(
                `/api/slots?date=${encodeURIComponent(date)}`
            );

            if (!response.ok) {
                throw new Error("Unable to load available slots.");
            }

            availableSlots = await response.json();

            renderSlots();

        } catch (error) {

            slotGrid.innerHTML =
                '<p class="slot-message">Unable to load slots. Please try again.</p>';

            console.error("Slot loading error:", error);

        }

    }


    // =====================================================
    // FORMAT TIME
    // =====================================================

    function formatTime(time) {

        const [hours, minutes] = time.split(":");

        const date = new Date();

        date.setHours(Number(hours), Number(minutes), 0, 0);

        return date.toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: true
        });

    }


    // =====================================================
    // RENDER AVAILABLE SLOTS
    // =====================================================

    function renderSlots() {

        slotGrid.innerHTML = "";

        if (availableSlots.length === 0) {

            slotGrid.innerHTML =
                '<p class="slot-message">No slots have been configured for this date.</p>';

            return;
        }

        availableSlots.forEach(slot => {

            const button = document.createElement("button");

            button.type = "button";
            button.className = "slot-btn";

            button.textContent = formatTime(slot.startTime);

            const unavailable = slot.status !== "AVAILABLE";

            button.disabled = unavailable;

            if (unavailable) {

                button.classList.add("unavailable");
                button.title = slot.status;

            }

            button.addEventListener("click", () => {

                document.querySelectorAll(".slot-btn")
                    .forEach(btn => btn.classList.remove("selected"));

                button.classList.add("selected");

                selectedSlot.value = slot.id;

                summarySlot.textContent =
                    formatTime(slot.startTime) +
                    " - " +
                    formatTime(slot.endTime);

                summarySlot.dataset.price = slot.price;

            });

            slotGrid.appendChild(button);

        });

    }


    // =====================================================
    // DATE CHANGE
    // =====================================================

    if (dateInput) {
        dateInput.addEventListener("change", loadSlots);
    }


    // =====================================================
    // BOOKING SUCCESS POPUP
    // =====================================================

    function showBookingSuccess(result) {

        const reference = result.bookingReference || "Not available";

        const status = String(result.bookingStatus || "").toUpperCase();

        // Do not show success if backend has not confirmed booking.
        if (status !== "CONFIRMED") {

            alert(
                "Booking saved, but confirmation is pending.\n\n" +
                "Reference: " + reference +
                "\nStatus: " + (status || "UNKNOWN")
            );

            return;
        }

        // Remove any previous popup.
        document.getElementById("bookingSuccessPopup")?.remove();

        const popup = document.createElement("div");

        popup.id = "bookingSuccessPopup";

        popup.innerHTML = `
            <div class="booking-success-overlay">
                <div class="booking-success-card">

                    <div class="success-icon">
                        ✓
                    </div>

                    <h2>BOOKING CONFIRMED!</h2>

                    <p class="success-description">
                        Your turf slot has been successfully booked.
                    </p>

                    <div class="success-reference">
                        <span>BOOKING REFERENCE</span>
                        <strong>${reference.replace(/[&<>"']/g, char => ({
                            "&": "&amp;",
                            "<": "&lt;",
                            ">": "&gt;",
                            '"': "&quot;",
                            "'": "&#39;"
                        })[char])}</strong>
                    </div>

                    <div class="success-details">

                        <div>
                            <span>Booking Status</span>
                            <strong class="confirmed-text">CONFIRMED</strong>
                        </div>

                        <div>
                            <span>Payment Method</span>
                            <strong>PAY OFFLINE</strong>
                        </div>

                        <div>
                            <span>Payment Status</span>
                            <strong class="unpaid-text">UNPAID</strong>
                        </div>

                    </div>

                    <div class="offline-message">
                        <strong>PAYMENT INFORMATION</strong>
                        <p>
                            Please pay directly at the turf.
                            No online payment is required.
                        </p>
                    </div>

                    <button type="button" id="closeBookingSuccess">
                        DONE
                    </button>

                    <p class="success-footer">
                        Thank you for choosing our turf!
                    </p>

                </div>
            </div>
        `;

        const style = document.createElement("style");

        style.id = "bookingSuccessStyles";

        style.textContent = `
            .booking-success-overlay {
                position: fixed;
                inset: 0;
                z-index: 99999;
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 20px;
                background: rgba(0, 0, 0, 0.85);
                backdrop-filter: blur(12px);
                animation: successFadeIn .3s ease;
            }

            .booking-success-card {
                width: 100%;
                max-width: 430px;
                padding: 35px 28px;
                text-align: center;
                color: #fff;
                background: #101713;
                border: 1px solid rgba(90, 255, 145, .3);
                border-radius: 22px;
                box-shadow: 0 25px 80px rgba(0, 0, 0, .55);
                animation: successSlideUp .4s ease;
            }

            .success-icon {
                width: 72px;
                height: 72px;
                margin: 0 auto 20px;
                display: flex;
                align-items: center;
                justify-content: center;
                border-radius: 50%;
                background: rgba(65, 255, 133, .13);
                border: 2px solid #43ed83;
                color: #43ed83;
                font-size: 38px;
                font-weight: bold;
            }

            .booking-success-card h2 {
                margin: 0 0 12px;
                color: #54f28c;
                font-size: 25px;
                letter-spacing: 1px;
            }

            .success-description {
                margin: 0 0 22px;
                color: #c4cec7;
                font-size: 14px;
                line-height: 1.6;
            }

            .success-reference {
                padding: 15px;
                margin-bottom: 18px;
                background: rgba(255, 255, 255, .045);
                border: 1px solid rgba(255, 255, 255, .1);
                border-radius: 12px;
            }

            .success-reference span,
            .success-details span {
                display: block;
                margin-bottom: 7px;
                color: #9ca99f;
                font-size: 11px;
                letter-spacing: 1px;
            }

            .success-reference strong {
                color: #fff;
                font-size: 18px;
                overflow-wrap: anywhere;
            }

            .success-details {
                display: grid;
                gap: 13px;
                padding: 18px;
                text-align: left;
                background: rgba(255, 255, 255, .035);
                border-radius: 12px;
            }

            .success-details div {
                display: flex;
                justify-content: space-between;
                align-items: center;
                gap: 10px;
            }

            .success-details span {
                margin: 0;
            }

            .success-details strong {
                font-size: 12px;
                text-align: right;
            }

            .confirmed-text {
                color: #54f28c;
            }

            .unpaid-text {
                color: #ffc46b;
            }

            .offline-message {
                margin-top: 17px;
                padding: 15px;
                background: rgba(255, 190, 80, .07);
                border: 1px solid rgba(255, 190, 80, .22);
                border-radius: 12px;
            }

            .offline-message strong {
                color: #ffc46b;
                font-size: 12px;
                letter-spacing: 1px;
            }

            .offline-message p {
                margin: 8px 0 0;
                color: #d4d8d4;
                font-size: 13px;
                line-height: 1.6;
            }

            #closeBookingSuccess {
                width: 100%;
                margin-top: 20px;
                padding: 15px;
                color: #07130b;
                background: #54f28c;
                border: none;
                border-radius: 10px;
                font-size: 14px;
                font-weight: 800;
                letter-spacing: 1px;
                cursor: pointer;
                transition: .25s ease;
            }

            #closeBookingSuccess:hover {
                background: #35d875;
                transform: translateY(-2px);
            }

            .success-footer {
                margin: 16px 0 0;
                color: #859188;
                font-size: 12px;
            }

            @keyframes successFadeIn {
                from { opacity: 0; }
                to { opacity: 1; }
            }

            @keyframes successSlideUp {
                from {
                    opacity: 0;
                    transform: translateY(25px) scale(.96);
                }
                to {
                    opacity: 1;
                    transform: translateY(0) scale(1);
                }
            }

            @media (max-width: 480px) {
                .booking-success-card {
                    padding: 28px 20px;
                }

                .booking-success-card h2 {
                    font-size: 21px;
                }
            }
        `;

        if (!document.getElementById("bookingSuccessStyles")) {
            document.head.appendChild(style);
        }

        document.body.appendChild(popup);

        document.getElementById("closeBookingSuccess")
            .addEventListener("click", () => {
                popup.remove();
            });

        popup.querySelector(".booking-success-overlay")
            .addEventListener("click", event => {
                if (event.target.classList.contains("booking-success-overlay")) {
                    popup.remove();
                }
            });

    }


    // =====================================================
    // BOOKING SUBMISSION
    // =====================================================

    if (bookingForm) {

        bookingForm.addEventListener("submit", async function (event) {

            event.preventDefault();

            if (!bookingForm.reportValidity()) return;

            if (!selectedSlot?.value) {

                alert("Please select an available time slot.");

                return;
            }

            const requestData = {

                customerName: document.getElementById("customerName").value.trim(),

                customerPhone: document.getElementById("customerPhone").value.trim(),

                customerEmail: document.getElementById("customerEmail").value.trim(),

                slotId: Number(selectedSlot.value)

            };

            submitButton.disabled = true;
            submitButton.textContent = "PROCESSING...";

            try {

                const response = await fetch("/api/bookings", {

                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify(requestData)

                });

                const result = await response.json();

                if (!response.ok) {

                    throw new Error(
                        result.message || "Booking failed. Please try again."
                    );

                }

                // Show success only after the backend confirms it.
                showBookingSuccess(result);

                // Reset customer form and selected slot.
                bookingForm.reset();

                // Reload availability from the database.
                await loadSlots();

            } catch (error) {

                alert(error.message);

                console.error("Booking error:", error);

                await loadSlots();

            } finally {

                submitButton.disabled = false;

                submitButton.innerHTML =
                    'CONTINUE TO BOOKING <span>↗</span>';

            }

        });

    }


    // =====================================================
    // INITIAL SLOT LOAD
    // =====================================================

    loadSlots();

});
