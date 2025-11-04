document.addEventListener("DOMContentLoaded", () => {
  // Mobile menu toggle
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const mobileMenu = document.getElementById("mobileMenu");

  if (mobileMenuBtn && mobileMenu) {
    mobileMenuBtn.addEventListener("click", () => {
      mobileMenu.classList.toggle("hidden");
      if (!mobileMenu.classList.contains("hidden")) {
        mobileMenu.style.opacity = "0";
        mobileMenu.style.transform = "translateY(-10px)";
        setTimeout(() => {
          mobileMenu.style.transition = "all 0.3s ease";
          mobileMenu.style.opacity = "1";
          mobileMenu.style.transform = "translateY(0)";
        }, 10);
      }
    });
  }

  // Enhanced search functionality
  const searchInput = document.getElementById("searchInput");
  if (searchInput) {
    searchInput.addEventListener("keypress", function (e) {
      if (e.key === "Enter") {
        const query = this.value.trim();
        if (query) {
          this.style.background = "linear-gradient(90deg, #f3f4f6 25%, #e5e7eb 50%, #f3f4f6 75%)";
          this.style.backgroundSize = "200% 100%";
         this.style.animation = "loading 1.5s infinite";
          setTimeout(() => {
            window.location.href = `browse-recipes.html?search=${encodeURIComponent(query)}`;
          }, 500);
        }
      }
    });

    searchInput.addEventListener("focus", function () {
      this.parentElement.style.transform = "scale(1.02)";
    });

    searchInput.addEventListener("blur", function () {
      this.parentElement.style.transform = "scale(1)";
    });
  }

  // Newsletter form with enhanced animation
  const newsletterForm = document.getElementById("newsletterForm");
  if (newsletterForm) {
    newsletterForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = document.getElementById("emailInput").value;
      const submitBtn = newsletterForm.querySelector('button[type="submit"]');

      if (email) {
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Subscribing...';
        submitBtn.disabled = true;

        setTimeout(() => {
          submitBtn.innerHTML = '<i class="fas fa-check"></i> Subscribed!';
          submitBtn.classList.add("bg-green-500");

          setTimeout(() => {
            alert("Thank you for subscribing to our newsletter!");
            document.getElementById("emailInput").value = "";
            submitBtn.innerHTML = "Subscribe Now";
            submitBtn.classList.remove("bg-green-500");
            submitBtn.disabled = false;
          }, 1500);
        }, 2000);
      }
    });
  }

  // Enhanced category cards with stagger animation
  const categoryCards = document.querySelectorAll(".category-card");
  const observerOptions = {
    threshold: 0.1,
    rootMargin: "0px 0px -50px 0px",
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, index) => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          entry.target.style.opacity = "1";
          entry.target.style.transform = "translateY(0)";
        }, index * 100);
      }
    });
  }, observerOptions);

  categoryCards.forEach((card) => {
    card.style.opacity = "0";
    card.style.transform = "translateY(30px)";
    card.style.transition = "all 0.6s ease";
    observer.observe(card);

    card.addEventListener("click", function () {
      this.style.transform = "scale(0.95)";
      setTimeout(() => {
        this.style.transform = "scale(1)";
        const categoryName = this.querySelector("h3").textContent.toLowerCase();
        window.location.href = `browse-recipes.html?category=${categoryName}`;
      }, 150);
    });
  });

  // Load recipes from API
  loadAllRecipes();
  loadRecentRecipes();

  // Add scroll-triggered animations
  addScrollAnimations();

  // Add keyboard shortcuts
  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "k") {
      e.preventDefault();
      searchInput?.focus();
    }
  });
});

function loadAllRecipes() {
  const tableBody = document.getElementById("recipeTableBody");
  if (!tableBody) return;

  tableBody.innerHTML = `<tr><td colspan="8" class="text-center py-4 text-gray-600">Loading recipes...</td></tr>`;

  fetch('http://localhost/recipehub/api/recipes.php')
    .then(response => {
      if (!response.ok) {
        return response.text().then(text => {
          throw new Error(`Network response was not ok: ${response.status} ${text}`);
        });
      }
      return response.json();
    })
    .then(data => {
      if (data.status === 'success' && data.data.length > 0) {
        tableBody.innerHTML = data.data.map((recipe, index) => `
          <tr class="table-row table-row-hover border-b border-gray-200 cursor-pointer animate-on-scroll"
              onclick="viewRecipe(${recipe.id})"
              style="animation-delay: ${index * 100}ms;">
            <td class="px-6 py-4 text-gray-800 font-medium">${recipe.title}</td>
            <td class="px-6 py-4 text-gray-600 text-sm">${recipe.description}</td>
            <td class="px-6 py-4 text-gray-600">${recipe.cookTime} min</td>
            <td class="px-6 py-4 text-gray-600">${recipe.difficulty}</td>
            <td class="px-6 py-4 flex items-center">
              <div class="flex text-yellow-400 mr-2">${generateStars(recipe.rating)}</div>
              <span class="text-gray-600">${recipe.rating}</span>
            </td>
            <td class="px-6 py-4 text-gray-600">${recipe.category}</td>
            <td class="px-6 py-4 text-gray-600">${recipe.chef}</td>
            <td class="px-6 py-4 text-gray-600">
              <i class="fas fa-heart text-red-500 mr-1"></i>${recipe.likes}
            </td>
          </tr>
        `).join('');

        // Apply scroll animations to table rows
        const rows = document.querySelectorAll('.animate-on-scroll');
        const rowObserver = new IntersectionObserver((entries) => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              entry.target.classList.add('visible');
            }
          });
        }, observerOptions);

        rows.forEach(row => rowObserver.observe(row));
      } else {
        tableBody.innerHTML = `<tr><td colspan="8" class="text-center py-4 text-gray-600">No recipes found.</td></tr>`;
      }
    })
    .catch(error => {
      console.error('Error fetching recipes:', error);
      tableBody.innerHTML = `<tr><td colspan="8" class="text-center py-4 text-red-500">Error loading recipes: ${error.message}</td></tr>`;
    });
}

