document.addEventListener("DOMContentLoaded", () => {
    // Check if user is logged in and fetch profile data
    fetch('api/profile.php', {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
    })
    .then(response => response.json())
    .then(data => {
        if (data.type === 'error' && data.message.includes('Unauthorized')) {
            window.location.href = 'login.html';
            return;
        }
        if (data.type === 'success') {
            populateProfile(data.data);
        } else {
            showNotification(data.message, 'error');
        }
    })
    .catch(error => {
        showNotification('Error fetching profile: ' + error.message, 'error');
        window.location.href = 'login.html';
    });

    // Populate profile data
    function populateProfile(data) {
        const profileName = document.querySelector('h1');
        if (profileName) {
            profileName.textContent = `${data.firstName} ${data.lastName}`;
        }
        const profileInitials = document.querySelectorAll('.w-32.h-32, .w-10.h-10');
        profileInitials.forEach(el => {
            el.textContent = `${data.firstName[0]}${data.lastName[0]}`;
        });
        const bio = document.querySelector('p.text-xl.text-white\\/90');
        if (bio) {
            bio.textContent = data.bio || 'Home cook & recipe enthusiast';
        }
        const location = document.querySelector('span.flex.items-center:nth-child(2)');
        if (location) {
            location.innerHTML = `<i class="fas fa-map-marker-alt mr-2"></i>${data.location || 'Not specified'}`;
        }
        const joined = document.querySelector('span.flex.items-center:nth-child(1)');
        if (joined) {
            joined.innerHTML = `<i class="fas fa-calendar mr-2"></i>Joined ${data.joined}`;
        }

        // Populate edit form
        document.getElementById('editFirstName').value = data.firstName;
        document.getElementById('editLastName').value = data.lastName;
        document.getElementById('editEmail').value = data.email;
        document.getElementById('editBio').value = data.bio || '';
        document.getElementById('editLocation').value = data.location || '';
        document.getElementById('editWebsite').value = data.website || '';
        document.getElementById('editInstagram').value = data.instagram || '';
        document.getElementById('editTwitter').value = data.twitter || '';
        document.getElementById('editYoutube').value = data.youtube || '';
        document.getElementById('editFacebook').value = data.facebook || '';
        document.getElementById('publicProfile').checked = data.publicProfile;
        document.getElementById('showEmail').checked = data.showEmail;
        document.getElementById('emailNotifications').checked = data.emailNotifications;
    }

    // Mobile menu toggle
    const mobileMenuBtn = document.getElementById("mobileMenuBtn");
    const mobileMenu = document.getElementById("mobileMenu");
    if (mobileMenuBtn && mobileMenu) {
        mobileMenuBtn.addEventListener("click", () => {
            mobileMenu.classList.toggle("hidden");
        });
    }

    // Tab functionality
    const tabButtons = document.querySelectorAll(".profile-tab");
    const tabPanes = document.querySelectorAll(".tab-pane");
    tabButtons.forEach((button) => {
        button.addEventListener("click", function () {
            const tabId = this.dataset.tab;
            tabButtons.forEach((btn) => {
                btn.classList.remove("tab-active", "text-white");
                btn.classList.add("text-gray-600");
            });
            tabPanes.forEach((pane) => {
                pane.classList.add("hidden");
            });
            this.classList.add("tab-active", "text-white");
            this.classList.remove("text-gray-600");
            const targetPane = document.getElementById(tabId);
            if (targetPane) {
                targetPane.classList.remove("hidden");
            }
        });
    });

    // Recipe card interactions
    document.addEventListener("click", (e) => {
        const button = e.target.closest("button");
        if (button) {
            // Handle recipe "Edit" buttons (in "My Recipes" tab)
            if (button.textContent.includes("Edit") && button.querySelector(".fa-edit") && button.closest(".card-hover")) {
                window.location.href = "add-recipe.html";
            }
            // Handle "View" buttons
            if (button.textContent.includes("View")) {
                window.location.href = "recipe-detail.html";
            }
            // Handle "View Collection" buttons
            if (button.textContent === "View Collection") {
                alert("Opening collection...");
            }
        }
        // Handle favorite heart icons
        if (e.target.classList.contains("fa-heart")) {
            e.target.classList.toggle("fas");
            e.target.classList.toggle("far");
            e.target.classList.toggle("text-red-500");
        }
    });

    // Smooth scrolling
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener("click", function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute("href"));
            if (target) {
                target.scrollIntoView({ behavior: "smooth", block: "start" });
            }
        });
    });

    // Edit Profile Modal
    const editProfileBtn = document.getElementById("editProfileBtn");
    const editProfileModal = document.getElementById("editProfileModal");
    const editProfileContent = document.getElementById("editProfileContent");
    const closeEditModal = document.getElementById("closeEditModal");
    const cancelEdit = document.getElementById("cancelEdit");
    const editProfileForm = document.getElementById("editProfileForm");
    const changePhotoBtn = document.getElementById("changePhotoBtn");
    const profilePhoto = document.getElementById("profilePhoto");

    if (editProfileBtn) {
        editProfileBtn.addEventListener("click", (e) => {
            e.preventDefault(); // Prevent any default behavior
            openModal(editProfileModal, editProfileContent);
        });
    }
    if (closeEditModal) {
        closeEditModal.addEventListener("click", () => {
            closeModal(editProfileModal, editProfileContent);
        });
    }
    if (cancelEdit) {
        cancelEdit.addEventListener("click", () => {
            closeModal(editProfileModal, editProfileContent);
        });
    }
    window.addEventListener("click", (e) => {
        if (e.target === editProfileModal) {
            closeModal(editProfileModal, editProfileContent);
        }
    });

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

    // Profile photo change (preview only)
    if (changePhotoBtn && profilePhoto) {
        changePhotoBtn.addEventListener("click", () => {
            profilePhoto.click();
        });
        profilePhoto.addEventListener("change", (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    const profilePics = document.querySelectorAll(".w-32.h-32");
                    profilePics.forEach(pic => {
                        pic.style.backgroundImage = `url(${e.target.result})`;
                        pic.style.backgroundSize = "cover";
                        pic.style.backgroundPosition = "center";
                        pic.textContent = "";
                    });
                };
                reader.readAsDataURL(file);
            }
        });
    }

    // Edit profile form submission
    if (editProfileForm) {
        editProfileForm.addEventListener("submit", async (e) => {
            e.preventDefault();

            const formData = {
                firstName: document.getElementById("editFirstName").value,
                lastName: document.getElementById("editLastName").value,
                email: document.getElementById("editEmail").value,
                bio: document.getElementById("editBio").value,
                location: document.getElementById("editLocation").value,
                website: document.getElementById("editWebsite").value,
                instagram: document.getElementById("editInstagram").value,
                twitter: document.getElementById("editTwitter").value,
                youtube: document.getElementById("editYoutube").value,
                facebook: document.getElementById("editFacebook").value,
                publicProfile: document.getElementById("publicProfile").checked,
                showEmail: document.getElementById("showEmail").checked,
                emailNotifications: document.getElementById("emailNotifications").checked
            };

            // Validate required fields
            if (!formData.firstName || !formData.lastName || !formData.email) {
                showNotification("Please fill in all required fields.", "error");
                return;
            }

            const submitBtn = editProfileForm.querySelector('button[type="submit"]');
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Saving...';
            submitBtn.disabled = true;

            try {
                const response = await fetch('api/profile.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(formData)
                });
                const result = await response.json();

                if (result.type === 'success') {
                    submitBtn.innerHTML = '<i class="fas fa-check mr-2"></i>Saved!';
                    submitBtn.classList.add("bg-green-500");

                    // Update profile display
                    const profileName = document.querySelector("h1");
                    if (profileName) {
                        profileName.textContent = `${formData.firstName} ${formData.lastName}`;
                    }
                    const bio = document.querySelector('p.text-xl.text-white\\/90');
                    if (bio) {
                        bio.textContent = formData.bio || 'Home cook & recipe enthusiast';
                    }
                    const location = document.querySelector('span.flex.items-center:nth-child(2)');
                    if (location) {
                        location.innerHTML = `<i class="fas fa-map-marker-alt mr-2"></i>${formData.location || 'Not specified'}`;
                    }
                    const initials = document.querySelectorAll('.w-32.h-32, .w-10.h-10');
                    initials.forEach(el => {
                        el.textContent = `${formData.firstName[0]}${formData.lastName[0]}`;
                    });

                    setTimeout(() => {
                        showNotification(result.message, 'success');
                        closeModal(editProfileModal, editProfileContent);
                        submitBtn.innerHTML = '<i class="fas fa-save mr-2"></i>Save Changes';
                        submitBtn.classList.remove("bg-green-500");
                        submitBtn.disabled = false;
                    }, 1500);
                } else {
                    showNotification(result.message, 'error');
                    submitBtn.innerHTML = '<i class="fas fa-save mr-2"></i>Save Changes';
                    submitBtn.disabled = false;
                }
            } catch (error) {
                showNotification('Error updating profile: ' + error.message, 'error');
                submitBtn.innerHTML = '<i class="fas fa-save mr-2"></i>Save Changes';
                submitBtn.disabled = false;
            }
        });
    }

    // Notification system
    function showNotification(message, type = "info") {
        const existing = document.querySelector(".notification");
        if (existing) {
            existing.remove();
        }
        const notification = document.createElement("div");
        notification.className = `notification fixed top-4 right-4 z-50 px-6 py-4 rounded-2xl shadow-2xl transform translate-x-full transition-all duration-300 ${
            type === "success" ? "bg-green-500 text-white" : type === "error" ? "bg-red-500 text-white" : "bg-blue-500 text-white"
        }`;
        notification.innerHTML = `
            <div class="flex items-center space-x-3">
                <i class="fas ${type === "success" ? "fa-check-circle" : type === "error" ? "fa-exclamation-circle" : "fa-info-circle"}"></i>
                <span class="font-medium">${message}</span>
            </div>
        `;
        document.body.appendChild(notification);
        setTimeout(() => {
            notification.style.transform = "translateX(0)";
        }, 100);
        setTimeout(() => {
            notification.style.transform = "translateX(100%)";
            setTimeout(() => {
                notification.remove();
            }, 300);
        }, 4000);
    }

    // Keyboard shortcuts
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && !editProfileModal.classList.contains("hidden")) {
            closeModal(editProfileModal, editProfileContent);
        }
    });
});