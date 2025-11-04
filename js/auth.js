document.addEventListener("DOMContentLoaded", () => {
  // Password toggle functionality
  const togglePassword = document.getElementById("togglePassword");
  const toggleSignupPassword = document.getElementById("toggleSignupPassword");
  const loginPassword = document.getElementById("loginPassword");
  const signupPassword = document.getElementById("signupPassword");

  if (togglePassword && loginPassword) {
    togglePassword.addEventListener("click", () => {
      const type = loginPassword.getAttribute("type") === "password" ? "text" : "password";
      loginPassword.setAttribute("type", type);
      togglePassword.querySelector("i").classList.toggle("fa-eye");
      togglePassword.querySelector("i").classList.toggle("fa-eye-slash");
    });
  }

  if (toggleSignupPassword && signupPassword) {
    toggleSignupPassword.addEventListener("click", () => {
      const type = signupPassword.getAttribute("type") === "password" ? "text" : "password";
      signupPassword.setAttribute("type", type);
      toggleSignupPassword.querySelector("i").classList.toggle("fa-eye");
      toggleSignupPassword.querySelector("i").classList.toggle("fa-eye-slash");
    });
  }

  // Login Form
  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      const email = document.getElementById("loginEmail").value;
      const password = document.getElementById("loginPassword").value;

      if (!email || !password) {
        showNotification("Please fill in all fields", "error");
        return;
      }

      const submitBtn = loginForm.querySelector('button[type="submit"]');
      submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Signing In...';
      submitBtn.disabled = true;

      try {
        const response = await fetch('http://localhost/recipehub/api/login.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || 'Login failed');
        }

        submitBtn.innerHTML = '<i class="fas fa-check mr-2"></i>Success!';
        submitBtn.classList.add("bg-green-500");

        setTimeout(() => {
          showNotification(data.message, data.type);
          setTimeout(() => {
            window.location.href = "index.html";
          }, 1000);
        }, 500);
      } catch (error) {
        submitBtn.innerHTML = '<i class="fas fa-sign-in-alt mr-2"></i>Sign In';
        submitBtn.disabled = false;
        showNotification(error.message, "error");
      }
    });
  }

  // Sign Up Form
  const signupForm = document.getElementById("signupForm");
  if (signupForm) {
    // Email validation
    const signupEmail = document.getElementById("signupEmail");
    const emailValidation = document.getElementById("emailValidation");

    if (signupEmail && emailValidation) {
      signupEmail.addEventListener("input", () => {
        const email = signupEmail.value;
        const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

        if (isValid && email.length > 0) {
          emailValidation.classList.remove("hidden");
          signupEmail.classList.add("border-green-400");
          signupEmail.classList.remove("border-gray-200");
        } else {
          emailValidation.classList.add("hidden");
          signupEmail.classList.remove("border-green-400");
          signupEmail.classList.add("border-gray-200");
        }
      });
    }

    // Password strength checker
    if (signupPassword) {
      signupPassword.addEventListener("input", () => {
        const password = signupPassword.value;
        const strength = checkPasswordStrength(password);
        updatePasswordStrength(strength);
      });
    }

    // Confirm password validation
    const confirmPassword = document.getElementById("confirmPassword");
    const passwordMatch = document.getElementById("passwordMatch");

    if (confirmPassword && passwordMatch && signupPassword) {
      confirmPassword.addEventListener("input", () => {
        const password = signupPassword.value;
        const confirm = confirmPassword.value;

        if (confirm.length > 0 && password === confirm) {
          passwordMatch.classList.remove("hidden");
          confirmPassword.classList.add("border-green-400");
          confirmPassword.classList.remove("border-gray-200");
        } else {
          passwordMatch.classList.add("hidden");
          confirmPassword.classList.remove("border-green-400");
          confirmPassword.classList.add("border-gray-200");
        }
      });
    }

    // Form submission
    signupForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      const firstName = document.getElementById("firstName").value;
      const lastName = document.getElementById("lastName").value;
      const email = document.getElementById("signupEmail").value;
      const password = document.getElementById("signupPassword").value;
      const confirmPass = document.getElementById("confirmPassword").value;
      const agreeTerms = document.getElementById("agreeTerms").checked;

      // Validation
      if (!firstName || !lastName || !email || !password || !confirmPass) {
        showNotification("Please fill in all fields", "error");
        return;
      }

      if (password !== confirmPass) {
        showNotification("Passwords do not match", "error");
        return;
      }

      if (!agreeTerms) {
        showNotification("Please agree to the terms and conditions", "error");
        return;
      }

      const strength = checkPasswordStrength(password);
      if (strength < 2) {
        showNotification("Please choose a stronger password", "error");
        return;
      }

      const submitBtn = signupForm.querySelector('button[type="submit"]');
      submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Creating Account...';
      submitBtn.disabled = true;

      try {
        const response = await fetch('http://localhost/recipehub/api/signup.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ firstName, lastName, email, password })
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || 'Signup failed');
        }

        submitBtn.innerHTML = '<i class="fas fa-check mr-2"></i>Account Created!';
        submitBtn.classList.add("bg-green-500");

        setTimeout(() => {
          showNotification(data.message, data.type);
          setTimeout(() => {
            window.location.href = "index.html";
          }, 1500);
        }, 500);
      } catch (error) {
        submitBtn.innerHTML = '<i class="fas fa-rocket mr-2"></i>Create Account';
        submitBtn.disabled = false;
        showNotification(error.message, "error");
      }
    });
  }

  // Password strength checker function
  function checkPasswordStrength(password) {
    let strength = 0;

    if (password.length >= 8) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;

    return Math.min(strength, 4);
  }

  // Update password strength indicator
  function updatePasswordStrength(strength) {
    const indicators = ["strength1", "strength2", "strength3", "strength4"];
    const strengthText = document.getElementById("strengthText");

    // Reset all indicators
    indicators.forEach((id) => {
      const element = document.getElementById(id);
      element.className = "h-1 w-1/4 bg-gray-200 rounded transition-colors duration-300";
    });

    // Update based on strength
    for (let i = 0; i < strength; i++) {
      const element = document.getElementById(indicators[i]);
      if (strength <= 1) {
        element.classList.add("strength-weak");
      } else if (strength <= 2) {
        element.classList.add("strength-medium");
      } else {
        element.classList.add("strength-strong");
      }
    }

    // Update text
    if (strengthText) {
      const messages = ["Very weak password", "Weak password", "Fair password", "Good password", "Strong password"];
      strengthText.textContent = messages[strength] || "Password strength";

      if (strength <= 1) {
        strengthText.className = "text-xs text-red-500 mt-1";
      } else if (strength <= 2) {
        strengthText.className = "text-xs text-yellow-500 mt-1";
      } else {
        strengthText.className = "text-xs text-green-500 mt-1";
      }
    }
  }

  // Notification system
  function showNotification(message, type = "info") {
    // Remove existing notifications
    const existing = document.querySelector(".notification");
    if (existing) {
      existing.remove();
    }

    const notification = document.createElement("div");
    notification.className = `notification fixed top-4 right-4 z-50 px-6 py-4 rounded-2xl shadow-2xl transform translate-x-full transition-all duration-300 ${
      type === "success"
        ? "bg-green-500 text-white"
        : type === "error"
          ? "bg-red-500 text-white"
          : "bg-blue-500 text-white"
    }`;

    notification.innerHTML = `
      <div class="flex items-center space-x-3">
        <i class="fas ${
          type === "success" ? "fa-check-circle" : type === "error" ? "fa-exclamation-circle" : "fa-info-circle"
        }"></i>
        <span class="font-medium">${message}</span>
      </div>
    `;

    document.body.appendChild(notification);

    // Animate in
    setTimeout(() => {
      notification.style.transform = "translateX(0)";
    }, 100);

    // Auto remove
    setTimeout(() => {
      notification.style.transform = "translateX(full)";
      setTimeout(() => {
        notification.remove();
      }, 300);
    }, 4000);
  }

  // Social login buttons
  document.addEventListener("click", (e) => {
    if (e.target.closest("button") && e.target.closest("button").textContent.includes("Google")) {
      e.preventDefault();
      showNotification("Google login coming soon!", "info");
    }

    if (e.target.closest("button") && e.target.closest("button").textContent.includes("Facebook")) {
      e.preventDefault();
      showNotification("Facebook login coming soon!", "info");
    }
  });

  // Add input focus animations
  const inputs = document.querySelectorAll("input");
  inputs.forEach((input) => {
    input.addEventListener("focus", () => {
      input.parentElement.style.transform = "scale(1.02)";
    });

    input.addEventListener("blur", () => {
      input.parentElement.style.transform = "scale(1)";
    });
  });

  // Forgot Password Modal functionality
  const forgotPasswordBtn = document.getElementById("forgotPasswordBtn");
  const forgotPasswordModal = document.getElementById("forgotPasswordModal");
  const forgotPasswordContent = document.getElementById("forgotPasswordContent");
  const backToLogin = document.getElementById("backToLogin");
  const forgotPasswordForm = document.getElementById("forgotPasswordForm");

  // Open forgot password modal
  if (forgotPasswordBtn) {
    forgotPasswordBtn.addEventListener("click", (e) => {
      e.preventDefault();
      openForgotPasswordModal();
    });
  }

  // Close modal handlers
  if (backToLogin) {
    backToLogin.addEventListener("click", () => {
      closeForgotPasswordModal();
    });
  }

  // Close modal when clicking outside
  window.addEventListener("click", (e) => {
    if (e.target === forgotPasswordModal) {
      closeForgotPasswordModal();
    }
  });

  // Modal functions for forgot password
  function openForgotPasswordModal() {
    if (forgotPasswordModal && forgotPasswordContent) {
      forgotPasswordModal.classList.remove("hidden");
      setTimeout(() => {
        forgotPasswordContent.style.transform = "scale(1)";
        forgotPasswordContent.style.opacity = "1";
      }, 10);
      document.body.style.overflow = "hidden";
    }
  }

  function closeForgotPasswordModal() {
    if (forgotPasswordModal && forgotPasswordContent) {
      forgotPasswordContent.style.transform = "scale(0.95)";
      forgotPasswordContent.style.opacity = "0";
      setTimeout(() => {
        forgotPasswordModal.classList.add("hidden");
        document.body.style.overflow = "auto";
      }, 300);
    }
  }

  // Forgot password form submission
  if (forgotPasswordForm) {
    forgotPasswordForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      const email = document.getElementById("resetEmail").value;

      if (!email) {
        showNotification("Please enter your email address", "error");
        return;
      }

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        showNotification("Please enter a valid email address", "error");
        return;
      }

      const submitBtn = forgotPasswordForm.querySelector('button[type="submit"]');
      submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Sending...';
      submitBtn.disabled = true;

      try {
        const response = await fetch('http://localhost/recipehub/api/forgot-password.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email })
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || 'Password reset failed');
        }

        submitBtn.innerHTML = '<i class="fas fa-check mr-2"></i>Email Sent!';
        submitBtn.classList.add("bg-green-500");

        setTimeout(() => {
          showNotification(data.message, data.type);
          document.getElementById("resetEmail").value = "";
          closeForgotPasswordModal();
          submitBtn.innerHTML = '<i class="fas fa-paper-plane mr-2"></i>Send Reset Link';
          submitBtn.classList.remove("bg-green-500");
          submitBtn.disabled = false;
        }, 1500);
      } catch (error) {
        submitBtn.innerHTML = '<i class="fas fa-paper-plane mr-2"></i>Send Reset Link';
        submitBtn.disabled = false;
        showNotification(error.message, "error");
      }
    });
  }

  // Keyboard shortcuts for forgot password modal 
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (forgotPasswordModal && !forgotPasswordModal.classList.contains("hidden")) {
        closeForgotPasswordModal();
      }
    }
  });
});