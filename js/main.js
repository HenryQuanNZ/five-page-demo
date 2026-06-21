/* Cuba Street Bao — shared behaviour: mobile nav + form validation */
(function () {
  "use strict";

  /* ---------- Mobile navigation ---------- */
  var toggle = document.querySelector(".nav__toggle");
  var links = document.getElementById("nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    // close menu when a link is clicked (mobile)
    links.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        links.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ---------- Form validation ---------- */
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function showError(field, on) {
    field.classList.toggle("invalid", on);
    var input = field.querySelector("input, select, textarea");
    if (input) input.setAttribute("aria-invalid", on ? "true" : "false");
  }

  function validateField(field) {
    var input = field.querySelector("input, select, textarea");
    if (!input) return true;
    var val = (input.value || "").trim();
    var ok = true;

    if (input.required && !val) ok = false;
    else if (val && input.type === "email" && !EMAIL_RE.test(val)) ok = false;
    else if (val && input.type === "tel" && val.replace(/[^0-9]/g, "").length < 6) ok = false;
    else if (val && input.dataset.minDate) {
      // reservation date cannot be in the past
      ok = val >= input.dataset.minDate;
    }
    showError(field, !ok);
    return ok;
  }

  function wireForm(form) {
    var fields = Array.prototype.slice.call(form.querySelectorAll(".field"));
    var success = form.querySelector(".form-success");

    // set min date on any date input
    var dateInput = form.querySelector('input[type="date"]');
    if (dateInput) {
      var today = new Date().toISOString().split("T")[0];
      dateInput.min = today;
      dateInput.dataset.minDate = today;
    }

    fields.forEach(function (field) {
      var input = field.querySelector("input, select, textarea");
      if (!input) return;
      input.addEventListener("blur", function () { validateField(field); });
      input.addEventListener("input", function () {
        if (field.classList.contains("invalid")) validateField(field);
      });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var allOk = true;
      var firstBad = null;
      fields.forEach(function (field) {
        if (!validateField(field)) {
          allOk = false;
          if (!firstBad) firstBad = field;
        }
      });
      if (!allOk) {
        if (firstBad) {
          var inp = firstBad.querySelector("input, select, textarea");
          if (inp) inp.focus();
        }
        if (success) success.classList.remove("show");
        return;
      }
      // demo: no backend — show inline success and reset
      if (success) {
        success.classList.add("show");
        success.setAttribute("tabindex", "-1");
        success.focus();
      }
      form.reset();
      fields.forEach(function (f) { showError(f, false); });
    });
  }

  Array.prototype.slice.call(document.querySelectorAll("form[data-validate]")).forEach(wireForm);

  /* ---------- Footer year ---------- */
  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();
})();
