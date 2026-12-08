(function () {

    const API_BASE_URL =
        "http://127.0.0.1:8000";

    const token =
        localStorage.getItem("token");


    /* =========================
       ELEMENTS
    ========================= */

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

    const deadlineSections =
        document.getElementById(
            "deadlineSections"
        );


    const totalCount =
        document.getElementById(
            "totalCount"
        );

    const closingCount =
        document.getElementById(
            "closingCount"
        );

    const upcomingCount =
        document.getElementById(
            "upcomingCount"
        );

    const passedCount =
        document.getElementById(
            "passedCount"
        );


    const closingSection =
        document.getElementById(
            "closingSection"
        );

    const upcomingSection =
        document.getElementById(
            "upcomingSection"
        );

    const passedSection =
        document.getElementById(
            "passedSection"
        );

    const notPublishedSection =
        document.getElementById(
            "notPublishedSection"
        );


    const closingList =
        document.getElementById(
            "closingList"
        );

    const upcomingList =
        document.getElementById(
            "upcomingList"
        );

    const passedList =
        document.getElementById(
            "passedList"
        );

    const notPublishedList =
        document.getElementById(
            "notPublishedList"
        );


    const closingSectionCount =
        document.getElementById(
            "closingSectionCount"
        );

    const upcomingSectionCount =
        document.getElementById(
            "upcomingSectionCount"
        );

    const passedSectionCount =
        document.getElementById(
            "passedSectionCount"
        );


    /* =========================
       AUTH
    ========================= */

    if (!token) {

        window.location.href =
            "login.html";

        return;
    }


    /* =========================
       STATE
    ========================= */

    let allDeadlines = [];

    let currentFilter = "all";


    /* =========================
       START
    ========================= */

    loadDeadlines();


    /* =========================
       LOAD DEADLINES
    ========================= */

    async function loadDeadlines() {

        try {

            const response =
                await fetch(
                    API_BASE_URL +
                    "/deadlines/me",
                    {
                        method: "GET",

                        headers: {
                            "Authorization":
                                "Bearer " + token
                        }
                    }
                );


            const data =
                await response.json();


            if (
                response.status === 401 ||
                response.status === 403
            ) {

                localStorage.removeItem(
                    "token"
                );

                window.location.href =
                    "login.html";

                return;
            }


            if (!response.ok) {

                throw new Error(
                    data.detail ||
                    "Unable to load deadlines."
                );
            }


            allDeadlines =
                data.deadlines || [];


            loadingMessage.style.display =
                "none";


            updateSummary(
                allDeadlines
            );


            deadlineSections.style.display =
                "block";


            setupFilters();


            renderDeadlines(
                allDeadlines
            );


        } catch (error) {

            console.error(error);


            loadingMessage.style.display =
                "none";


            errorMessage.style.display =
                "block";


            errorMessage.innerText =
                error.message ||
                "Unable to connect to backend.";

        }

    }


    /* =========================
       SUMMARY
    ========================= */

    function updateSummary(
        deadlines
    ) {

        const closing =
            deadlines.filter(
                isClosingSoon
            );

        const upcoming =
            deadlines.filter(
                isUpcoming
            );

        const passed =
            deadlines.filter(
                isPassed
            );


        totalCount.innerText =
            deadlines.length;

        closingCount.innerText =
            closing.length;

        upcomingCount.innerText =
            upcoming.length;

        passedCount.innerText =
            passed.length;


        closingSectionCount.innerText =
            closing.length;

        upcomingSectionCount.innerText =
            upcoming.length;

        passedSectionCount.innerText =
            passed.length;

    }


    /* =========================
       FILTERS
    ========================= */

    function setupFilters() {

        const filters =
            document.querySelectorAll(
                ".deadline-filter"
            );


        filters.forEach(
            function (button) {

                button.addEventListener(
                    "click",
                    function () {

                        filters.forEach(
                            function (item) {
                                item.classList.remove(
                                    "active"
                                );
                            }
                        );


                        button.classList.add(
                            "active"
                        );


                        currentFilter =
                            button.dataset.filter;


                        renderDeadlines(
                            allDeadlines
                        );

                    }
                );

            }
        );

    }


    /* =========================
       RENDER
    ========================= */

    function renderDeadlines(
        deadlines
    ) {

        clearLists();


        const closing =
            deadlines.filter(
                isClosingSoon
            );

        const upcoming =
            deadlines.filter(
                isUpcoming
            );

        const passed =
            deadlines.filter(
                isPassed
            );

        const notPublished =
            deadlines.filter(
                isNotPublished
            );


        let visibleSomething =
            false;


        if (
            currentFilter === "all" ||
            currentFilter === "closing"
        ) {

            if (closing.length > 0) {

                renderList(
                    closing,
                    closingList
                );

                closingSection.style.display =
                    "block";

                visibleSomething = true;

            } else {

                closingSection.style.display =
                    "none";
            }

        } else {

            closingSection.style.display =
                "none";
        }


        if (
            currentFilter === "all" ||
            currentFilter === "upcoming"
        ) {

            if (upcoming.length > 0) {

                renderList(
                    upcoming,
                    upcomingList
                );

                upcomingSection.style.display =
                    "block";

                visibleSomething = true;

            } else {

                upcomingSection.style.display =
                    "none";
            }

        } else {

            upcomingSection.style.display =
                "none";
        }


        if (
            currentFilter === "all" ||
            currentFilter === "passed"
        ) {

            if (passed.length > 0) {

                renderList(
                    passed,
                    passedList
                );

                passedSection.style.display =
                    "block";

                visibleSomething = true;

            } else {

                passedSection.style.display =
                    "none";
            }

        } else {

            passedSection.style.display =
                "none";
        }


        /*
         * Not published is shown only
         * in the All view.
         */

        if (
            currentFilter === "all" &&
            notPublished.length > 0
        ) {

            renderList(
                notPublished,
                notPublishedList
            );

            notPublishedSection.style.display =
                "block";

            visibleSomething = true;

        } else {

            notPublishedSection.style.display =
                "none";
        }


        if (visibleSomething) {

            emptyMessage.style.display =
                "none";

        } else {

            emptyMessage.style.display =
                "block";
        }

    }


    /* =========================
       RENDER LIST
    ========================= */

    function renderList(
        deadlines,
        container
    ) {

        deadlines.forEach(
            function (deadline) {

                const card =
                    createDeadlineCard(
                        deadline
                    );

                container.appendChild(
                    card
                );

            }
        );

    }


    /* =========================
       CREATE CARD
    ========================= */

    function createDeadlineCard(
        deadline
    ) {

        const card =
            document.createElement("article");


        card.className =
            "deadline-card";


        const statusClass =
            getStatusClass(
                deadline.status
            );


        const universityName =
            deadline.university_name ||
            deadline.university ||
            "University";


        card.innerHTML = `

            <div class="deadline-card-top">

                <div>

                    <h3>
                        ${escapeHTML(
                            universityName
                        )}
                    </h3>

                    <span class="deadline-cycle">
                        ${escapeHTML(
                            deadline.application_cycle ||
                            "Application Cycle Not Specified"
                        )}
                    </span>

                </div>

                <span class="
                    status
                    ${statusClass}
                ">
                    ${escapeHTML(
                        deadline.status ||
                        "UNKNOWN"
                    )}
                </span>

            </div>


            <div class="deadline-card-body">

                <div class="deadline-detail">

                    <span class="detail-label">
                        Program
                    </span>

                    <span class="detail-value">
                        ${escapeHTML(
                            deadline.program ||
                            "Not specified"
                        )}
                    </span>

                </div>


                <div class="deadline-detail">

                    <span class="detail-label">
                        Scholarship
                    </span>

                    <span class="detail-value">
                        ${escapeHTML(
                            deadline.scholarship ||
                            "Not specified"
                        )}
                    </span>

                </div>


                <div class="deadline-detail">

                    <span class="detail-label">
                        Application Type
                    </span>

                    <span class="detail-value">
                        ${escapeHTML(
                            deadline.application_type ||
                            "Not specified"
                        )}
                    </span>

                </div>


                <div class="deadline-detail">

                    <span class="detail-label">
                        Opening Date
                    </span>

                    <span class="detail-value">
                        ${formatDate(
                            deadline.opening_date
                        )}
                    </span>

                </div>


                <div class="deadline-detail deadline-main-date">

                    <span class="detail-label">
                        Application Deadline
                    </span>

                    <span class="deadline-date">
                        ${formatDate(
                            deadline.deadline_date
                        )}
                    </span>

                </div>

            </div>


            <div class="deadline-card-footer">

                <div class="deadline-source">

                    <span>
                        Source:
                    </span>

                    <a
                        href="${escapeAttribute(
                            deadline.source_url
                        )}"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        ${escapeHTML(
                            deadline.source_name ||
                            "Official Source"
                        )}
                    </a>

                </div>


                <div class="deadline-verified">

                    Last verified:
                    ${formatDateTime(
                        deadline.last_verified_at
                    )}

                </div>

            </div>

        `;


        return card;

    }


    /* =========================
       STATUS HELPERS
    ========================= */

    function isClosingSoon(
        deadline
    ) {

        const status =
            normalizeStatus(
                deadline.status
            );

        return status.includes(
            "closing"
        );

    }


    function isUpcoming(
        deadline
    ) {

        const status =
            normalizeStatus(
                deadline.status
            );

        return status.includes(
            "upcoming"
        );

    }


    function isPassed(
        deadline
    ) {

        const status =
            normalizeStatus(
                deadline.status
            );

        return (
            status.includes("passed") ||
            status.includes("expired")
        );

    }


    function isNotPublished(
        deadline
    ) {

        const status =
            normalizeStatus(
                deadline.status
            );

        return (
            status.includes(
                "not published"
            )
        );

    }


    function normalizeStatus(
        status
    ) {

        return String(
            status || ""
        ).toLowerCase();

    }


    function getStatusClass(
        status
    ) {

        const normalized =
            normalizeStatus(
                status
            );


        if (
            normalized.includes(
                "passed"
            ) ||
            normalized.includes(
                "expired"
            )
        ) {

            return "expired";

        }


        if (
            normalized.includes(
                "closing"
            )
        ) {

            return "closing";

        }


        if (
            normalized.includes(
                "upcoming"
            )
        ) {

            return "upcoming";

        }


        if (
            normalized.includes(
                "not published"
            )
        ) {

            return "not-published";

        }


        return "";

    }


    /* =========================
       CLEAR
    ========================= */

    function clearLists() {

        closingList.innerHTML =
            "";

        upcomingList.innerHTML =
            "";

        passedList.innerHTML =
            "";

        notPublishedList.innerHTML =
            "";

    }


    /* =========================
       DATE
    ========================= */

    function formatDate(
        value
    ) {

        if (!value) {

            return "Not published";

        }


        const date =
            new Date(value);


        if (
            isNaN(
                date.getTime()
            )
        ) {

            return value;

        }


        return date.toLocaleDateString(
            "en-US",
            {
                year: "numeric",
                month: "long",
                day: "numeric"
            }
        );

    }


    function formatDateTime(
        value
    ) {

        if (!value) {

            return "Not available";

        }


        const date =
            new Date(value);


        if (
            isNaN(
                date.getTime()
            )
        ) {

            return value;

        }


        return date.toLocaleString(
            "en-US",
            {
                year: "numeric",
                month: "short",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit"
            }
        );

    }


    /* =========================
       SECURITY
    ========================= */

    function escapeHTML(
        value
    ) {

        if (
            value === null ||
            value === undefined
        ) {

            return "";

        }


        return String(value)
            .replace(
                /&/g,
                "&amp;"
            )
            .replace(
                /</g,
                "&lt;"
            )
            .replace(
                />/g,
                "&gt;"
            )
            .replace(
                /"/g,
                "&quot;"
            )
            .replace(
                /'/g,
                "&#039;"
            );

    }


    function escapeAttribute(
        value
    ) {

        return escapeHTML(
            value
        );

    }

})();