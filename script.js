
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

// SUPABASE CONNECTION
const SUPABASE_URL = "https://tyhikubztygrcdglbvje.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_GzrTsjx0JcI7v3Hv2Duu9g_AlhGg29D";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

console.log("Supabase connected successfully!");

// MOBILE MENU
const menuButton = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

if (menuButton && navLinks) {
  menuButton.addEventListener("click", () => {
    navLinks.classList.toggle("active");
  });
}

// ORDER NOW BUTTONS
const orderButtons = document.querySelectorAll(".order-button");

orderButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const product = button.dataset.product || "Custom Cake";

    const subjectInput = document.getElementById("customerSubject");

    if (subjectInput) {
      subjectInput.value = product;
    }

    document.getElementById("contact")?.scrollIntoView({
      behavior: "smooth"
    });
  });
});

// ORDER FORM
const contactForm = document.getElementById("contactForm");
const formStatus = document.getElementById("formStatus");
const submitButton = document.getElementById("submitButton");

if (contactForm) {
  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = document.getElementById("customerName")?.value.trim();
    const email = document.getElementById("customerEmail")?.value.trim();
    const phone = document.getElementById("customerPhone")?.value.trim();
    const address = document.getElementById("customerAddress")?.value.trim();
    const product = document.getElementById("customerSubject")?.value.trim();

    const quantity = Number(
      document.getElementById("customerQuantity")?.value
    );

    const message = document.getElementById("customerMessage")?.value.trim();

    if (!name || !email || !phone || !address || !product || !quantity) {
      alert("Please fill all required details.");
      return;
    }

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "Sending...";
    }

    if (formStatus) {
      formStatus.textContent = "Submitting your order...";
    }

    try {
      const { error } = await supabase
        .from("orders")
        .insert([
          {
            customer_name: name,
            customer_email: email,
            customer_phone: phone,
            customer_address: address,
            product: product,
            quantity: quantity,
            message: message || "",
            status: "Pending"
          }
        ]);

      if (error) {
        console.error("Supabase Error:", error);
        throw error;
      }

      alert("Your order has been submitted successfully!");

      if (formStatus) {
        formStatus.textContent = "Order submitted successfully!";
      }

      contactForm.reset();

    } catch (error) {
      console.error("Order submission error:", error);

      alert("Order could not be saved: " + error.message);

      if (formStatus) {
        formStatus.textContent = "Order submission failed. Please try again.";
      }

    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = "Send Order";
      }
    }
  });
}

console.log("Sweet Crumbs Website Loaded!");
