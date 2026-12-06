// Dán link Formspree / Google Apps Script vào đây để form gửi đơn thẳng về bạn.
// Để trống: form sẽ mở tin nhắn SMS soạn sẵn tới 0986 911 663.
const BOOKING_ENDPOINT = "";

document.addEventListener("DOMContentLoaded", () => {
  /* ================= MOBILE MENU ================= */

  const navToggle = document.getElementById("navToggle");
  const mainNav = document.getElementById("mainNav");

  if (navToggle && mainNav) {
    navToggle.addEventListener("click", () => {
      const isOpen = navToggle.classList.toggle("active");

      mainNav.classList.toggle("active", isOpen);
      navToggle.setAttribute("aria-expanded", String(isOpen));
      navToggle.setAttribute("aria-label", isOpen ? "Đóng menu" : "Mở menu");
      document.body.classList.toggle("menu-open", isOpen);
    });

    mainNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navToggle.classList.remove("active");
        mainNav.classList.remove("active");
        navToggle.setAttribute("aria-expanded", "false");
        navToggle.setAttribute("aria-label", "Mở menu");
        document.body.classList.remove("menu-open");
      });
    });
  }

  /* ================= FAQ ================= */

  const accordionItems = document.querySelectorAll(".accordion-item");

  accordionItems.forEach((item) => {
    const trigger = item.querySelector(".accordion-trigger");
    if (!trigger) return;

    trigger.addEventListener("click", () => {
      const isActive = item.classList.contains("active");

      accordionItems.forEach((otherItem) => {
        otherItem.classList.remove("active");
        const otherTrigger = otherItem.querySelector(".accordion-trigger");
        if (otherTrigger) {
          otherTrigger.setAttribute("aria-expanded", "false");
        }
      });

      if (!isActive) {
        item.classList.add("active");
        trigger.setAttribute("aria-expanded", "true");
      }
    });
  });

  /* ================= REVEAL ON SCROLL ================= */

  const revealElements = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries, observerInstance) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("visible");
          observerInstance.unobserve(entry.target);
        });
      },
      { threshold: 0.12 }
    );

    revealElements.forEach((element) => observer.observe(element));
  } else {
    revealElements.forEach((element) => element.classList.add("visible"));
  }

  /* ================= IOS WHEEL DATE & TIME PICKER ================= */

  const datetimeInput = document.getElementById("datetime");
  const datetimeBtn = document.getElementById("datetimeBtn");
  const datetimeDisplay = document.getElementById("datetimeDisplay");
  const pickerModal = document.getElementById("iosPickerModal");
  const pickerCancel = document.getElementById("iosPickerCancel");
  const pickerDone = document.getElementById("iosPickerDone");
  const pickerPreview = document.getElementById("iosPickerPreview");

  const wheelDate = document.getElementById("wheelDate");
  const wheelHour = document.getElementById("wheelHour");
  const wheelMinute = document.getElementById("wheelMinute");

  const ITEM_HEIGHT = 44;
  const weekdayNames = ["CN", "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"];
  const pad2 = (n) => String(n).padStart(2, "0");

  // Danh sách 30 ngày tính từ hôm nay
  const dateOptions = [];
  const todayBase = new Date();
  todayBase.setHours(0, 0, 0, 0);

  for (let i = 0; i < 30; i += 1) {
    const d = new Date(todayBase);
    d.setDate(todayBase.getDate() + i);

    const yyyy = d.getFullYear();
    const mm = pad2(d.getMonth() + 1);
    const dd = pad2(d.getDate());
    const iso = `${yyyy}-${mm}-${dd}`;

    let label = `${weekdayNames[d.getDay()]}, ${dd}/${mm}`;
    if (i === 0) label = `Hôm nay, ${dd}/${mm}`;
    if (i === 1) label = `Ngày mai, ${dd}/${mm}`;

    dateOptions.push({
      value: iso,
      label,
      fullLabel: `${label}/${yyyy}`,
    });
  }

  // Khung giờ nhận khách: 10:00 -> 21:45
  const hourOptions = Array.from({ length: 12 }, (_, idx) => {
    const h = idx + 10;
    return { value: pad2(h), label: `${pad2(h)} giờ` };
  });

  const minuteOptions = ["00", "15", "30", "45"].map((m) => ({
    value: m,
    label: `${m} phút`,
  }));

  const pickerState = {
    dateIndex: 0,
    hourIndex: 0,
    minuteIndex: 0,
    formattedText: "",
  };

  function getDefaultIndices() {
    const now = new Date();
    const candidate = new Date(now.getTime() + 30 * 60000);
    let mins = Math.ceil(candidate.getMinutes() / 15) * 15;
    let hrs = candidate.getHours();
    let dayIdx = 0;

    if (mins >= 60) {
      mins = 0;
      hrs += 1;
    }

    if (hrs < 10) {
      hrs = 10;
      mins = 0;
    } else if (hrs > 21) {
      dayIdx = 1;
      hrs = 10;
      mins = 0;
    }

    return {
      dateIndex: dayIdx,
      hourIndex: Math.max(0, Math.min(hourOptions.length - 1, hrs - 10)),
      minuteIndex: Math.max(0, minuteOptions.findIndex((m) => m.value === pad2(mins))),
    };
  }

  function updatePreview() {
    const dObj = dateOptions[pickerState.dateIndex] || dateOptions[0];
    const hObj = hourOptions[pickerState.hourIndex] || hourOptions[0];
    const mObj = minuteOptions[pickerState.minuteIndex] || minuteOptions[0];
    if (pickerPreview) {
      pickerPreview.textContent = `${dObj.label} · ${hObj.value}:${mObj.value}`;
    }
  }

  function updateWheelHighlight(colEl, activeIndex) {
    const items = colEl.querySelectorAll(".ios-wheel-item");
    items.forEach((item, idx) => {
      item.classList.toggle("is-selected", idx === activeIndex);
    });
  }

  function buildWheel(colEl, options, stateKey) {
    if (!colEl) return;
    colEl.innerHTML = "";

    const topSpacer = document.createElement("div");
    topSpacer.className = "ios-wheel-spacer";
    colEl.appendChild(topSpacer);

    options.forEach((opt, idx) => {
      const item = document.createElement("div");
      item.className = "ios-wheel-item";
      item.textContent = opt.label;
      item.addEventListener("click", () => {
        if (colEl.dataset.wasDragged === "1") return;
        colEl.scrollTo({ top: idx * ITEM_HEIGHT, behavior: "smooth" });
      });
      colEl.appendChild(item);
    });

    const bottomSpacer = document.createElement("div");
    bottomSpacer.className = "ios-wheel-spacer";
    colEl.appendChild(bottomSpacer);

    let ticking = false;
    colEl.addEventListener(
      "scroll",
      () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
          const rawIdx = Math.round(colEl.scrollTop / ITEM_HEIGHT);
          const clampedIdx = Math.max(0, Math.min(options.length - 1, rawIdx));
          pickerState[stateKey] = clampedIdx;
          updateWheelHighlight(colEl, clampedIdx);
          updatePreview();
          ticking = false;
        });
      },
      { passive: true }
    );

    // Hỗ trợ kéo bằng chuột trên máy tính giống vuốt cảm ứng
    let isMouseDown = false;
    let startY = 0;
    let startScrollTop = 0;

    colEl.addEventListener("mousedown", (e) => {
      isMouseDown = true;
      colEl.dataset.wasDragged = "0";
      startY = e.pageY;
      startScrollTop = colEl.scrollTop;
      colEl.classList.add("dragging");
    });

    window.addEventListener("mousemove", (e) => {
      if (!isMouseDown) return;
      const deltaY = e.pageY - startY;
      if (Math.abs(deltaY) > 4) {
        colEl.dataset.wasDragged = "1";
      }
      colEl.scrollTop = startScrollTop - deltaY;
    });

    window.addEventListener("mouseup", () => {
      if (!isMouseDown) return;
      isMouseDown = false;
      colEl.classList.remove("dragging");
      const targetIdx = Math.max(
        0,
        Math.min(options.length - 1, Math.round(colEl.scrollTop / ITEM_HEIGHT))
      );
      colEl.scrollTo({ top: targetIdx * ITEM_HEIGHT, behavior: "smooth" });
      setTimeout(() => {
        colEl.dataset.wasDragged = "0";
      }, 60);
    });
  }

  function syncWheelPositions(smooth = false) {
    const behavior = smooth ? "smooth" : "auto";
    if (wheelDate) {
      wheelDate.scrollTo({ top: pickerState.dateIndex * ITEM_HEIGHT, behavior });
      updateWheelHighlight(wheelDate, pickerState.dateIndex);
    }
    if (wheelHour) {
      wheelHour.scrollTo({ top: pickerState.hourIndex * ITEM_HEIGHT, behavior });
      updateWheelHighlight(wheelHour, pickerState.hourIndex);
    }
    if (wheelMinute) {
      wheelMinute.scrollTo({ top: pickerState.minuteIndex * ITEM_HEIGHT, behavior });
      updateWheelHighlight(wheelMinute, pickerState.minuteIndex);
    }
    updatePreview();
  }

  function openIosPicker() {
    if (!pickerModal) return;

    if (!datetimeInput || !datetimeInput.value) {
      const defaults = getDefaultIndices();
      pickerState.dateIndex = defaults.dateIndex;
      pickerState.hourIndex = defaults.hourIndex;
      pickerState.minuteIndex = defaults.minuteIndex;
    }

    pickerModal.hidden = false;
    document.body.classList.add("picker-open");
    if (datetimeBtn) datetimeBtn.setAttribute("aria-expanded", "true");

    requestAnimationFrame(() => syncWheelPositions(false));
  }

  function closeIosPicker() {
    if (!pickerModal) return;
    pickerModal.hidden = true;
    document.body.classList.remove("picker-open");
    if (datetimeBtn) datetimeBtn.setAttribute("aria-expanded", "false");
  }

  if (wheelDate && wheelHour && wheelMinute) {
    buildWheel(wheelDate, dateOptions, "dateIndex");
    buildWheel(wheelHour, hourOptions, "hourIndex");
    buildWheel(wheelMinute, minuteOptions, "minuteIndex");
  }

  datetimeBtn?.addEventListener("click", openIosPicker);
  pickerCancel?.addEventListener("click", closeIosPicker);

  pickerModal?.addEventListener("click", (e) => {
    if (e.target === pickerModal) closeIosPicker();
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && pickerModal && !pickerModal.hidden) {
      closeIosPicker();
    }
  });

  pickerDone?.addEventListener("click", () => {
    const dObj = dateOptions[pickerState.dateIndex] || dateOptions[0];
    const hObj = hourOptions[pickerState.hourIndex] || hourOptions[0];
    const mObj = minuteOptions[pickerState.minuteIndex] || minuteOptions[0];

    const isoDateTime = `${dObj.value}T${hObj.value}:${mObj.value}`;
    const niceLabel = `${hObj.value}:${mObj.value} · ${dObj.fullLabel}`;

    pickerState.formattedText = niceLabel;

    if (datetimeInput) datetimeInput.value = isoDateTime;
    if (datetimeDisplay) {
      datetimeDisplay.textContent = niceLabel;
      datetimeDisplay.classList.remove("picker-placeholder");
    }
    if (datetimeBtn) datetimeBtn.classList.add("has-value");
    if (formNote && formNote.classList.contains("error")) {
      formNote.textContent = "";
      formNote.className = "form-note";
    }

    closeIosPicker();
  });

  /* ================= BOOKING FORM ================= */

  const bookingForm = document.getElementById("bookingForm");
  const formNote = document.getElementById("formNote");
  const fullname = document.getElementById("fullname");
  const phone = document.getElementById("phone");

  const showError = (field, message) => {
    if (!field) return;
    field.classList.add("error");
    const errorElement = document.querySelector(`[data-error-for="${field.id}"]`);
    if (errorElement) {
      errorElement.textContent = message;
    }
  };

  const clearError = (field) => {
    if (!field) return;
    field.classList.remove("error");
    const errorElement = document.querySelector(`[data-error-for="${field.id}"]`);
    if (errorElement) {
      errorElement.textContent = "";
    }
  };

  [fullname, phone].forEach((field) => {
    field?.addEventListener("input", () => clearError(field));
  });

  if (bookingForm) {
    bookingForm.addEventListener("submit", (event) => {
      event.preventDefault();

      let isValid = true;
      clearError(fullname);
      clearError(phone);
      formNote.textContent = "";
      formNote.className = "form-note";

      if (!fullname.value.trim()) {
        showError(fullname, "Vui lòng nhập họ và tên.");
        isValid = false;
      }

      const normalizedPhone = phone.value.replace(/\D/g, "");
      const vietnamesePhonePattern = /^(03|05|07|08|09)\d{8}$/;

      if (!phone.value.trim()) {
        showError(phone, "Vui lòng nhập số điện thoại.");
        isValid = false;
      } else if (!vietnamesePhonePattern.test(normalizedPhone)) {
        showError(phone, "Số điện thoại chưa đúng định dạng.");
        isValid = false;
      }

      if (datetimeInput && datetimeInput.value) {
        const selectedDate = new Date(datetimeInput.value);
        const now = new Date();

        if (Number.isNaN(selectedDate.getTime()) || selectedDate < now) {
          formNote.className = "form-note error";
          formNote.textContent = "Vui lòng chọn thời gian hẹn trong tương lai.";
          isValid = false;
        }
      }

      if (!isValid) {
        if (!formNote.textContent) {
          formNote.className = "form-note error";
          formNote.textContent = "Vui lòng kiểm tra lại thông tin.";
        }
        return;
      }

      const sv = document.getElementById("service");
      const nt = document.getElementById("message");
      const chosenTime =
        pickerState.formattedText ||
        (datetimeInput && datetimeInput.value
          ? datetimeInput.value.replace("T", " ")
          : "Chưa chọn");

      const text = [
        "Đặt lịch MORI HEALING SPA",
        "Họ tên: " + fullname.value.trim(),
        "SĐT: " + phone.value.trim(),
        "Dịch vụ: " + (sv && sv.value ? sv.options[sv.selectedIndex].text : "Chưa chọn"),
        "Thời gian: " + chosenTime,
        "Ghi chú: " + ((nt && nt.value.trim()) || "Không"),
      ].join("\n");

      if (BOOKING_ENDPOINT) {
        fetch(BOOKING_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text }),
        })
          .then((r) => {
            if (!r.ok) throw new Error();
            formNote.className = "form-note success";
            formNote.textContent = "Đã gửi yêu cầu đặt lịch. Spa sẽ liên hệ xác nhận.";
            bookingForm.reset();
            pickerState.formattedText = "";
            if (datetimeInput) datetimeInput.value = "";
            if (datetimeDisplay) {
              datetimeDisplay.textContent = "Chọn ngày & giờ hẹn";
              datetimeDisplay.classList.add("picker-placeholder");
            }
            datetimeBtn?.classList.remove("has-value");
          })
          .catch(() => {
            formNote.className = "form-note error";
            formNote.textContent = "Chưa gửi được. Vui lòng gọi 0986 911 663.";
          });
      } else if (typeof window.__moriShowBookingFallback === "function") {
        window.__moriShowBookingFallback(text, formNote);
      } else {
        formNote.className = "form-note success";
        formNote.textContent =
          "Đang mở tin nhắn soạn sẵn. Bấm gửi để hoàn tất, hoặc gọi 0986 911 663.";
        window.location.href = "sms:0986911663?&body=" + encodeURIComponent(text);
      }
    });
  }

  /* ================= PRICE TABS + OPEN STATUS ================= */

  const tabs = document.querySelectorAll(".price-tabs button");
  const panels = document.querySelectorAll(".price-panel");

  tabs.forEach((b) =>
    b.addEventListener("click", () => {
      tabs.forEach((x) => {
        x.classList.toggle("active", x === b);
        x.setAttribute("aria-selected", String(x === b));
      });
      panels.forEach((p) => p.classList.toggle("active", p.id === b.dataset.tab));
    })
  );

  const st = document.getElementById("openStatus");
  if (st) {
    const hr = +new Date().toLocaleString("en-GB", {
      timeZone: "Asia/Ho_Chi_Minh",
      hour: "2-digit",
      hour12: false,
    });
    const isOpen = hr >= 10 && hr < 22;
    st.classList.toggle("closed", !isOpen);
    st.querySelector("b").textContent = isOpen ? "Đang mở" : "Đã đóng cửa";
  }

  /* ================= YEAR ================= */

  const yearElement = document.getElementById("year");
  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }

  /* ================= HEADER SHADOW ================= */

  const header = document.querySelector(".site-header");

  const updateHeader = () => {
    if (!header) return;
    if (window.scrollY > 20) {
      header.style.boxShadow = "0 10px 35px rgba(28,60,48,.07)";
    } else {
      header.style.boxShadow = "none";
    }
  };

  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });


  /* ================= SERVICE CARD -> TAB & PRICE ROW -> QUICK BOOK ================= */
  const fbPageUrl = "https://www.facebook.com/share/1EGcriekBp/?mibextid=wwXIfr";

  const activatePriceTab = (tabId) => {
    if (!tabId) return;
    tabs.forEach((x) => {
      const match = x.dataset.tab === tabId;
      x.classList.toggle("active", match);
      x.setAttribute("aria-selected", String(match));
    });
    panels.forEach((p) => p.classList.toggle("active", p.id === tabId));
  };

  document.querySelectorAll(".service-photo-card[data-target-tab]").forEach((card) => {
    card.addEventListener("click", () => {
      activatePriceTab(card.dataset.targetTab);
    });
  });

  const panelServiceMap = {
    "tab-massage": "Massage có dầu",
    "tab-face": "Facial da mặt",
    "tab-acne": "Chăm sóc da mụn / peel",
    "tab-hair": "Triệt lông",
  };

  document.querySelectorAll(".price-panel .pl-row").forEach((row) => {
    const priceSpan = row.querySelector(":scope > span");
    if (priceSpan) {
      const wrap = document.createElement("div");
      wrap.className = "pl-row-right";
      priceSpan.parentNode.insertBefore(wrap, priceSpan);
      wrap.appendChild(priceSpan);

      const tag = document.createElement("span");
      tag.className = "pl-book-tag";
      tag.textContent = "Đặt lịch";
      wrap.appendChild(tag);
    }

    row.addEventListener("click", () => {
      const panel = row.closest(".price-panel");
      const groupTitle = row.closest(".pl-group")?.querySelector("h3")?.textContent.trim() || "";
      const itemName = row.querySelector("b")?.textContent.trim() || "";
      const itemSub = row.querySelector("small")?.textContent.trim() || "";
      const serviceSelect = document.getElementById("service");
      const messageInput = document.getElementById("message");
      const contactSection = document.getElementById("lien-he");

      if (serviceSelect && panel) {
        let targetOptionText = panelServiceMap[panel.id] || "";
        if (groupTitle.includes("không dầu")) targetOptionText = "Massage không dầu";
        if (groupTitle.includes("nốt ruồi")) targetOptionText = "Xử lý nốt ruồi";
        if (itemName.toLowerCase().includes("xông hơi") || itemName.toLowerCase().includes("tẩy tế bào")) {
          targetOptionText = "Xông hơi / tẩy tế bào chết";
        }
        Array.from(serviceSelect.options).forEach((opt) => {
          if (opt.text === targetOptionText) {
            serviceSelect.value = opt.value || opt.text;
          }
        });
      }

      if (messageInput && itemName) {
        const detail = itemSub ? `${itemName} (${itemSub})` : itemName;
        messageInput.value = `Quan tâm dịch vụ: ${detail}`;
      }

      if (contactSection) {
        contactSection.scrollIntoView({ behavior: "smooth" });
        setTimeout(() => document.getElementById("fullname")?.focus(), 450);
      }
    });
  });

  // Expose helper for desktop booking confirmation
  window.__moriShowBookingFallback = (text, noteEl) => {
    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).catch(() => {});
    }

    if (isMobile) {
      noteEl.className = "form-note success";
      noteEl.textContent =
        "Đang mở tin nhắn soạn sẵn. Bấm gửi để hoàn tất, hoặc gọi 0986 911 663.";
      window.location.href = "sms:0986911663?&body=" + encodeURIComponent(text);
    } else {
      noteEl.className = "form-note success";
      noteEl.innerHTML =
        'Đã tạo thông tin đặt lịch (và tự động sao chép). Bạn có thể nhắn trực tiếp qua Facebook spa hoặc gọi <strong>0986 911 663</strong>:' +
        '<div class="booking-fallback-actions">' +
        `<a class="btn btn-primary" href="${fbPageUrl}" target="_blank" rel="noopener">Nhắn qua Facebook Spa →</a>` +
        '<button type="button" class="btn btn-outline" id="copyBookingBtn">Sao chép nội dung đặt lịch</button>' +
        "</div>";

      document.getElementById("copyBookingBtn")?.addEventListener("click", (e) => {
        navigator.clipboard?.writeText(text);
        e.currentTarget.textContent = "Đã sao chép ✓";
      });
    }
  };
});
