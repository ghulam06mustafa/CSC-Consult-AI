(function () {

    const API_BASE_URL = "http://127.0.0.1:8000";

    const token = localStorage.getItem("token");

    if (!token) {
        window.location.href = "login.html";
        return;
    }


    // =========================================
    // DOM ELEMENTS
    // =========================================

    const allScholarshipsBtn =
        document.getElementById(
            "allScholarshipsBtn"
        );

    const myMatchesBtn =
        document.getElementById(
            "myMatchesBtn"
        );

    const scholarshipList =
        document.getElementById(
            "scholarshipList"
        );

    const loadingMessage =
        document.getElementById(
            "loadingMessage"
        );

    const errorMessage =
        document.getElementById(
            "errorMessage"
        );

    const emptyMessage =
        document.getElementById(
            "emptyMessage"
        );


    // =========================================
    // STATE
    // =========================================

    let currentView = "all";


    // =========================================
    // HTML ESCAPING
    // =========================================

    function escapeHTML(value) {

        if (
            value === null ||
            value === undefined
        ) {
            return "";
        }

        return String(value)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }


    // =========================================
    // LOAD ALL SCHOLARSHIPS
    // =========================================

    async function loadAllScholarships() {

        showLoading();

        try {

            const response = await fetch(
                `${API_BASE_URL}/scholarships`,
                {
                    method: "GET",
                    headers: {
                        "Authorization":
                            `Bearer ${token}`
                    }
                }
            );


            if (response.status === 401) {

                localStorage.removeItem(
                    "token"
                );

                window.location.href =
                    "login.html";

                return;
            }


            if (!response.ok) {

                throw new Error(
                    "Unable to load scholarships."
                );
            }


            const data =
                await response.json();


            const scholarships =
                Array.isArray(data)
                    ? data
                    : data.scholarships || [];


            renderScholarships(
                scholarships,
                false
            );

        } catch (error) {

            console.error(
                "Scholarship loading error:",
                error
            );

            showError(
                error.message ||
                "Unable to load scholarships."
            );
        }
    }


    // =========================================
    // LOAD PERSONALIZED MATCHES
    // =========================================

    async function loadMatches() {

        showLoading();

        try {

            const response = await fetch(
                `${API_BASE_URL}/scholarships/matches`,
                {
                    method: "GET",
                    headers: {
                        "Authorization":
                            `Bearer ${token}`
                    }
                }
            );


            if (response.status === 401) {

                localStorage.removeItem(
                    "token"
                );

                window.location.href =
                    "login.html";

                return;
            }


            if (response.status === 404) {

                const data =
                    await response.json();

                throw new Error(
                    data.detail ||
                    "Please complete your student profile first."
                );
            }


            if (!response.ok) {

                throw new Error(
                    "Unable to load scholarship matches."
                );
            }


            const data =
                await response.json();


            const matches =
                Array.isArray(data.matches)
                    ? data.matches
                    : [];


            renderMatches(matches);

        } catch (error) {

            console.error(
                "Scholarship matching error:",
                error
            );

            showError(
                error.message ||
                "Unable to load scholarship matches."
            );
        }
    }


    // =========================================
    // RENDER ALL SCHOLARSHIPS
    // =========================================

    function renderScholarships(
        scholarships,
        isMatchView
    ) {

        hideMessages();

        scholarshipList.innerHTML = "";


        if (!scholarships.length) {

            emptyMessage.style.display =
                "block";

            return;
        }


        scholarships.forEach(
            scholarship => {

                scholarshipList.appendChild(
                    createScholarshipCard(
                        scholarship,
                        null,
                        isMatchView
                    )
                );
            }
        );
    }


    // =========================================
    // RENDER MATCHES
    // =========================================

    function renderMatches(matches) {

        hideMessages();

        scholarshipList.innerHTML = "";


        if (!matches.length) {

            emptyMessage.innerHTML = `
                <h3>
                    No matching scholarships found
                </h3>

                <p>
                    Your current profile does not match
                    any available scholarship.
                </p>
            `;

            emptyMessage.style.display =
                "block";

            return;
        }


        matches.forEach(match => {

            scholarshipList.appendChild(
                createScholarshipCard(
                    match.scholarship,
                    match.reasons,
                    true
                )
            );
        });
    }


    // =========================================
    // CREATE SCHOLARSHIP CARD
    // =========================================

    function createScholarshipCard(
        scholarship,
        reasons,
        isMatch
    ) {

        const card =
            document.createElement("article");

        card.className =
            "scholarship-card";


        const degree =
            scholarship.degree_level ||
            "Not specified";


        const field =
            scholarship.field_of_study ||
            "Not specified";


        const cgpa =
            scholarship.minimum_cgpa !== null &&
            scholarship.minimum_cgpa !== undefined
                ? scholarship.minimum_cgpa
                : "Not specified";


        let ieltsText =
            "Not required";


        if (scholarship.ielts_required) {

            ieltsText =
                scholarship.minimum_ielts !== null &&
                scholarship.minimum_ielts !== undefined
                    ? `Required — Minimum ${escapeHTML(
                        scholarship.minimum_ielts
                    )}`
                    : "Required";
        }


        card.innerHTML = `

            <div class="scholarship-card-header">

                <div>

                    <h3>
                        ${escapeHTML(
                            scholarship.name ||
                            "Scholarship"
                        )}
                    </h3>

                    <p class="scholarship-country">
                        ${escapeHTML(
                            scholarship.country ||
                            "Country not specified"
                        )}
                    </p>

                </div>

                ${
                    isMatch
                        ? `
                        <span class="scholarship-match-badge">
                            Eligible Match
                        </span>
                        `
                        : ""
                }

            </div>


            <div class="scholarship-details">

                <div class="scholarship-detail">

                    <strong>
                        Degree Level
                    </strong>

                    <span>
                        ${escapeHTML(degree)}
                    </span>

                </div>


                <div class="scholarship-detail">

                    <strong>
                        Field of Study
                    </strong>

                    <span>
                        ${escapeHTML(field)}
                    </span>

                </div>


                <div class="scholarship-detail">

                    <strong>
                        Minimum CGPA
                    </strong>

                    <span>
                        ${escapeHTML(cgpa)}
                    </span>

                </div>


                <div class="scholarship-detail">

                    <strong>
                        IELTS
                    </strong>

                    <span>
                        ${ieltsText}
                    </span>

                </div>


                <div class="scholarship-detail">

                    <strong>
                        Deadline
                    </strong>

                    <span>
                        ${escapeHTML(
                            scholarship.deadline ||
                            "Not specified"
                        )}
                    </span>

                </div>

            </div>


            ${
                scholarship.funding_details
                    ? `
                    <div class="scholarship-section">

                        <strong>
                            Funding
                        </strong>

                        <p>
                            ${escapeHTML(
                                scholarship.funding_details
                            )}
                        </p>

                    </div>
                    `
                    : ""
            }


            ${
                scholarship.eligibility
                    ? `
                    <div class="scholarship-section">

                        <strong>
                            Eligibility
                        </strong>

                        <p>
                            ${escapeHTML(
                                scholarship.eligibility
                            )}
                        </p>

                    </div>
                    `
                    : ""
            }


            ${
                reasons && reasons.length
                    ? `
                    <div class="scholarship-section scholarship-match-reasons">

                        <strong>
                            Why You Match
                        </strong>

                        <ul>
                            ${reasons.map(
                                reason =>
                                    `<li>${escapeHTML(
                                        reason
                                    )}</li>`
                            ).join("")}
                        </ul>

                    </div>
                    `
                    : ""
            }


            <div class="scholarship-card-footer">

                ${
                    scholarship.application_link
                        ? `
                        <a
                            href="${escapeHTML(
                                scholarship.application_link
                            )}"
                            target="_blank"
                            rel="noopener noreferrer"
                            class="btn-primary scholarship-apply-btn"
                        >
                            Apply / View Details
                        </a>
                        `
                        : `
                        <span class="scholarship-no-link">
                            Application link unavailable
                        </span>
                        `
                }

            </div>

        `;


        return card;
    }


    // =========================================
    // CHANGE VIEW
    // =========================================

    function setView(view) {

        currentView = view;


        allScholarshipsBtn.classList.toggle(
            "active",
            view === "all"
        );

        myMatchesBtn.classList.toggle(
            "active",
            view === "matches"
        );


        if (view === "all") {

            loadAllScholarships();

        } else {

            loadMatches();
        }
    }


    // =========================================
    // UI HELPERS
    // =========================================

    function showLoading() {

        loadingMessage.style.display =
            "block";

        errorMessage.style.display =
            "none";

        emptyMessage.style.display =
            "none";

        scholarshipList.innerHTML = "";
    }


    function hideMessages() {

        loadingMessage.style.display =
            "none";

        errorMessage.style.display =
            "none";

        emptyMessage.style.display =
            "none";
    }


    function showError(message) {

        loadingMessage.style.display =
            "none";

        emptyMessage.style.display =
            "none";

        scholarshipList.innerHTML = "";

        errorMessage.textContent =
            message;

        errorMessage.style.display =
            "block";
    }


    // =========================================
    // EVENT LISTENERS
    // =========================================

    allScholarshipsBtn.addEventListener(
        "click",
        function () {
            setView("all");
        }
    );


    myMatchesBtn.addEventListener(
        "click",
        function () {
            setView("matches");
        }
    );


    // =========================================
    // INITIAL LOAD
    // =========================================

    setView("all");

})();