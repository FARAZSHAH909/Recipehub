document.addEventListener("DOMContentLoaded", () => {
  console.log("browse-recipes.js loaded"); // Debug

  // Initialize state
  let currentPage = 1;
  const recipesPerPage = 6;
  let allRecipes = [];
  let totalRecipes = 0;

  // DOM elements
  const filterCheckboxes = document.querySelectorAll(".filter-checkbox");
  const sortSelect = document.getElementById("sortSelect");
  const searchInput = document.getElementById("searchInput");
  const clearFiltersBtn = document.getElementById("clearFilters");
  const loadMoreBtn = document.getElementById("loadMoreBtn");
  const recipeGrid = document.getElementById("recipeGrid");
  const resultsCount = document.getElementById("resultsCount");

  // Fetch recipes from API
  async function fetchRecipes() {
    const activeFilters = {
      category: [],
      time: [],
      difficulty: [],
      rating: [],
    };

    // Collect active filters
    filterCheckboxes.forEach((checkbox) => {
      if (checkbox.checked) {
        const filterType = checkbox.dataset.filter;
        const filterValue = checkbox.dataset.value;
        activeFilters[filterType].push(filterValue);
      }
    });

    // Build query parameters
    const params = new URLSearchParams();
    if (searchInput.value) params.append("search", searchInput.value);
    if (activeFilters.category.length) params.append("category", activeFilters.category.join(","));
    if (activeFilters.time.length) params.append("time", activeFilters.time.join(","));
    if (activeFilters.difficulty.length) params.append("difficulty", activeFilters.difficulty.join(","));
    if (activeFilters.rating.length) params.append("rating", activeFilters.rating.join(","));
    params.append("sort", sortSelect.value);
    params.append("page", currentPage);
    params.append("perPage", recipesPerPage);

    console.log("Fetching recipes with params:", params.toString()); // Debug

    try {
      const response = await fetch(`/recipehub/api/browse-recipes.php?${params.toString()}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      console.log("Response status:", response.status); // Debug

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Fetch recipes failed with status:", response.status, "Response:", errorText); // Debug
        throw new Error(`HTTP error! Status: ${response.status}, Response: ${errorText}`);
      }

      const text = await response.text(); // Get raw response
      console.log("Raw response:", text); // Debug
      let data;
      try {
        data = JSON.parse(text);
        console.log("Parsed data:", data); // Debug
      } catch (jsonError) {
        console.error("JSON parse error:", jsonError.message, "Raw response:", text); // Debug
        throw new Error(`JSON parse error: ${jsonError.message}`);
      }

      if (data.status !== 'success') {
        console.error("API error:", data.message); // Debug
        throw new Error(`API error: ${data.message}`);
      }

      if (!Array.isArray(data.recipes)) {
        console.error("No recipes array in response:", data); // Debug
        throw new Error("No recipes array in response");
      }

      allRecipes = data.recipes;
      totalRecipes = data.total;
      displayRecipes();
    } catch (error) {
      console.error("Error fetching recipes:", error); // Debug
      if (resultsCount) resultsCount.textContent = `Error loading recipes: ${error.message}`;
      alert(`Error fetching recipes: ${error.message}`);
    }
  }

  // Apply filters
  function applyFilters() {
    currentPage = 1;
    recipeGrid.innerHTML = "";
    fetchRecipes();
  }

  // Sort functionality
  if (sortSelect) {
    sortSelect.addEventListener("change", () => {
      console.log("Sort changed to:", sortSelect.value); // Debug
      currentPage = 1;
      recipeGrid.innerHTML = "";
      fetchRecipes();
    });
  }

  // Search functionality
  if (searchInput) {
    searchInput.addEventListener("input", () => {
      console.log("Search input:", searchInput.value); // Debug
      applyFilters();
    });
  }

  // Filter functionality
  filterCheckboxes.forEach((checkbox) => {
    checkbox.addEventListener("change", () => {
      console.log(`Filter changed: ${checkbox.dataset.filter}=${checkbox.dataset.value}, checked: ${checkbox.checked}`); // Debug
      applyFilters();
    });
  });

  // Clear filters
  if (clearFiltersBtn) {
    clearFiltersBtn.addEventListener("click", () => {
      console.log("Clear filters clicked"); // Debug
      filterCheckboxes.forEach((checkbox) => {
        checkbox.checked = false;
      });
      if (searchInput) searchInput.value = "";
      applyFilters();
    });
  }

  // Load more functionality
  if (loadMoreBtn) {
    loadMoreBtn.addEventListener("click", () => {
      console.log("Load more clicked, page:", currentPage + 1); // Debug
      currentPage++;
      fetchRecipes();
    });
  }

  // Display recipes
  function displayRecipes() {
    if (!recipeGrid || !resultsCount) {
      console.error("Missing recipeGrid or resultsCount elements"); // Debug
      return;
    }

    const startIndex = (currentPage - 1) * recipesPerPage;
    const endIndex = currentPage * recipesPerPage;
    const recipesToShow = allRecipes.slice(0, endIndex);

    if (currentPage === 1) {
      recipeGrid.innerHTML = "";
    }

    const newRecipesHTML = recipesToShow
      .slice(startIndex)
      .map(
        (recipe) => `
          <div class="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition duration-300 cursor-pointer card-hover fade-in-up" onclick="viewRecipe(${recipe.id})">
            <img src="${recipe.image}" alt="${recipe.title}" class="w-full h-48 object-cover">
            <div class="p-4">
              <h3 class="font-semibold text-gray-800 mb-2">${recipe.title}</h3>
              <p class="text-sm text-gray-600 mb-3">${recipe.description}</p>
              <div class="flex items-center justify-between mb-2">
                <div class="flex items-center text-sm text-gray-500">
                  <i class="fas fa-clock mr-1"></i>
                  <span>${recipe.cookTime} min</span>
                </div>
                <span class="text-xs bg-gray-200 text-gray-700 px-2 py-1 rounded">${recipe.difficulty}</span>
              </div>
              <div class="flex items-center justify-between">
                <div class="flex text-yellow-400">
                  ${generateStars(recipe.rating)}
                </div>
                <span class="text-sm text-gray-500">${recipe.rating.toFixed(1)}</span>
              </div>
            </div>
          </div>
        `
      )
      .join("");

    recipeGrid.innerHTML += newRecipesHTML;
    resultsCount.textContent = `Showing ${Math.min(endIndex, totalRecipes)} of ${totalRecipes} recipes`;

    if (loadMoreBtn) {
      loadMoreBtn.style.display = endIndex >= totalRecipes ? "none" : "block";
    }
  }

  // Generate star ratings
  function generateStars(rating) {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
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

  // View recipe
  function viewRecipe(id) {
    console.log("Navigating to recipe:", id); // Debug
    window.location.href = `recipe-detail.html?id=${id}`;
  }

  // Handle URL parameters
  const urlParams = new URLSearchParams(window.location.search);
  const searchParam = urlParams.get("search");
  const categoryParam = urlParams.get("category");

  if (searchParam && searchInput) {
    searchInput.value = searchParam;
    console.log("URL search param:", searchParam); // Debug
  }

  if (categoryParam) {
    const categoryCheckbox = document.querySelector(`input[data-filter="category"][data-value="${categoryParam}"]`);
    if (categoryCheckbox) {
      categoryCheckbox.checked = true;
      console.log("URL category param:", categoryParam); // Debug
    }
  }

  // Initial load
  fetchRecipes();
});