function loadRecentRecipes() {
  const container = document.getElementById("recentRecipes");
  if (!container) return;

  container.innerHTML = `<p class="text-center py-4 text-gray-600">Loading recent recipes...</p>`;

  fetch('http://localhost/recipehub/api/recipes.php')
    .then(response => {
      if (!response.ok) {
        return response.text().then(text => {
          throw new Error(`Network response was not ok: ${response.status} ${text}`);
        });
      }
      return response.json();
    })
    .then(data => {
      if (data.status === 'success' && data.data.length > 0) {
        const recentRecipes = data.data.slice(0, 4); // Limit to 4 recent recipes
        container.innerHTML = recentRecipes.map((recipe, index) => `
          <div class="group bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-500 cursor-pointer card-hover border border-gray-100" 
               onclick="viewRecipe(${recipe.id})"
               style="opacity: 0; transform: translateY(30px); animation: slideUp 0.6s ease forwards; animation-delay: ${index * 0.1}s;">
            <div class="relative overflow-hidden">
              <img src="${recipe.image}" alt="${recipe.title}" class="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-700">
              <div class="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-full text-xs font-semibold text-gray-700">
                <i class="fas fa-heart text-red-500 mr-1"></i>${recipe.likes}
              </div>
            </div>
            <div class="p-6">
              <h3 class="font-bold text-gray-800 mb-2 group-hover:text-orange-500 transition-colors duration-300">${recipe.title}</h3>
              <p class="text-sm text-gray-600 mb-4 leading-relaxed">${recipe.description}</p>
              <div class="flex items-center justify-between">
                <div class="flex items-center text-sm text-gray-500">
                  <i class="fas fa-clock mr-1 text-orange-500"></i>
                  <span>${recipe.cookTime} min</span>
                </div>
                <div class="flex items-center">
                  <div class="flex text-yellow-400 text-sm mr-1">
                    ${generateStars(recipe.rating)}
                  </div>
                  <span class="text-sm text-gray-600">${recipe.rating}</span>
                </div>
              </div>
            </div>
          </div>
        `).join('');
      } else {
        container.innerHTML = `<p class="text-center text-gray-600">No recent recipes found.</p>`;
      }
    })
    .catch(error => {
      console.error('Error fetching recent recipes:', error);
      container.innerHTML = `<p class="text-center text-red-500">Error loading recent recipes: ${error.message}</p>`;
    });
}

function generateStars(rating) {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 !== 0;
  let stars = "";

  for (let i = 0; i < fullStars; i++) {
    stars += '<i class="fas fa-star"></i>';
  }

  if (hasHalfStar) {
    stars += '<i class="fas fa-star-half-alt"></i>';
  }

  const emptyStars = 5 - Math.ceil(rating);
  for (let i = 0; i < emptyStars; i++) {
    stars += '<i class="far fa-star"></i>';
  }

  return stars;
}

function addScrollAnimations() {
  const style = document.createElement("style");
  style.textContent = `
    @keyframes slideUp {
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
    
    @keyframes loading {
      0% { background-position: 200% 0; }
      100% { background-position: -200% 0; }
    }
    
    .animate-on-scroll {
      opacity: 0;
      transform: translateY(30px);
      transition: all 0.6s ease;
    }
    
    .animate-on-scroll.visible {
      opacity: 1;
      transform: translateY(0);
    }
  `;
  document.head.appendChild(style);
}

function viewRecipe(id) {
  const clickedCard = event.currentTarget;
  clickedCard.style.transform = "scale(0.98)";
  clickedCard.style.opacity = "0.8";

  setTimeout(() => {
    window.location.href = `recipe-detail.html?id=${id}`;
  }, 200);
}