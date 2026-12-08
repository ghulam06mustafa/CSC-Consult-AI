(function () {

    const API_BASE_URL = "http://127.0.0.1:8000";

    const token = localStorage.getItem("token");

    if (!token) {
        window.location.href = "login.html";
        return;
    }


    // ==============================
    // DOM ELEMENTS
    // ==============================

    const searchInput =
        document.getElementById("searchInput");

    const degreeFilter =
        document.getElementById("degreeFilter");

    const cityFilter =
        document.getElementById("cityFilter");

    const fieldFilter =
        document.getElementById("fieldFilter");

    const scholarshipFilter =
        document.getElementById("scholarshipFilter");

    const searchBtn =
        document.getElementById("searchBtn");

    const clearBtn =
        document.getElementById("clearBtn");

    const universityList =
        document.getElementById("universityList");

    const loadingMessage =
        document.getElementById("loadingMessage");

    const errorMessage =
        document.getElementById("errorMessage");

    const emptyMessage =
        document.getElementById("emptyMessage");

    const resultCount =
        document.getElementById("resultCount");

    const compareBtn =
        document.getElementById("compareBtn");

    const compareSection =
        document.getElementById("compareSection");

    const compareContent =
        document.getElementById("compareContent");

    const closeCompareBtn =
        document.getElementById("closeCompareBtn");


    // ==============================
    // STATE
    // ==============================

    let universities = [];

    let selectedUniversities = [];


    // ==============================
    // HTML ESCAPING
    // ==============================

    function escapeHTML(value) {

        if (value === null || value === undefined) {
            return "";
        }

        return String(value)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }


    // ==============================
    // LOAD UNIVERSITIES
    // ==============================

    async function loadUniversities() {

        showLoading();

        try {

            const response = await fetch(
                `${API_BASE_URL}/universities`,
                {
                    method: "GET",

                    headers: {
                        "Authorization": `Bearer ${token}`
                    }
                }
            );


            if (response.status === 401) {

                localStorage.removeItem("token");

                window.location.href = "login.html";

                return;
            }


            if (!response.ok) {

                throw new Error(
                    "Unable to load universities."
                );
            }


            const data = await response.json();


            /*
             * Backend may return:
             *
             * [
             *   {...},
             *   {...}
             * ]
             *
             * OR:
             *
             * {
             *   "universities": [...]
             * }
             */

            if (Array.isArray(data)) {

                universities = data;

            } else if (
                data &&
                Array.isArray(data.universities)
            ) {

                universities = data.universities;

            } else {

                universities = [];
            }


            populateCities(universities);

            renderUniversities(universities);

        } catch (error) {

            console.error(
                "University loading error:",
                error
            );

            showError(
                error.message ||
                "Unable to load universities."
            );
        }
    }


    // ==============================
    // CITY FILTER
    // ==============================

    function populateCities(data) {

        const cities = [
            ...new Set(
                data
                    .map(university => university.city)
                    .filter(city => city)
            )
        ].sort();


        cityFilter.innerHTML = `
            <option value="">
                All Cities
            </option>
        `;


        cities.forEach(city => {

            const option =
                document.createElement("option");

            option.value = city;

            option.textContent = city;

            cityFilter.appendChild(option);
        });
    }


    // ==============================
    // FILTER UNIVERSITIES
    // ==============================

    function filterUniversities() {

        const search =
            searchInput.value
                .trim()
                .toLowerCase();

        const degree =
            degreeFilter.value
                .trim()
                .toLowerCase();

        const city =
            cityFilter.value
                .trim()
                .toLowerCase();

        const field =
            fieldFilter.value
                .trim()
                .toLowerCase();

        const scholarship =
            scholarshipFilter.value;


        return universities.filter(university => {

            const name =
                String(
                    university.name || ""
                ).toLowerCase();

            const universityCity =
                String(
                    university.city || ""
                ).toLowerCase();

            const programs =
                String(
                    university.programs || ""
                ).toLowerCase();

            const description =
                String(
                    university.description || ""
                ).toLowerCase();


            // Search

            if (
                search &&
                !name.includes(search) &&
                !universityCity.includes(search) &&
                !programs.includes(search)
            ) {
                return false;
            }


            // Degree

            if (degree) {

                const degreeText =
                    `${programs} ${description} ${name}`
                        .toLowerCase();

                if (
                    !degreeText.includes(degree)
                ) {
                    return false;
                }
            }


            // City

            if (
                city &&
                universityCity !== city
            ) {
                return false;
            }


            // Field / Program

            if (
                field &&
                !programs.includes(field) &&
                !description.includes(field)
            ) {
                return false;
            }


            // Scholarship

            if (scholarship !== "") {

                const available =
                    Boolean(
                        university.csc_available
                    );


                if (
                    scholarship === "true" &&
                    !available
                ) {
                    return false;
                }


                if (
                    scholarship === "false" &&
                    available
                ) {
                    return false;
                }
            }


            return true;
        });
    }


    // ==============================
    // RENDER UNIVERSITIES
    // ==============================

    function renderUniversities(data) {

        hideMessages();

        universityList.innerHTML = "";

        resultCount.textContent =
            `${data.length} university${
                data.length === 1 ? "" : "ies"
            } found`;


        if (data.length === 0) {

            emptyMessage.style.display = "block";

            updateCompareButton();

            return;
        }


        data.forEach(university => {

            const card =
                createUniversityCard(university);

            universityList.appendChild(card);
        });


        updateCompareButton();
    }


    // ==============================
    // CREATE UNIVERSITY CARD
    // ==============================

    function createUniversityCard(university) {

        const card =
            document.createElement("article");

        card.className =
            "university-card";


        const isSelected =
            selectedUniversities.some(
                item =>
                    Number(item.id) ===
                    Number(university.id)
            );


        const scholarshipAvailable =
            Boolean(
                university.csc_available
            );


        const programs =
            university.programs ||
            "Programs information not available.";


        card.innerHTML = `

            <div class="university-card-top">

                <div>

                    <h3>
                        ${escapeHTML(
                            university.name ||
                            "University"
                        )}
                    </h3>

                    <p class="university-city">
                        ${escapeHTML(
                            university.city ||
                            "City not available"
                        )}
                        ${
                            university.province
                                ? ", " +
                                  escapeHTML(
                                      university.province
                                  )
                                : ""
                        }
                    </p>

                </div>

                <span class="
                    university-scholarship
                    ${
                        scholarshipAvailable
                            ? "available"
                            : "not-available"
                    }
                ">
                    ${
                        scholarshipAvailable
                            ? "CSC Available"
                            : "CSC Not Available"
                    }
                </span>

            </div>


            <div class="university-card-body">

                <div class="university-info">

                    <strong>
                        Programs
                    </strong>

                    <p>
                        ${escapeHTML(programs)}
                    </p>

                </div>


                ${
                    university.university_type
                    ? `
                    <div class="university-info">

                        <strong>
                            University Type
                        </strong>

                        <p>
                            ${escapeHTML(
                                university.university_type
                            )}
                        </p>

                    </div>
                    `
                    : ""
                }


                ${
                    university.description
                    ? `
                    <div class="university-info">

                        <strong>
                            About
                        </strong>

                        <p>
                            ${escapeHTML(
                                university.description
                            )}
                        </p>

                    </div>
                    `
                    : ""
                }

            </div>


            <div class="university-card-footer">

                ${
                    university.official_website
                    ? `
                    <a
                        href="${escapeHTML(
                            university.official_website
                        )}"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="university-link"
                    >
                        Official Website
                    </a>
                    `
                    : ""
                }


                ${
                    university.admissions_link
                    ? `
                    <a
                        href="${escapeHTML(
                            university.admissions_link
                        )}"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="university-link"
                    >
                        Admissions
                    </a>
                    `
                    : ""
                }


                <button
                    type="button"
                    class="
                        compare-select-btn
                        ${
                            isSelected
                                ? "selected"
                                : ""
                        }
                    "
                    data-id="${escapeHTML(
                        university.id
                    )}"
                >
                    ${
                        isSelected
                            ? "✓ Selected"
                            : "Add to Compare"
                    }
                </button>

            </div>
        `;


        const selectButton =
            card.querySelector(
                ".compare-select-btn"
            );


        selectButton.addEventListener(
            "click",
            function () {

                toggleUniversitySelection(
                    university
                );
            }
        );


        return card;
    }


    // ==============================
    // SELECT / UNSELECT
    // ==============================

    function toggleUniversitySelection(
        university
    ) {

        const index =
            selectedUniversities.findIndex(
                item =>
                    Number(item.id) ===
                    Number(university.id)
            );


        if (index !== -1) {

            selectedUniversities.splice(
                index,
                1
            );

        } else {

            if (
                selectedUniversities.length >= 4
            ) {

                alert(
                    "You can compare up to 4 universities."
                );

                return;
            }


            selectedUniversities.push(
                university
            );
        }


        const filtered =
            filterUniversities();

        renderUniversities(filtered);
    }


    // ==============================
    // UPDATE COMPARE BUTTON
    // ==============================

    function updateCompareButton() {

        compareBtn.disabled =
            selectedUniversities.length < 2;


        if (
            selectedUniversities.length === 0
        ) {

            compareBtn.textContent =
                "Compare Selected";

        } else {

            compareBtn.textContent =
                `Compare Selected (${
                    selectedUniversities.length
                })`;
        }
    }


    // ==============================
    // COMPARE UNIVERSITIES
    // ==============================

    function compareUniversities() {

        if (
            selectedUniversities.length < 2
        ) {

            alert(
                "Select at least 2 universities to compare."
            );

            return;
        }


        renderComparison();

        compareSection.style.display =
            "block";


        compareSection.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }


    // ==============================
    // RENDER COMPARISON
    // ==============================

    function renderComparison() {

        const selected =
            selectedUniversities;


        let html = `

            <table class="compare-table">

                <thead>

                    <tr>

                        <th>
                            Feature
                        </th>

        `;


        selected.forEach(university => {

            html += `
                <th>
                    ${escapeHTML(
                        university.name ||
                        "University"
                    )}
                </th>
            `;
        });


        html += `
                    </tr>

                </thead>

                <tbody>
        `;


        addComparisonRow(
            "City",
            selected.map(
                university =>
                    university.city || "N/A"
            )
        );


        addComparisonRow(
            "Province",
            selected.map(
                university =>
                    university.province || "N/A"
            )
        );


        addComparisonRow(
            "CSC Scholarship",
            selected.map(
                university =>
                    university.csc_available
                        ? "Available"
                        : "Not Available"
            )
        );


        addComparisonRow(
            "University Type",
            selected.map(
                university =>
                    university.university_type ||
                    "N/A"
            )
        );


        addComparisonRow(
            "Programs",
            selected.map(
                university =>
                    university.programs ||
                    "Information not available"
            )
        );


        addComparisonRow(
            "Official Website",
            selected.map(
                university =>
                    university.official_website
                    ? `<a href="${escapeHTML(
                        university.official_website
                    )}" target="_blank" rel="noopener noreferrer">
                        Visit Website
                       </a>`
                    : "N/A"
            ),
            true
        );


        addComparisonRow(
            "Admissions",
            selected.map(
                university =>
                    university.admissions_link
                    ? `<a href="${escapeHTML(
                        university.admissions_link
                    )}" target="_blank" rel="noopener noreferrer">
                        View Admissions
                       </a>`
                    : "N/A"
            ),
            true
        );


        html += `
                </tbody>

            </table>
        `;


        compareContent.innerHTML = html;


        function addComparisonRow(
            label,
            values,
            rawHTML = false
        ) {

            html += `
                <tr>

                    <td>
                        <strong>
                            ${escapeHTML(label)}
                        </strong>
                    </td>
            `;


            values.forEach(value => {

                html += `
                    <td>
                        ${
                            rawHTML
                                ? value
                                : escapeHTML(value)
                        }
                    </td>
                `;
            });


            html += `
                </tr>
            `;
        }
    }


    // ==============================
    // SEARCH
    // ==============================

    function performSearch() {

        const filtered =
            filterUniversities();

        renderUniversities(filtered);
    }


    // ==============================
    // CLEAR FILTERS
    // ==============================

    function clearFilters() {

        searchInput.value = "";

        degreeFilter.value = "";

        cityFilter.value = "";

        fieldFilter.value = "";

        scholarshipFilter.value = "";


        renderUniversities(
            universities
        );
    }


    // ==============================
    // UI HELPERS
    // ==============================

    function showLoading() {

        loadingMessage.style.display =
            "block";

        errorMessage.style.display =
            "none";

        emptyMessage.style.display =
            "none";

        universityList.innerHTML = "";

        resultCount.textContent =
            "Loading universities...";
    }


    function showError(message) {

        loadingMessage.style.display =
            "none";

        errorMessage.style.display =
            "block";

        emptyMessage.style.display =
            "none";

        universityList.innerHTML = "";

        errorMessage.textContent =
            message;

        resultCount.textContent =
            "Unable to load universities.";
    }


    function hideMessages() {

        loadingMessage.style.display =
            "none";

        errorMessage.style.display =
            "none";

        emptyMessage.style.display =
            "none";
    }


    // ==============================
    // EVENT LISTENERS
    // ==============================

    searchBtn.addEventListener(
        "click",
        performSearch
    );


    clearBtn.addEventListener(
        "click",
        clearFilters
    );


    degreeFilter.addEventListener(
        "change",
        performSearch
    );


    cityFilter.addEventListener(
        "change",
        performSearch
    );


    scholarshipFilter.addEventListener(
        "change",
        performSearch
    );


    fieldFilter.addEventListener(
        "input",
        performSearch
    );


    searchInput.addEventListener(
        "input",
        performSearch
    );


    compareBtn.addEventListener(
        "click",
        compareUniversities
    );


    closeCompareBtn.addEventListener(
        "click",
        function () {

            compareSection.style.display =
                "none";
        }
    );


    // ==============================
    // INITIAL LOAD
    // ==============================

    loadUniversities();

})();