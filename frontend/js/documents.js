(function () {

    const API_BASE_URL = "http://127.0.0.1:8000";

    const token = localStorage.getItem("token");

    const docType = document.getElementById("docType");
    const docInput = document.getElementById("docInput");
    const generateBtn = document.getElementById("generateDocBtn");
    const docOutput = document.getElementById("docOutput");

    if (!token) {
        window.location.href = "login.html";
        return;
    }

    generateBtn.addEventListener("click", async function () {

        const documentType = docType.value;
        const details = docInput.value.trim();

        if (!details) {

            docOutput.innerHTML =
                "<p>Please enter your details before generating the document.</p>";

            return;
        }

        try {

            generateBtn.disabled = true;
            generateBtn.innerText = "Generating...";

            docOutput.innerHTML =
                "<p>AI is generating your document. Please wait...</p>";

            const response = await fetch(
                API_BASE_URL + "/documents/generate",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": "Bearer " + token
                    },

                    body: JSON.stringify({
                        document_type: documentType,
                        details: details
                    })
                }
            );

            const data = await response.json();

            if (response.status === 401 || response.status === 403) {

                localStorage.removeItem("token");

                window.location.href = "login.html";

                return;
            }

            if (!response.ok) {

                docOutput.innerHTML =
                    "<p>" +
                    (data.detail || "Document generation failed.") +
                    "</p>";

                return;
            }

            displayDocument(data);

        } catch (error) {

            console.error(error);

            docOutput.innerHTML =
                "<p>Unable to connect to backend.</p>";

        } finally {

            generateBtn.disabled = false;
            generateBtn.innerText = "Generate Document";
        }
    });


    function displayDocument(data) {

        docOutput.innerHTML = "";

        const title = document.createElement("h2");

        title.innerText =
            data.document_type;

        docOutput.appendChild(title);


        const content = document.createElement("div");

        content.className = "generated-document";

        content.innerText = data.content;

        docOutput.appendChild(content);
    }

})();