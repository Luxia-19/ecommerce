(function () {
  function showToast(message, type) {
    let container = document.getElementById("toast-container");
    if (!container) {
      container = document.createElement("div");
      container.id = "toast-container";
      document.body.appendChild(container);
    }

    const toast = document.createElement("div");
    toast.className = "toast " + (type === "danger" ? "toast-danger" : "toast-success");
    toast.textContent = (type === "danger" ? "✕ " : "✓ ") + message;
    container.appendChild(toast);

    setTimeout(function () {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(10px)";
      setTimeout(function () {
        toast.remove();
      }, 300);
    }, 3000);
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll('form[action*="/cart/add/"]').forEach(function (form) {
      // Keep normal page reload when updating quantity inside /cart/
      if (form.querySelector('input[name="override"]')) {
        return;
      }

      form.addEventListener("submit", async function (event) {
        event.preventDefault();
        const submitBtn = form.querySelector('button[type="submit"]');
        if (submitBtn) submitBtn.disabled = true;

        try {
          const response = await fetch(form.action, {
            method: "POST",
            body: new FormData(form),
            credentials: "same-origin",
            headers: { "X-Requested-With": "XMLHttpRequest" }
          });

          const data = await response.json();
          if (response.ok && data.ok) {
            const badge = document.getElementById("cartCount");
            if (badge) badge.textContent = data.cart_count;
            showToast(data.message, "success");
          } else {
            showToast(data.message || "Could not add item to cart.", "danger");
          }
        } catch (err) {
          form.submit();
        } finally {
          if (submitBtn) submitBtn.disabled = false;
        }
      });
    });
  });
})();
