/* ==========================================================================
   Client-Side Form Validation Helpers (NFR-02, NFR-03, NFR-04, NFR-06)
   ========================================================================== */
window.AppValidation = (function () {
  function clearFormErrors(formEl) {
    if (!formEl) return;
    formEl.querySelectorAll('.is-invalid').forEach(function (el) {
      el.classList.remove('is-invalid');
      el.removeAttribute('aria-invalid');
    });
    formEl.querySelectorAll('.form-error[data-error-for]').forEach(function (el) {
      el.textContent = '';
      el.hidden = true;
    });
  }

  function setFieldError(formEl, fieldName, message) {
    const input = formEl.querySelector('[name="' + fieldName + '"]');
    const errBox = formEl.querySelector('[data-error-for="' + fieldName + '"]');
    if (input) {
      input.classList.add('is-invalid');
      input.setAttribute('aria-invalid', 'true');
    }
    if (errBox) {
      errBox.textContent = message;
      errBox.hidden = false;
    }
  }

  function focusFirstInvalid(formEl) {
    const first = formEl.querySelector('.is-invalid');
    if (first && typeof first.focus === 'function') {
      first.focus();
    }
  }

  function isValidThaiPhoneOrLine(val) {
    const v = (val || '').trim();
    if (!v) return false;
    const digits = v.replace(/[\s-]/g, '');
    const isPhone = /^0[689]\d{8}$/.test(digits) || /^0[2-7]\d{7,8}$/.test(digits);
    const isLine = /^@?[a-zA-Z0-9._-]{3,30}$/.test(v);
    return isPhone || isLine;
  }

  function isValidThaiPhone(val) {
    const digits = (val || '').replace(/[\s-]/g, '');
    return /^0\d{8,9}$/.test(digits);
  }

  function isValidEmail(val) {
    if (!val || !val.trim()) return true; // optional unless required separately
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());
  }

  function validateFile(file, allowedTypes, maxBytes) {
    if (!file) return 'กรุณาเลือกไฟล์';
    if (!allowedTypes.includes(file.type)) {
      return 'ชนิดไฟล์ไม่รองรับ กรุณาเลือกไฟล์ตามที่กำหนด';
    }
    if (file.size > maxBytes) {
      return 'ไฟล์มีขนาดใหญ่เกิน 5 MB กรุณาลดขนาดไฟล์ก่อนอัปโหลด';
    }
    return '';
  }

  return {
    clearFormErrors,
    setFieldError,
    focusFirstInvalid,
    isValidThaiPhoneOrLine,
    isValidThaiPhone,
    isValidEmail,
    validateFile
  };
})();
