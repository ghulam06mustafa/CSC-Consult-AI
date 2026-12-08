(function () {
    const API_BASE_URL = "http://127.0.0.1:8000";
    const editProfileToken = localStorage.getItem("token");

    let profileExists = false;

    document.addEventListener("DOMContentLoaded", function () {

        const profileEditForm = document.getElementById("profileEditForm");
        const messageBox = document.getElementById("messageBox");
        const saveBtn = document.getElementById("saveBtn");
        const logoutBtn = document.getElementById("logoutBtn");
        const pageTitle = document.getElementById("pageTitle");

        if (!editProfileToken) {
            window.location.href = "login.html";
            return;
        }

        loadProfileForEdit();

        if (logoutBtn) {
            logoutBtn.addEventListener("click", function (e) {
                e.preventDefault();
                localStorage.removeItem("token");
                window.location.href = "login.html";
            });
        }

        profileEditForm.addEventListener("submit", async function (e) {
            e.preventDefault();
            await saveProfile();
        });

        async function loadProfileForEdit() {
            clearMessage();

            try {
                const response = await fetch(API_BASE_URL + "/profile/me", {
                    method: "GET",
                    headers: {
                        "Authorization": "Bearer " + editProfileToken
                    }
                });

                if (response.status === 401 || response.status === 403) {
                    localStorage.removeItem("token");
                    window.location.href = "login.html";
                    return;
                }

                if (response.status === 404) {
                    profileExists = false;
                    pageTitle.innerText = "Create Profile";
                    saveBtn.innerText = "Save Profile";
                    return;
                }

                if (!response.ok) {
                    showMessage("Unable to load profile.", "error");
                    return;
                }

                const profile = await response.json();

                profileExists = true;
                pageTitle.innerText = "Edit Profile";
                saveBtn.innerText = "Update Profile";

                fillForm(profile);

            } catch (error) {
                console.error(error);
                showMessage("Unable to connect to backend.", "error");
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
                saveBtn.disabled = true;
                saveBtn.innerText = "Saving...";

                const response = await fetch(url, {
                    method: method,
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": "Bearer " + editProfileToken
                    },
                    body: JSON.stringify(profileData)
                });

                const data = await response.json().catch(function () {
                    return null;
                });

                if (!response.ok) {
                    showMessage(
                        data && data.detail ? data.detail : "Profile save failed.",
                        "error"
                    );
                    return;
                }

                window.location.href = "profile.html";

            } catch (error) {
                console.error(error);
                showMessage("Unable to connect to backend.", "error");
            } finally {
                saveBtn.disabled = false;
                saveBtn.innerText = profileExists ? "Update Profile" : "Save Profile";
            }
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
})();