(function () {

    const API_BASE_URL = "http://127.0.0.1:8000";

    const recommendationToken = localStorage.getItem("token");

    const generateBtn = document.getElementById("generateBtn");
    const resultsBox = document.getElementById("results");
    const messageBox = document.getElementById("messageBox");
    const logoutBtn = document.getElementById("logoutBtn");

    if (!recommendationToken) {
        window.location.href = "login.html";
        return;
    }

    if (logoutBtn) {
        logoutBtn.addEventListener("click", function (e) {
            e.preventDefault();

            localStorage.removeItem("token");

            window.location.href = "login.html";
        });
    }

    generateBtn.addEventListener("click", async function () {
        await generateRecommendations();
    });


    async function generateRecommendations() {

        clearMessage();

        try {

            generateBtn.disabled = true;
            generateBtn.innerText = "Generating...";

            resultsBox.innerText =
                "AI is generating recommendations. Please wait...";


            const response = await fetch(
                API_BASE_URL + "/recommendations/me",
                {
                    method: "GET",

                    headers: {
                        "Authorization": "Bearer " + recommendationToken
                    }
                }
            );


            const data = await response.json();


            if (response.status === 401 || response.status === 403) {

                localStorage.removeItem("token");

                window.location.href = "login.html";

                return;
            }


            if (!response.ok) {

                showMessage(
                    data.detail || "Recommendation failed.",
                    "error"
                );

                resultsBox.innerText = "";

                return;
            }


            if (
                !data.recommendations ||
                !Array.isArray(data.recommendations)
            ) {

                showMessage(
                    "Invalid recommendation response from backend.",
                    "error"
                );

                resultsBox.innerText = "";

                return;
            }


            renderRecommendations(data.recommendations);

        } catch (error) {

            console.error(error);

            showMessage(
                "Unable to connect to backend.",
                "error"
            );

            resultsBox.innerText = "";

        } finally {

            generateBtn.disabled = false;

            generateBtn.innerText =
                "Generate AI Recommendations";
        }
    }


    function renderRecommendations(recommendations) {

        resultsBox.innerHTML = "";


        recommendations.forEach(function (recommendation, index) {

            const card = document.createElement("div");

            card.className = "recommendation-card";


            const title = document.createElement("h3");

            title.innerText =
                `${index + 1}. ${recommendation.name || "University"}`;

            card.appendChild(title);


            addField(card, "City", recommendation.city);

            addField(
                card,
                "Official Website",
                recommendation.official_website
            );

            addField(
                card,
                "Admissions",
                recommendation.admissions_link
            );

            addField(
                card,
                "Suitable Program",
                recommendation.suitable_program
            );

            addField(
                card,
                "CSC Scholarship",
                recommendation.csc_scholarship_suitability
            );

            addField(
                card,
                "Match Score",
                `${recommendation.match_score}%`
            );

            addField(
                card,
                "Reason",
                recommendation.reason
            );

            addField(
                card,
                "Application Tip",
                recommendation.application_tip
            );


            const documentsTitle =
                document.createElement("strong");

            documentsTitle.innerText =
                "Required Documents:";

            card.appendChild(documentsTitle);


            const documentsList =
                document.createElement("ul");


            if (Array.isArray(recommendation.required_documents)) {

                recommendation.required_documents.forEach(
                    function (documentName) {

                        const li =
                            document.createElement("li");

                        li.innerText = documentName;

                        documentsList.appendChild(li);
                    }
                );
            }


            card.appendChild(documentsList);

            resultsBox.appendChild(card);
        });
    }


    function addField(parent, label, value) {

        const paragraph =
            document.createElement("p");

        const strong =
            document.createElement("strong");

        strong.innerText = label + ":";

        paragraph.appendChild(strong);

        paragraph.appendChild(
            document.createTextNode(
                " " + (value || "Not provided")
            )
        );

        parent.appendChild(paragraph);
    }


    function showMessage(message, type) {

        messageBox.innerText = message;

        messageBox.className =
            "message-box " + type;

        messageBox.style.display = "block";
    }


    function clearMessage() {

        messageBox.innerText = "";

        messageBox.className = "message-box";

        messageBox.style.display = "none";
    }

})();