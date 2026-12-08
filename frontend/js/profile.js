const API_BASE_URL = "http://127.0.0.1:8000";

const profileToken = localStorage.getItem("token");

let profileExists = false;
let currentProfile = null;

document.addEventListener("DOMContentLoaded", function () {

    const profileView = document.getElementById("profileView");
    const profileFormBox = document.getElementById("profileFormBox");
    const profileForm = document.getElementById("profileForm");
    const messageBox = document.getElementById("messageBox");

    const editProfileBtn = document.getElementById("editProfileBtn");
    const cancelEditBtn = document.getElementById("cancelEditBtn");
    const saveProfileBtn = document.getElementById("saveProfileBtn");
    const logoutBtn = document.getElementById("logoutBtn");

    const formTitle = document.getElementById("formTitle");
    const formSubtitle = document.getElementById("formSubtitle");

    if (!profileToken) {
        window.location.href = "login.html";
        return;
    }

    loadProfile();

    if (logoutBtn) {
        logoutBtn.addEventListener("click", function (e) {
            e.preventDefault();
            localStorage.removeItem("token");
            window.location.href = "login.html";
        });
    }

    if (editProfileBtn) {
    editProfileBtn.addEventListener("click", function () {
        window.location.href = "profile-edit.html";
    });
}

    if (cancelEditBtn) {
        cancelEditBtn.addEventListener("click", function () {
            showProfileView();
        });
    }

    if (profileForm) {
        profileForm.addEventListener("submit", async function (e) {
            e.preventDefault();
            await saveProfile();
        });
    }

    async function loadProfile() {
        clearMessage();
        hideBothSections();

        try {
            const response = await fetch(API_BASE_URL + "/profile/me", {
                method: "GET",
                headers: {
                    "Authorization": "Bearer " + profileToken
                }
            });

            if (response.status === 401 || response.status === 403) {
                localStorage.removeItem("token");
                window.location.href = "login.html";
                return;
            }

            if (response.status === 404 || response.status === 204) {
                showCreateForm();
                return;
            }

            if (!response.ok) {
                showCreateForm();
                return;
            }

            const profile = await response.json();

            if (!profile || Object.keys(profile).length === 0) {
                showCreateForm();
                return;
            }

            profileExists = true;
            currentProfile = profile;

            renderProfile(profile);
            showProfileView();

        } catch (error) {
            console.error(error);
            showMessage("Unable to connect to backend.", "error");
            showCreateForm();
        }
    }

    async function saveProfile() {
        clearMessage();

        const profileData = {
            degree_level: getValue("degree_level"),
            current_degree: getValue("current_degree"),
            university: getValue("university"),
            field_of_study: getValue("field_of_study"),
            cgpa: getNumber("cgpa"),
            research_interests: getValue("research_interests"),
            ielts_score: getNumber("ielts_score"),
            preferred_city: getValue("preferred_city"),
            scholarship_required: document.getElementById("scholarship_required").checked
        };

        const url = profileExists
            ? API_BASE_URL + "/profile/update"
            : API_BASE_URL + "/profile/create";

        const method = profileExists ? "PUT" : "POST";

        try {
            saveProfileBtn.disabled = true;
            saveProfileBtn.innerText = "Saving...";

            const response = await fetch(url, {
                method: method,
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": "Bearer " + profileToken
                },
                body: JSON.stringify(profileData)
            });

            const data = await response.json();

            if (!response.ok) {
                showMessage(data.detail || "Profile save failed.", "error");
                return;
            }

            profileExists = true;
            currentProfile = data;

            renderProfile(data);
            showProfileView();
            showMessage("Profile saved successfully.", "success");

        } catch (error) {
            console.error(error);
            showMessage("Unable to connect to backend.", "error");
        } finally {
            saveProfileBtn.disabled = false;
            saveProfileBtn.innerText = "Save Profile";
        }
    }

    function showCreateForm() {
        profileExists = false;
        currentProfile = null;

        profileView.classList.add("hidden");
        profileFormBox.classList.remove("hidden");

        cancelEditBtn.classList.add("hidden");

        formTitle.innerText = "Create Profile";
        formSubtitle.innerText = "Enter your academic details";

        profileForm.reset();
    }

    function showEditForm() {
        if (!currentProfile) {
            showCreateForm();
            return;
        }

        fillForm(currentProfile);

        profileView.classList.add("hidden");
        profileFormBox.classList.remove("hidden");

        cancelEditBtn.classList.remove("hidden");

        formTitle.innerText = "Edit Profile";
        formSubtitle.innerText = "Update your academic details";
    }

    function showProfileView() {
        profileFormBox.classList.add("hidden");
        profileView.classList.remove("hidden");
    }

    function hideBothSections() {
        profileView.classList.add("hidden");
        profileFormBox.classList.add("hidden");
    }

    function renderProfile(profile) {
        setText("view_degree_level", profile.degree_level);
        setText("view_current_degree", profile.current_degree);
        setText("view_university", profile.university);
        setText("view_field_of_study", profile.field_of_study);
        setText("view_cgpa", profile.cgpa);
        setText("view_ielts_score", profile.ielts_score);
        setText("view_preferred_city", profile.preferred_city);
        setText("view_research_interests", profile.research_interests);

        document.getElementById("view_scholarship_required").innerText =
            profile.scholarship_required ? "Yes" : "No";
    }

    function fillForm(profile) {
        document.getElementById("degree_level").value = profile.degree_level || "";
        document.getElementById("current_degree").value = profile.current_degree || "";
        document.getElementById("university").value = profile.university || "";
        document.getElementById("field_of_study").value = profile.field_of_study || "";
        document.getElementById("cgpa").value = profile.cgpa ?? "";
        document.getElementById("research_interests").value = profile.research_interests || "";
        document.getElementById("ielts_score").value = profile.ielts_score ?? "";
        document.getElementById("preferred_city").value = profile.preferred_city || "";
        document.getElementById("scholarship_required").checked =
            profile.scholarship_required === true;
    }

    function getValue(id) {
        return document.getElementById(id).value.trim();
    }

    function getNumber(id) {
        const value = document.getElementById(id).value;
        return value === "" ? null : Number(value);
    }

    function setText(id, value) {
        document.getElementById(id).innerText =
            value === null || value === undefined || value === "" ? "-" : value;
    }

    function showMessage(message, type) {
        messageBox.innerText = message;
        messageBox.className = "message-box " + type;
        messageBox.style.display = "block";
    }

    function clearMessage() {
        messageBox.innerText = "";
        messageBox.className = "message-box";
        messageBox.style.display = "none";
    }

});