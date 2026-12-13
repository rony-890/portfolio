/* Contact form: one question at a time (reel R10), then POST to Formspree.
   No JS -> all three steps are shown at once and the plain POST still works. */
(function () {
  var form = document.getElementById("contact-form");
  if (!form || !window.fetch) return;

  var steps = [].slice.call(form.querySelectorAll(".ct-step"));
  var sent = form.querySelector(".ct-sent");
  var submit = form.querySelector("button[type=submit]");
  var chips = [].slice.call(form.querySelectorAll(".ct-chip"));
  var need = form.querySelector('input[name="need"]');
  var cur = 0;

  function show(i) {
    cur = Math.max(0, Math.min(steps.length - 1, i));
    steps.forEach(function (s, k) {
      s.hidden = k !== cur;
    });
    var first = steps[cur].querySelector("input, textarea");
    if (first && window.matchMedia("(min-width: 641px)").matches) first.focus();
  }

  function valid(i) {
    var field = steps[i].querySelector("input[required], textarea[required]");
    if (!field) return true;
    if (!field.checkValidity()) {
      field.reportValidity();
      return false;
    }
    return true;
  }

  form.querySelectorAll(".ct-next").forEach(function (b) {
    b.addEventListener("click", function () {
      if (valid(cur)) show(cur + 1);
    });
  });

  form.querySelectorAll(".ct-back").forEach(function (b) {
    b.addEventListener("click", function () {
      show(cur - 1);
    });
  });

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      chips.forEach(function (c) {
        c.setAttribute("aria-pressed", "false");
      });
      chip.setAttribute("aria-pressed", "true");
      if (need) need.value = chip.getAttribute("data-need") || chip.textContent.trim();
    });
  });

  form.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && e.target.tagName === "INPUT") {
      e.preventDefault();
      if (cur < steps.length - 1) {
        if (valid(cur)) show(cur + 1);
      } else if (submit) {
        submit.click();
      }
    }
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!valid(0)) return show(0);
    if (!valid(1)) return show(1);
    if (!need || !need.value) {
      var firstChip = chips[0];
      if (firstChip) firstChip.focus();
      if (sent) sent.textContent = "Pick one of the four above.";
      return;
    }
    var label = submit ? submit.textContent : "";
    if (submit) {
      submit.disabled = true;
      submit.textContent = "Sending";
    }
    if (sent) sent.textContent = "";

    fetch("/", {
      method: "POST",
      body: new URLSearchParams(new FormData(form)).toString(),
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
    })
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        form.reset();
        if (need) need.value = "";
        chips.forEach(function (c) {
          c.setAttribute("aria-pressed", "false");
        });
        steps.forEach(function (s, k) {
          s.hidden = k !== 0;
        });
        cur = 0;
        if (sent) sent.textContent = "Got it. I reply within a day (IST).";
      })
      .catch(function () {
        if (sent) sent.textContent = "Could not send. Email instead: sdas169797@gmail.com";
      })
      .then(function () {
        if (submit) {
          submit.disabled = false;
          submit.textContent = label;
        }
      });
  });

  show(0);
})();
