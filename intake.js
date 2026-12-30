(function () {
  var ENDPOINT = "https://lawynpbgtezvqzrknxtm.supabase.co/functions/v1/storefront-intake";

  function field(form, name) {
    if (!form) return "";
    var checked = form.querySelector('[name="' + name + '"]:checked');
    if (checked) return String(checked.value || "").trim();
    var el = form.querySelector('[name="' + name + '"]');
    if (!el || el.type === "radio" || el.type === "checkbox") return "";
    return String(el.value || "").trim();
  }

  function withOptional(payload, key, value) {
    if (value) payload[key] = value;
    return payload;
  }

  function mapForm(form) {
    var kind = form && form.getAttribute("data-intake");
    if (!kind) return null;
    var company = field(form, "company");
    if (kind === "drop002") {
      var vote = field(form, "design_vote");
      var drop = {
        kind: vote ? "drop002" : "waitlist",
        name: field(form, "name"),
        contact: field(form, "contact"),
        company: company
      };
      if (vote) drop.design_vote = vote;
      return withOptional(drop, "size", field(form, "size"));
    }
    if (kind === "waitlist") {
      return withOptional({
        kind: "waitlist",
        name: field(form, "name"),
        contact: field(form, "contact"),
        company: company
      }, "size", field(form, "size"));
    }
    if (kind === "giftcard") {
      return {
        kind: "giftcard",
        name: field(form, "name"),
        contact: field(form, "contact"),
        company: company
      };
    }
    if (kind === "order") {
      var order = {
        kind: "order",
        name: field(form, "name"),
        email: field(form, "email"),
        item: field(form, "item"),
        company: company
      };
      withOptional(order, "instagram", field(form, "instagram"));
      withOptional(order, "size", field(form, "size"));
      withOptional(order, "quantity", field(form, "quantity"));
      withOptional(order, "note", field(form, "note"));
      var cents = field(form, "total_cents");
      if (cents) order.total_cents = Number(cents);
      return order;
    }
    return null;
  }

  function sendStorefrontIntake(form) {
    try {
      var payload = mapForm(form);
      if (!payload) return;
      fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        keepalive: true
      }).catch(function () {});
    } catch (e) {}
  }

  window.clutchMapStorefrontIntake = mapForm;
  window.clutchSendStorefrontIntake = sendStorefrontIntake;
})();
