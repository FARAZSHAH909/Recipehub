document.addEventListener("DOMContentLoaded", () => {
  console.log("add-recipe.js loaded"); // Debug: Confirm script is running

  // Image upload functionality
  const imageInput = document.getElementById("recipeImage");
  const browseImageBtn = document.getElementById("browseImageBtn");
  const imageUploadArea = document.getElementById("imageUploadArea");
  const imagePreview = document.getElementById("imagePreview");
  const previewImg = document.getElementById("previewImg");
  const removeImageBtn = document.getElementById("removeImageBtn");

  if (browseImageBtn && imageInput) {
    browseImageBtn.addEventListener("click", (e) => {
      e.preventDefault(); // Prevent default button behavior
      console.log("Browse image button clicked"); // Debug
      imageInput.click();
    });
  } else {
    console.error("Browse image elements not found:", { browseImageBtn, imageInput });
  }

  if (imageInput) {
    imageInput.addEventListener("change", (e) => {
      console.log("Image input changed"); // Debug
      const file = e.target.files[0];
      if (file) {
        console.log("File selected:", file.name, file.type, file.size); // Debug
        const reader = new FileReader();
        reader.onload = (e) => {
          previewImg.src = e.target.result;
          imageUploadArea.classList.add("hidden");
          imagePreview.classList.remove("hidden");
          console.log("Image preview loaded"); // Debug
        };
        reader.onerror = () => console.error("Error reading file");
        reader.readAsDataURL(file);
      } else {
        console.warn("No file selected");
      }
    });
  } else {
    console.error("Image input not found");
  }

  if (removeImageBtn) {
    removeImageBtn.addEventListener("click", () => {
      console.log("Remove image button clicked"); // Debug
      imageInput.value = "";
      imageUploadArea.classList.remove("hidden");
      imagePreview.classList.add("hidden");
    });
  }

  // Drag and drop functionality
  const uploadArea = document.querySelector(".border-dashed");
  if (uploadArea) {
    uploadArea.addEventListener("dragover", function (e) {
      e.preventDefault();
      this.classList.add("border-orange-500", "bg-orange-50");
      console.log("Drag over upload area"); // Debug
    });

    uploadArea.addEventListener("dragleave", function (e) {
      e.preventDefault();
      this.classList.remove("border-orange-500", "bg-orange-50");
      console.log("Drag leave upload area"); // Debug
    });

    uploadArea.addEventListener("drop", function (e) {
      e.preventDefault();
      this.classList.remove("border-orange-500", "bg-orange-50");
      console.log("File dropped"); // Debug
      const files = e.dataTransfer.files;
      if (files.length > 0 && files[0].type.startsWith("image/")) {
        imageInput.files = files;
        const event = new Event("change", { bubbles: true });
        imageInput.dispatchEvent(event);
      } else {
        console.warn("Dropped file is not an image");
      }
    });
  } else {
    console.error("Upload area not found");
  }

  // Dynamic ingredients functionality
  const ingredientsList = document.getElementById("ingredientsList");
  const addIngredientBtn = document.getElementById("addIngredientBtn");

  if (addIngredientBtn) {
    addIngredientBtn.addEventListener("click", () => {
      console.log("Add ingredient button clicked"); // Debug
      addIngredientField();
    });
  }

  document.addEventListener("click", (e) => {
    if (
      e.target.classList.contains("remove-ingredient") ||
      e.target.parentElement.classList.contains("remove-ingredient")
    ) {
      const ingredientItem = e.target.closest(".ingredient-item");
      if (ingredientsList.children.length > 1) {
        ingredientItem.remove();
        console.log("Ingredient removed"); // Debug
      }
    }
  });

  function addIngredientField() {
    const newIngredient = document.createElement("div");
    newIngredient.className = "ingredient-item flex gap-3";
    newIngredient.innerHTML = `
      <input type="text" placeholder="Amount (e.g., 2 cups)" 
             class="ingredient-amount w-1/3 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500">
      <input type="text" placeholder="Ingredient name" 
             class="ingredient-name flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500">
      <button type="button" class="remove-ingredient text-red-500 hover:text-red-700 px-2">
          <i class="fas fa-trash"></i>
      </button>
    `;
    ingredientsList.appendChild(newIngredient);
  }

  // Dynamic instructions functionality
  const instructionsList = document.getElementById("instructionsList");
  const addInstructionBtn = document.getElementById("addInstructionBtn");

  if (addInstructionBtn) {
    addInstructionBtn.addEventListener("click", () => {
      console.log("Add instruction button clicked"); // Debug
      addInstructionField();
    });
  }

  document.addEventListener("click", (e) => {
    if (
      e.target.classList.contains("remove-instruction") ||
      e.target.parentElement.classList.contains("remove-instruction")
    ) {
      const instructionItem = e.target.closest(".instruction-item");
      if (instructionsList.children.length > 1) {
        instructionItem.remove();
        updateInstructionNumbers();
        console.log("Instruction removed"); // Debug
      }
    }
  });

  function addInstructionField() {
    const stepNumber = instructionsList.children.length + 1;
    const newInstruction = document.createElement("div");
    newInstruction.className = "instruction-item flex gap-3";
    newInstruction.innerHTML = `
      <div class="flex-shrink-0 w-8 h-8 bg-orange-500 text-white rounded-full flex items-center justify-center font-semibold">${stepNumber}</div>
      <textarea placeholder="Describe this step..." 
                class="instruction-text flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500" rows="2"></textarea>
      <button type="button" class="remove-instruction text-red-500 hover:text-red-700 px-2">
          <i class="fas fa-trash"></i>
      </button>
    `;
    instructionsList.appendChild(newInstruction);
  }

  function updateInstructionNumbers() {
    const instructions = instructionsList.querySelectorAll(".instruction-item");
    instructions.forEach((instruction, index) => {
      const numberDiv = instruction.querySelector(".bg-orange-500");
      numberDiv.textContent = index + 1;
    });
  }

  // Form submission
  const addRecipeForm = document.getElementById("addRecipeForm");
  if (addRecipeForm) {
    addRecipeForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      console.log("Form submitted"); // Debug

      // Collect form data
      const formData = {
        title: document.getElementById("recipeTitle").value,
        description: document.getElementById("recipeDescription").value,
        category: parseInt(document.getElementById("recipeCategory").value) || 0,
        difficulty: document.getElementById("recipeDifficulty").value,
        prepTime: parseInt(document.getElementById("prepTime").value) || 0,
        cookTime: parseInt(document.getElementById("cookTime").value) || 0,
        servings: parseInt(document.getElementById("servings").value) || 0,
        ingredients: [],
        instructions: [],
      };

      // Collect ingredients
      const ingredientItems = document.querySelectorAll(".ingredient-item");
      ingredientItems.forEach((item) => {
        const amount = item.querySelector(".ingredient-amount").value;
        const name = item.querySelector(".ingredient-name").value;
        if (amount && name) {
          formData.ingredients.push({ amount, name });
        }
      });

      // Collect instructions
      const instructionItems = document.querySelectorAll(".instruction-item");
      instructionItems.forEach((item) => {
        const text = item.querySelector(".instruction-text").value;
        if (text) {
          formData.instructions.push(text);
        }
      });

      // Validate required fields
      if (
        !formData.title ||
        !formData.description ||
        !formData.category ||
        !formData.difficulty ||
        !formData.prepTime ||
        !formData.cookTime ||
        !formData.servings ||
        formData.ingredients.length === 0 ||
        formData.instructions.length === 0
      ) {
        alert("Please fill in all required fields.");
        console.warn("Validation failed: Missing required fields", formData); // Debug
        return;
      }

      try {
        // Upload image if present
        let imagePath = null;
        if (imageInput.files.length > 0) {
          console.log("Uploading image:", imageInput.files[0].name); // Debug
          const imageFormData = new FormData();
          imageFormData.append('image', imageInput.files[0]);

          const imageResponse = await fetch('http://localhost/recipehub/api/upload-image.php', {
            method: 'POST',
            body: imageFormData
          });

          if (!imageResponse.ok) {
            const errorText = await imageResponse.text();
            console.error("Image upload failed with status:", imageResponse.status, "Response:", errorText); // Debug
            throw new Error(`HTTP error! Status: ${imageResponse.status}`);
          }

          const imageResult = await imageResponse.json();
          console.log("Image upload response:", imageResult); // Debug
          if (imageResult.status !== 'success') {
            alert(`Image upload failed: ${imageResult.message}`);
            return;
          }
          imagePath = imageResult.imagePath;
        } else {
          console.log("No image selected, proceeding without image"); // Debug
        }

        // Submit recipe data
        formData.imagePath = imagePath;
        console.log("Sending recipe data:", JSON.stringify(formData, null, 2)); // Debug
        const response = await fetch('http://localhost/recipehub/api/add-recipe.php', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(formData)
        });

        if (!response.ok) {
          const errorText = await response.text();
          console.error("Recipe submission failed with status:", response.status, "Response:", errorText); // Debug
          throw new Error(`HTTP error! Status: ${response.status}`);
        }

        const result = await response.json();
        console.log("Recipe submission response:", result); // Debug
        if (result.status === 'success') {
          alert("Recipe added successfully!");
          window.location.href = `recipe-detail.html?id=${result.recipe_id}`;
        } else {
          alert(`Error: ${result.message}`);
          console.warn("Recipe submission failed:", result); // Debug
        }
      } catch (error) {
        console.error('Error submitting recipe:', error);
        alert(`Error submitting recipe: ${error.message}`);
      }
    });
  } else {
    console.error("Add recipe form not found");
  }
});