// JavaScript for cooking-tips.html
document.addEventListener("DOMContentLoaded", () => {
  // Mobile menu toggle
  const mobileMenuBtn = document.getElementById("mobileMenuBtn")
  const mobileMenu = document.getElementById("mobileMenu")

  if (mobileMenuBtn && mobileMenu) {
    mobileMenuBtn.addEventListener("click", () => {
      mobileMenu.classList.toggle("hidden")
    })
  }

  // Accordion functionality
  const accordionTriggers = document.querySelectorAll(".accordion-trigger")

  accordionTriggers.forEach((trigger) => {
    trigger.addEventListener("click", function () {
      const content = this.nextElementSibling
      const icon = this.querySelector("i")

      // Close all other accordions
      accordionTriggers.forEach((otherTrigger) => {
        if (otherTrigger !== this) {
          const otherContent = otherTrigger.nextElementSibling
          const otherIcon = otherTrigger.querySelector("i")
          otherContent.classList.remove("active")
          otherIcon.style.transform = "rotate(0deg)"
        }
      })

      // Toggle current accordion
      if (content.classList.contains("active")) {
        content.classList.remove("active")
        icon.style.transform = "rotate(0deg)"
      } else {
        content.classList.add("active")
        icon.style.transform = "rotate(180deg)"
      }
    })
  })

  // Tip card interactions
  const tipCards = document.querySelectorAll(".card-hover")

  tipCards.forEach((card) => {
    card.addEventListener("click", function () {
      const tipTitle = this.querySelector("h3").textContent
      console.log(`Opening tip: ${tipTitle}`)

      // Add click animation
      this.style.transform = "scale(0.98)"
      setTimeout(() => {
        this.style.transform = ""
      }, 150)
    })
  })

  // Search functionality
  const searchInput = document.querySelector('input[placeholder="Search cooking tips..."]')
  if (searchInput) {
    searchInput.addEventListener("input", function () {
      const query = this.value.toLowerCase()
      console.log(`Searching for: ${query}`)
      // Add search logic here
    })
  }

  // Newsletter form
  const newsletterForm = document.querySelector("form")
  if (newsletterForm) {
    newsletterForm.addEventListener("submit", (e) => {
      e.preventDefault()
      const email = newsletterForm.querySelector('input[type="email"]').value
      const submitBtn = newsletterForm.querySelector('button[type="submit"]')

      if (email) {
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Subscribing...'
        submitBtn.disabled = true

        setTimeout(() => {
          submitBtn.innerHTML = '<i class="fas fa-check"></i> Subscribed!'
          submitBtn.classList.add("bg-green-500")

          setTimeout(() => {
            alert("Thank you for subscribing to our cooking tips!")
            newsletterForm.querySelector('input[type="email"]').value = ""
            submitBtn.innerHTML = "Subscribe Now"
            submitBtn.classList.remove("bg-green-500")
            submitBtn.disabled = false
          }, 1500)
        }, 2000)
      }
    })
  }

  // Animate elements on scroll
  const observerOptions = {
    threshold: 0.1,
    rootMargin: "0px 0px -50px 0px",
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = "1"
        entry.target.style.transform = "translateX(0)"
      }
    })
  }, observerOptions)

  // Observe slide-in elements
  document.querySelectorAll(".slide-in-left, .slide-in-right").forEach((el) => {
    el.style.opacity = "0"
    if (el.classList.contains("slide-in-left")) {
      el.style.transform = "translateX(-50px)"
    } else {
      el.style.transform = "translateX(50px)"
    }
    el.style.transition = "all 0.6s ease"
    observer.observe(el)
  })

  // Video tutorial buttons
  const videoButtons = document.querySelectorAll('button:contains("Watch")')
  videoButtons.forEach((button) => {
    button.addEventListener("click", () => {
      console.log("Opening video tutorial...")
      // Add video modal or navigation logic here
    })
  })
})
