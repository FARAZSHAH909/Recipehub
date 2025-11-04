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

  // Get recipe ID from URL
  const urlParams = new URLSearchParams(window.location.search);
  const recipeId = urlParams.get('id');

  if (!recipeId) {
    displayError("No recipe ID provided");
    return;
  }

  // Initialize localStorage for this recipe
  const likesKey = `recipe_${recipeId}_likes`;
  const ratingsKey = `recipe_${recipeId}_ratings`;
  const commentsKey = `recipe_${recipeId}_comments`;

  if (!localStorage.getItem(likesKey)) {
    localStorage.setItem(likesKey, JSON.stringify({ liked: false, count: 0 }));
  }
  if (!localStorage.getItem(ratingsKey)) {
    localStorage.setItem(ratingsKey, JSON.stringify([]));
  }
  if (!localStorage.getItem(commentsKey)) {
    localStorage.setItem(commentsKey, JSON.stringify([]));
  }

  // Fetch recipe details
  fetch(`http://localhost/recipehub/api/recipe-detail.php?id=${recipeId}`)
    .then(response => {
      if (!response.ok) {
        return response.text().then(text => {
          throw new Error(`Network response was not ok: ${response.status} ${text}`);
        });
      }
      return response.json();
    })
    .then(data => {
      if (data.status === 'success') {
        loadRecipeDetails(data.data);
        loadComments(recipeId); // Load comments from localStorage
      } else {
        displayError(data.message || "Failed to load recipe");
      }
    })
    .catch(error => {
      console.error('Error fetching recipe:', error);
      displayError(`Error loading recipe: ${error.message}`);
    });

  // Serving size adjuster
  let currentServing = 4;
  let baseServings = 4;
  let baseIngredients = {};

  const decreaseBtn = document.getElementById("decreaseServing");
  const increaseBtn = document.getElementById("increaseServing");
  const currentServingDisplay = document.getElementById("currentServing");
  const servingCountDisplay = document.getElementById("servingCount");

  if (decreaseBtn && increaseBtn) {
    decreaseBtn.addEventListener("click", () => {
      if (currentServing > 1) {
        currentServing--;
        updateServings();
      }
    });

    increaseBtn.addEventListener("click", () => {
      if (currentServing < 12) {
        currentServing++;
        updateServings();
      }
    });
  }

  function updateServings() {
    if (currentServingDisplay) currentServingDisplay.textContent = currentServing;
    if (servingCountDisplay) servingCountDisplay.textContent = currentServing;

    const ingredientsList = document.getElementById("ingredientsList");
    if (ingredientsList) {
      const ingredients = ingredientsList.querySelectorAll("span[data-amount]");
      ingredients.forEach((ingredient) => {
        const baseAmount = Number.parseFloat(ingredient.dataset.amount);
        if (!isNaN(baseAmount)) {
          const newAmount = Math.round((baseAmount * currentServing) / baseServings * 10) / 10;
          const unit = ingredient.dataset.unit || '';
          ingredient.textContent = `${newAmount}${unit}`;
        }
      });
    }
  }

  // Ingredient checkboxes
  function initializeCheckboxes() {
    const ingredientCheckboxes = document.querySelectorAll('#ingredientsList input[type="checkbox"]');
    ingredientCheckboxes.forEach((checkbox) => {
      checkbox.addEventListener("change", function () {
        const span = this.nextElementSibling;
        if (this.checked) {
          span.style.textDecoration = "line-through";
          span.style.opacity = "0.6";
        } else {
          span.style.textDecoration = "none";
          span.style.opacity = "1";
        }
      });
    });
  }

  // Heart (Like) button interaction
  function initializeLikeButton() {
    const likeButton = document.querySelector('.like-button');
    if (likeButton) {
      // Set initial state from localStorage
      const likeData = JSON.parse(localStorage.getItem(likesKey));
      likeButton.querySelector('i').classList.toggle('far', !likeData.liked);
      likeButton.querySelector('i').classList.toggle('fas', likeData.liked);

      likeButton.addEventListener('click', () => {
        const likeData = JSON.parse(localStorage.getItem(likesKey));
        likeData.liked = !likeData.liked;
        likeData.count = likeData.liked ? likeData.count + 1 : likeData.count - 1;
        if (likeData.count < 0) likeData.count = 0;

        localStorage.setItem(likesKey, JSON.stringify(likeData));
        likeButton.querySelector('i').classList.toggle('far', !likeData.liked);
        likeButton.querySelector('i').classList.toggle('fas', likeData.liked);

        // Update like count in UI
        const ratingContainer = document.querySelector('.recipe-hero .flex.items-center');
        if (ratingContainer) {
          const currentRating = ratingContainer.querySelector('span').textContent.match(/(\d+\.\d+)/)?.[1] || '0.0';
          ratingContainer.innerHTML = `
            <div class="flex text-yellow-300 text-2xl">${generateStars(parseFloat(currentRating))}</div>
            <span class="text-white/90 text-lg font-semibold">${currentRating} (${likeData.count} likes)</span>
          `;
        }
      });
    }
  }

  // Share button interaction
  function initializeShareButton(recipe) {
    const shareButton = document.querySelector('.share-button');
    if (shareButton) {
      shareButton.addEventListener('click', async () => {
        // Generate comprehensive recipe summary
        const ingredientsText = recipe.ingredients.map(ing => `- ${ing.amount} ${ing.name}`).join('\n');
        const instructionsText = recipe.instructions.map((inst, index) => `${index + 1}. ${inst.instruction}`).join('\n');
        const shareText = `🍽️ ${recipe.title}\n\n` +
                          `Description: ${recipe.description}\n\n` +
                          `Prep Time: ${recipe.prepTime} min\n` +
                          `Cook Time: ${recipe.cookTime} min\n` +
                          `Servings: ${recipe.servings}\n` +
                          `Difficulty: ${recipe.difficulty}\n\n` +
                          `Ingredients:\n${ingredientsText}\n\n` +
                          `Instructions:\n${instructionsText}\n\n` +
                          `Check it out on RecipeHub: ${window.location.href}`;

        const shareData = {
          title: recipe.title,
          text: shareText,
          url: window.location.href
        };

        if (navigator.share) {
          try {
            await navigator.share(shareData);
          } catch (error) {
            console.error('Error sharing:', error);
            alert('Failed to share. Please try the fallback option.');
          }
        } else {
          // Fallback: Open a share dialog with social media links including WhatsApp
          const shareUrl = encodeURIComponent(window.location.href);
          const shareTextEncoded = encodeURIComponent(shareText);
          const shareDialog = document.createElement('div');
          shareDialog.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
          shareDialog.innerHTML = `
            <div class="bg-white rounded-2xl p-6 max-w-sm w-full">
              <h3 class="text-lg font-bold mb-4">Share Recipe</h3>
              <p class="text-gray-600 mb-4">Copy the recipe or share via social media:</p>
              <textarea class="w-full p-4 border-2 border-gray-200 rounded-2xl mb-4 text-sm" rows="5" readonly>${shareText}</textarea>
              <button class="w-full bg-blue-500 text-white py-2 rounded-lg mb-4 hover:bg-blue-600" onclick="navigator.clipboard.writeText(this.previousElementSibling.value).then(() => alert('Copied to clipboard!'))">Copy to Clipboard</button>
              <div class="flex space-x-4">
                <a href="https://wa.me/?text=${shareTextEncoded}" target="_blank" class="text-green-500 hover:text-green-600">
                  <i class="fab fa-whatsapp text-2xl"></i>
                </a>
                <a href="https://www.facebook.com/sharer/sharer.php?u=${shareUrl}&text=${shareTextEncoded}" target="_blank" class="text-blue-600 hover:text-blue-800">
                  <i class="fab fa-facebook-f text-2xl"></i>
                </a>
                <a href="https://twitter.com/intent/tweet?url=${shareUrl}&text=${shareTextEncoded}" target="_blank" class="text-blue-400 hover:text-blue-600">
                  <i class="fab fa-twitter text-2xl"></i>
                </a>
                <a href="https://www.linkedin.com/shareArticle?url=${shareUrl}&title=${encodeURIComponent(recipe.title)}" target="_blank" class="text-blue-700 hover:text-blue-900">
                  <i class="fab fa-linkedin-in text-2xl"></i>
                </a>
              </div>
              <button class="mt-6 w-full bg-gray-200 text-gray-800 py-2 rounded-lg hover:bg-gray-300" onclick="this.parentElement.parentElement.remove()">Close</button>
            </div>
          `;
          document.body.appendChild(shareDialog);
        }
      });
    }
  }

  // Rating stars interaction
  let selectedRating = 0;
  function initializeRatingStars() {
    const ratingStars = document.querySelectorAll("#ratingStars i");
    const submitReviewBtn = document.querySelector('.reviews-container button');
    const reviewTextarea = document.getElementById('reviewText');

    ratingStars.forEach((star, index) => {
      star.addEventListener("mouseenter", () => {
        highlightStars(index + 1);
      });

      star.addEventListener("mouseleave", () => {
        highlightStars(selectedRating);
      });

      star.addEventListener("click", () => {
        selectedRating = index + 1;
        highlightStars(selectedRating);
      });
    });

    // Submit rating and review
    if (submitReviewBtn && reviewTextarea) {
      submitReviewBtn.addEventListener("click", () => {
        if (selectedRating === 0) {
          alert("Please select a rating before submitting.");
          return;
        }

        const review = reviewTextarea.value.trim();
        submitReviewBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Submitting...';
        submitReviewBtn.disabled = true;

        // Store rating
        const ratings = JSON.parse(localStorage.getItem(ratingsKey));
        const existingRatingIndex = ratings.findIndex(r => r.user_id === 1); // Replace with actual user ID
        const newRating = {
          user_id: 1, // Replace with actual user ID
          rating: selectedRating,
          created_at: new Date().toISOString()
        };
        if (existingRatingIndex >= 0) {
          ratings[existingRatingIndex] = newRating;
        } else {
          ratings.push(newRating);
        }
        localStorage.setItem(ratingsKey, JSON.stringify(ratings));

        // Store comment if provided
        if (review) {
          const comments = JSON.parse(localStorage.getItem(commentsKey));
          comments.push({
            user_id: 1, // Replace with actual user ID
            text: review,
            created_at: new Date().toISOString(),
            author: "Anonymous User", // Replace with actual user name
            author_initials: "AU" // Replace with actual initials
          });
          localStorage.setItem(commentsKey, JSON.stringify(comments));
        }

        alert("Rating submitted successfully!");
        selectedRating = 0;
        highlightStars(0);
        reviewTextarea.value = '';
        submitReviewBtn.innerHTML = '<i class="fas fa-paper-plane mr-2"></i>Submit Review';
        submitReviewBtn.classList.replace("bg-gray-500", "bg-gradient-to-r");
        submitReviewBtn.classList.add("from-orange-500", "to-pink-500");
        submitReviewBtn.disabled = false;

        // Update UI with new rating and comments
        loadRecipeDetails({ ...currentRecipe, ratings });
        loadComments(recipeId);
      });
    }
  }

  function highlightStars(rating) {
    const ratingStars = document.querySelectorAll("#ratingStars i");
    ratingStars.forEach((star, index) => {
      if (index < rating) {
        star.classList.remove("far");
        star.classList.add("fas");
      } else {
        star.classList.remove("fas");
        star.classList.add("far");
      }
    });
  }

  // Load comments from localStorage
  function loadComments(recipeId) {
    const commentsList = document.querySelector('.comments-list');
    const comments = JSON.parse(localStorage.getItem(commentsKey)) || [];
    if (commentsList) {
      commentsList.innerHTML = comments.length > 0
        ? comments.map(comment => `
            <div class="border-b border-gray-100 pb-8">
              <div class="flex items-start space-x-4">
                <div class="w-16 h-16 bg-gradient-to-r from-blue-400 to-purple-500 text-white rounded-2xl flex items-center justify-center font-bold text-xl shadow-lg">
                  ${comment.author_initials}
                </div>
                <div class="flex-1">
                  <div class="flex items-center space-x-3 mb-3">
                    <h4 class="font-bold text-gray-800 text-lg">${comment.author}</h4>
                    <span class="text-gray-500 text-sm">${new Date(comment.created_at).toLocaleDateString()}</span>
                  </div>
                  <p class="text-gray-700 leading-relaxed text-lg">${comment.text}</p>
                </div>
              </div>
            </div>
          `).join('')
        : '<p class="text-gray-600 text-center">No comments yet. Be the first to leave a review!</p>';
    }
  }

  let currentRecipe = null;
  // Load recipe details
  function loadRecipeDetails(recipe) {
    currentRecipe = recipe;
    document.title = `${recipe.title} - RecipeHub`;
    
    // Update hero section
    const heroImage = document.querySelector('.recipe-hero img');
    if (heroImage) heroImage.src = recipe.image;
    
    const heroTitle = document.querySelector('.recipe-hero h1');
    if (heroTitle) heroTitle.textContent = recipe.title;
    
    const heroDescription = document.querySelector('.recipe-hero p.text-xl');
    if (heroDescription) heroDescription.textContent = recipe.description;
    
    const chefInitials = document.querySelector('.recipe-hero .w-12.h-12 span');
    if (chefInitials) {
      const initials = recipe.chef.split(' ').map(n => n[0]).join('');
      chefInitials.textContent = initials;
    }
    
    const chefName = document.querySelector('.recipe-hero div > div > p.font-semibold');
    if (chefName) chefName.textContent = recipe.chef;
    
    // Update stats
    const prepTime = document.querySelector('.recipe-stats .prep-time');
    if (prepTime) prepTime.textContent = `${recipe.prepTime} min`;
    
    const cookTime = document.querySelector('.recipe-stats .cook-time');
    if (cookTime) cookTime.textContent = `${recipe.cookTime} min`;
    
    if (servingCountDisplay) servingCountDisplay.textContent = recipe.servings;
    if (currentServingDisplay) currentServingDisplay.textContent = recipe.servings;
    
    const difficulty = document.querySelector('.recipe-stats .difficulty');
    if (difficulty) difficulty.textContent = recipe.difficulty;
    
    // Update rating and likes from localStorage
    const ratings = JSON.parse(localStorage.getItem(ratingsKey)) || [];
    const likeData = JSON.parse(localStorage.getItem(likesKey)) || { count: 0 };
    const averageRating = ratings.length > 0 ? (ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length).toFixed(1) : '0.0';
    const ratingContainer = document.querySelector('.recipe-hero .flex.items-center');
    if (ratingContainer) {
      const stars = generateStars(parseFloat(averageRating));
      ratingContainer.innerHTML = `
        <div class="flex text-yellow-300 text-2xl">${stars}</div>
        <span class="text-white/90 text-lg font-semibold">${averageRating} (${likeData.count} likes)</span>
      `;
    }

    // Update servings for adjuster
    currentServing = recipe.servings;
    baseServings = recipe.servings;
    baseIngredients = {};
    recipe.ingredients.forEach(ing => {
      if (ing.numeric_amount) {
        baseIngredients[ing.name] = ing.numeric_amount;
      }
    });

    // Update ingredients
    const ingredientsList = document.getElementById("ingredientsList");
    if (ingredientsList) {
      ingredientsList.innerHTML = recipe.ingredients.map(ingredient => `
        <li class="flex items-center group p-3 rounded-xl hover:bg-gray-50 transition-all duration-300">
          <input type="checkbox" class="mr-4 w-5 h-5 text-orange-500 rounded-lg focus:ring-orange-500 focus:ring-2">
          <span data-amount="${ingredient.numeric_amount || ''}" data-unit="${ingredient.amount.replace(/^\d+(\.\d+)?/, '').trim()}" 
                class="text-gray-700 font-medium group-hover:text-gray-900 transition-colors duration-300">
            ${ingredient.amount}
          </span>
        </li>
      `).join('');
      initializeCheckboxes();
    }

    // Update instructions
    const instructionsContainer = document.querySelector('.instructions-container');
    if (instructionsContainer) {
      instructionsContainer.innerHTML = recipe.instructions.map((instruction, index) => `
        <div class="flex group slide-in" style="animation-delay: ${index * 0.1}s;">
          <div class="flex-shrink-0 w-12 h-12 step-number text-white rounded-2xl flex items-center justify-center font-bold text-lg mr-6 shadow-lg">${instruction.step_number}</div>
          <div class="flex-1 pt-2">
            <p class="text-gray-700 text-lg leading-relaxed group-hover:text-gray-900 transition-colors duration-300">${instruction.instruction}</p>
          </div>
        </div>
      `).join('');
    }

    // Initialize buttons
    initializeLikeButton();
    initializeShareButton(recipe);
    initializeRatingStars();
  }

  // Display error message
  function displayError(message) {
    const mainContent = document.querySelector('main');
    if (mainContent) {
      mainContent.innerHTML = `
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div class="bg-white rounded-3xl shadow-2xl p-8 border border-gray-100 text-center">
            <h2 class="text-2xl font-bold text-red-500 mb-4">Error</h2>
            <p class="text-gray-600">${message}</p>
            <a href="index.html" class="mt-6 inline-block bg-gradient-to-r from-orange-500 to-pink-500 text-white px-6 py-3 rounded-xl font-semibold hover:shadow-lg transform hover:scale-105 transition-all duration-300">
              Return to Home
            </a>
          </div>
        </div>
      `;
    }
  }

  // Generate stars for rating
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

  // Smooth scrolling for internal links
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute("href"));
      if (target) {
        target.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
    });
  });
});