document.addEventListener("DOMContentLoaded", () => {
  // Mobile menu toggle
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const mobileMenu = document.getElementById("mobileMenu");

  if (mobileMenuBtn && mobileMenu) {
    mobileMenuBtn.addEventListener("click", () => {
      mobileMenu.classList.toggle("hidden");
    });
  }

  // Modal elements
  const createCollectionModal = document.getElementById("createCollectionModal");
  const createCollectionContent = document.getElementById("createCollectionContent");
  const trendingModal = document.getElementById("trendingModal");
  const trendingContent = document.getElementById("trendingContent");

  // Create Collection Modal
  const createCollectionBtn = document.getElementById("createCollectionBtn");
  const closeCreateModal = document.getElementById("closeCreateModal");
  const cancelCreate = document.getElementById("cancelCreate");
  const createCollectionForm = document.getElementById("createCollectionForm");

  // Trending Collections Modal
  const trendingCollectionsBtn = document.getElementById("trendingCollectionsBtn");
  const closeTrendingModal = document.getElementById("closeTrendingModal");

  // Open Create Collection Modal
  if (createCollectionBtn) {
    createCollectionBtn.addEventListener("click", () => {
      openModal(createCollectionModal, createCollectionContent);
    });
  }

  // Open Trending Collections Modal
  if (trendingCollectionsBtn) {
    trendingCollectionsBtn.addEventListener("click", () => {
      loadTrendingCollections();
      openModal(trendingModal, trendingContent);
    });
  }

  // Close modals
  if (closeCreateModal) {
    closeCreateModal.addEventListener("click", () => {
      closeModal(createCollectionModal, createCollectionContent);
    });
  }

  if (closeTrendingModal) {
    closeTrendingModal.addEventListener("click", () => {
      closeModal(trendingModal, trendingContent);
    });
  }

  if (cancelCreate) {
    cancelCreate.addEventListener("click", () => {
      closeModal(createCollectionModal, createCollectionContent);
    });
  }

  // Close modals when clicking outside
  window.addEventListener("click", (e) => {
    if (e.target === createCollectionModal) {
      closeModal(createCollectionModal, createCollectionContent);
    }
    if (e.target === trendingModal) {
      closeModal(trendingModal, trendingContent);
    }
  });

  // Modal functions
  function openModal(modal, content) {
    modal.classList.remove("hidden");
    setTimeout(() => {
      content.style.transform = "scale(1)";
      content.style.opacity = "1";
    }, 10);
    document.body.style.overflow = "hidden";
  }

  function closeModal(modal, content) {
    content.style.transform = "scale(0.95)";
    content.style.opacity = "0";
    setTimeout(() => {
      modal.classList.add("hidden");
      document.body.style.overflow = "auto";
    }, 300);
  }

  // Initialize localStorage with mock data if empty
  function initializeLocalStorage() {
    if (!localStorage.getItem("collections")) {
      const mockCollections = [
        {
          id: 1,
          name: "Italian Classics",
          description: "Traditional Italian recipes",
          recipe_count: 12,
          follower_count: 1500,
          author: "Maria Rossi",
          authorInitials: "MR",
          is_public: true,
          category: "Italian",
          cover_image: null,
          slug: "italian-classics"
        },
        {
          id: 2,
          name: "Vegan Delights",
          description: "Plant-based recipes for everyone",
          recipe_count: 8,
          follower_count: 2300,
          author: "John Green",
          authorInitials: "JG",
          is_public: true,
          category: "Vegan",
          cover_image: null,
          slug: "vegan-delights"
        }
      ];
      localStorage.setItem("collections", JSON.stringify(mockCollections));
    }
    if (!localStorage.getItem("followed_collections")) {
      localStorage.setItem("followed_collections", JSON.stringify([]));
    }
  }

  // Load trending collections from localStorage
  function loadTrendingCollections() {
    initializeLocalStorage();
    const container = document.getElementById("trendingCollectionsList");
    if (!container) return;

    try {
      const collections = JSON.parse(localStorage.getItem("collections") || "[]");
      const followedCollections = JSON.parse(localStorage.getItem("followed_collections") || "[]");

      // Sort by follower_count and limit to 6
      const trendingCollections = collections
        .filter(c => c.is_public)
        .sort((a, b) => b.follower_count - a.follower_count)
        .slice(0, 6);

      const gradients = [
        'from-red-400 to-pink-500',
        'from-green-400 to-teal-500',
        'from-orange-400 to-red-500',
        'from-purple-400 to-pink-500',
        'from-blue-400 to-indigo-500',
        'from-green-400 to-blue-500'
      ];

      container.innerHTML = trendingCollections
        .map((collection, index) => {
          const isFollowing = followedCollections.includes(collection.id);
          return `
            <div class="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer" style="animation: fadeInUp 0.6s ease forwards; animation-delay: ${index * 0.1}s; opacity: 0;">
              <div class="bg-gradient-to-r ${gradients[index % gradients.length]} p-6 text-white relative">
                ${collection.cover_image ? `<img src="${collection.cover_image}" class="w-full h-32 object-cover mb-4 rounded" alt="${collection.name}">` : ''}
                <div class="absolute top-4 right-4 bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-semibold">
                  #${index + 1} This Week
                </div>
                <div class="flex items-center space-x-3 mb-4">
                  <div class="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center font-bold">
                    ${collection.authorInitials}
                  </div>
                  <div>
                    <p class="font-semibold">${collection.author}</p>
                    <p class="text-white/80 text-sm">${(collection.follower_count / 1000).toFixed(1)}k followers</p>
                  </div>
                </div>
                <h3 class="text-xl font-bold mb-2">${collection.name}</h3>
                <p class="text-white/90 text-sm">${collection.description}</p>
              </div>
              <div class="p-6">
                <div class="flex items-center justify-between">
                  <span class="text-gray-600 font-medium">${collection.recipe_count} recipes</span>
                  <div class="flex space-x-2">
                    <button class="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-xl font-semibold transition-all duration-300 text-sm view-collection" data-collection-id="${collection.id}">
                      <i class="fas fa-eye mr-1"></i>View
                    </button>
                    <button class="bg-gradient-to-r ${isFollowing ? 'bg-gray-200 text-gray-700' : gradients[index % gradients.length]} text-white px-4 py-2 rounded-xl font-semibold hover:shadow-lg transform hover:scale-105 transition-all duration-300 text-sm follow-btn" data-collection-id="${collection.id}">
                      <i class="fas ${isFollowing ? 'fa-check' : 'fa-plus'} mr-1"></i>${isFollowing ? 'Following' : 'Follow'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          `;
        })
        .join("");

      // Add click listeners for follow buttons
      document.querySelectorAll('.follow-btn').forEach(button => {
        button.addEventListener('click', handleFollowToggle);
      });

      // Add click listeners for view buttons (placeholder)
      document.querySelectorAll('.view-collection').forEach(button => {
        button.addEventListener('click', () => {
          console.log(`Viewing collection ID: ${button.dataset.collectionId}`);
        });
      });

      // Add CSS for animation
      const style = document.createElement("style");
      style.textContent = `
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `;
      document.head.appendChild(style);
    } catch (error) {
      console.error('Error loading trending collections:', error);
      container.innerHTML = '<p class="text-center text-gray-600">Error loading collections.</p>';
    }
  }

  // File upload functionality (convert to base64)
  const uploadCoverBtn = document.getElementById("uploadCoverBtn");
  const collectionCover = document.getElementById("collectionCover");

  if (uploadCoverBtn && collectionCover) {
    uploadCoverBtn.addEventListener("click", () => {
      collectionCover.click();
    });

    collectionCover.addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (file) {
        // Validate file type and size
        if (!['image/jpeg', 'image/png', 'image/gif'].includes(file.type)) {
          alert('Invalid file type. Only JPEG, PNG, and GIF are allowed.');
          collectionCover.value = '';
          return;
        }
        if (file.size > 10 * 1024 * 1024) { // 10MB limit
          alert('File size exceeds 10MB limit.');
          collectionCover.value = '';
          return;
        }

        // Convert to base64
        const reader = new FileReader();
        reader.onload = () => {
          uploadCoverBtn.innerHTML = `<i class="fas fa-check mr-2"></i>Image Selected`;
          uploadCoverBtn.classList.add("bg-green-500");
          uploadCoverBtn.classList.remove("bg-gradient-to-r", "from-orange-500", "to-pink-500");
        };
        reader.onerror = () => {
          alert('Failed to read image file.');
          collectionCover.value = '';
        };
        reader.readAsDataURL(file);
      }
    });
  }

  // Create Collection Form
  if (createCollectionForm) {
    createCollectionForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      const submitBtn = createCollectionForm.querySelector('button[type="submit"]');
      submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Creating...';
      submitBtn.disabled = true;

      const name = document.getElementById("collectionName").value;
      const description = document.getElementById("collectionDescription").value;
      const category = document.getElementById("collectionCategory").value;
      const privacy = document.getElementById("collectionPrivacy").value;
      const file = document.getElementById("collectionCover").files[0];

      // Validate inputs
      if (!name || !description) {
        alert('Name and description are required.');
        submitBtn.innerHTML = '<i class="fas fa-rocket mr-2"></i>Create Collection';
        submitBtn.disabled = false;
        return;
      }

      let cover_image = null;
      if (file) {
        try {
          cover_image = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = () => reject(new Error('Failed to read image file'));
            reader.readAsDataURL(file);
          });
        } catch (error) {
          alert('Failed to process image: ' + error.message);
          submitBtn.innerHTML = '<i class="fas fa-rocket mr-2"></i>Create Collection';
          submitBtn.disabled = false;
          return;
        }
      }

      try {
        initializeLocalStorage();
        const collections = JSON.parse(localStorage.getItem("collections") || "[]");
        
        // Generate unique ID
        const id = collections.length ? Math.max(...collections.map(c => c.id)) + 1 : 1;
        
        // Generate base slug
        let slug = name.toLowerCase().replace(/[^a-z0-9-]+/g, '-');
        
        // Check for duplicate slug and append timestamp if necessary
        if (collections.some(c => c.slug === slug)) {
          slug += `-${Date.now()}`;
        }

        const newCollection = {
          id,
          name,
          description,
          recipe_count: 0,
          follower_count: 0,
          author: "Current User", // Replace with actual user data in a real app
          authorInitials: "CU",
          is_public: privacy === 'public',
          category: category || null,
          cover_image,
          slug
        };

        collections.push(newCollection);
        localStorage.setItem("collections", JSON.stringify(collections));

        submitBtn.innerHTML = '<i class="fas fa-check mr-2"></i>Created!';
        submitBtn.classList.add("bg-green-500");
        setTimeout(() => {
          alert(`Collection "${name}" created successfully!`);
          createCollectionForm.reset();
          if (uploadCoverBtn) {
            uploadCoverBtn.innerHTML = "Choose Image";
            uploadCoverBtn.classList.remove("bg-green-500");
            uploadCoverBtn.classList.add("bg-gradient-to-r", "from-orange-500", "to-pink-500");
          }
          closeModal(createCollectionModal, createCollectionContent);
          submitBtn.innerHTML = '<i class="fas fa-rocket mr-2"></i>Create Collection';
          submitBtn.classList.remove("bg-green-500");
          submitBtn.disabled = false;
        }, 1500);
      } catch (error) {
        console.error('Error creating collection:', error);
        alert('Failed to create collection: ' + error.message);
        submitBtn.innerHTML = '<i class="fas fa-rocket mr-2"></i>Create Collection';
        submitBtn.disabled = false;
      }
    });
  }

  // Handle follow/unfollow toggle
  function handleFollowToggle(e) {
    e.stopPropagation();
    const button = e.target.closest("button");
    const collectionId = parseInt(button.dataset.collectionId);
    const isFollowing = button.textContent.includes("Following");

    try {
      const followedCollections = JSON.parse(localStorage.getItem("followed_collections") || "[]");
      const collections = JSON.parse(localStorage.getItem("collections") || "[]");
      const collection = collections.find(c => c.id === collectionId);

      if (!collection) {
        alert('Collection not found.');
        return;
      }

      if (isFollowing) {
        // Unfollow
        const index = followedCollections.indexOf(collectionId);
        if (index !== -1) {
          followedCollections.splice(index, 1);
          collection.follower_count = Math.max(0, collection.follower_count - 1000);
        }
      } else {
        // Follow
        if (!followedCollections.includes(collectionId)) {
          followedCollections.push(collectionId);
          collection.follower_count += 1000; // Increment by 1000 for display purposes
        }
      }

      localStorage.setItem("followed_collections", JSON.stringify(followedCollections));
      localStorage.setItem("collections", JSON.stringify(collections));

      button.innerHTML = isFollowing
        ? '<i class="fas fa-plus mr-1"></i>Follow'
        : '<i class="fas fa-check mr-1"></i>Following';
      button.classList.toggle("bg-gray-200");
      button.classList.toggle("text-gray-700");
      button.classList.toggle("bg-gradient-to-r");
      button.classList.toggle("text-white");

      // Refresh trending collections to update follower count
      loadTrendingCollections();
    } catch (error) {
      console.error('Error toggling follow:', error);
      alert('Failed to toggle follow status: ' + error.message);
    }
  }

  // Collection card interactions
  const collectionCards = document.querySelectorAll(".card-hover");
  collectionCards.forEach((card) => {
    card.addEventListener("click", function () {
      this.style.transform = "scale(0.98)";
      setTimeout(() => {
        this.style.transform = "";
        console.log("Opening collection...");
      }, 150);
    });
  });

  // Category filter functionality
  const categoryCards = document.querySelectorAll(".group");
  categoryCards.forEach((card) => {
    card.addEventListener("click", function () {
      const categoryName = this.querySelector("h3").textContent;
      console.log(`Filtering by category: ${categoryName}`);
      // Add filter logic here (e.g., filter collections by category)
    });
  });

  // Search functionality
  const searchInput = document.querySelector('input[placeholder="Search collections..."]');
  if (searchInput) {
    searchInput.addEventListener("input", function () {
      const query = this.value.toLowerCase();
      console.log(`Searching for: ${query}`);
      // Add search logic here (e.g., filter collections by query)
    });
  }

  // Animate elements on scroll
  const observerOptions = {
    threshold: 0.1,
    rootMargin: "0px 0px -50px 0px",
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = "1";
        entry.target.style.transform = "translateY(0)";
      }
    });
  }, observerOptions);

  document.querySelectorAll(".fade-in-up").forEach((el) => {
    el.style.opacity = "0";
    el.style.transform = "translateY(30px)";
    el.style.transition = "all 0.6s ease";
    observer.observe(el);
  });

  // Keyboard shortcuts
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!createCollectionModal.classList.contains("hidden")) {
        closeModal(createCollectionModal, createCollectionContent);
      }
      if (!trendingModal.classList.contains("hidden")) {
        closeModal(trendingModal, trendingContent);
      }
    }

    if ((e.ctrlKey || e.metaKey) && e.key === "n") {
      e.preventDefault();
      openModal(createCollectionModal, createCollectionContent);
    }
  });
});