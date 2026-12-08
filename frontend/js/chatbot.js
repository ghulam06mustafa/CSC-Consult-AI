(function () {

    const API_BASE_URL = "http://127.0.0.1:8000";

    const token = localStorage.getItem("token");

    const chatBox = document.getElementById("chatBox");
    const chatInput = document.getElementById("chatInput");
    const sendBtn = document.getElementById("sendBtn");

    if (!token) {
        window.location.href = "login.html";
        return;
    }


    sendBtn.addEventListener("click", function () {
        sendMessage();
    });


    chatInput.addEventListener("keydown", function (event) {

        if (event.key === "Enter") {

            event.preventDefault();

            sendMessage();
        }
    });


    async function sendMessage() {

        const question = chatInput.value.trim();

        if (!question) {
            return;
        }


        addMessage(question, "user");

        chatInput.value = "";

        sendBtn.disabled = true;

        addMessage(
            "Thinking...",
            "bot",
            "loading-message"
        );


        try {

            const response = await fetch(
                API_BASE_URL + "/chatbot/ask",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": "Bearer " + token
                    },

                    body: JSON.stringify({
                        question: question
                    })
                }
            );


            const data = await response.json();


            const loadingMessage =
                document.querySelector(".loading-message");

            if (loadingMessage) {
                loadingMessage.remove();
            }


            if (response.status === 401 ||
                response.status === 403) {

                localStorage.removeItem("token");

                window.location.href = "login.html";

                return;
            }


            if (!response.ok) {

                addMessage(
                    data.detail || "Unable to get a response.",
                    "bot"
                );

                return;
            }


            addMessage(
                data.answer,
                "bot"
            );


        } catch (error) {

            console.error(error);

            const loadingMessage =
                document.querySelector(".loading-message");

            if (loadingMessage) {
                loadingMessage.remove();
            }

            addMessage(
                "Unable to connect to backend.",
                "bot"
            );

        } finally {

            sendBtn.disabled = false;

            chatInput.focus();
        }
    }


    function addMessage(text, type, extraClass = "") {

        const message =
            document.createElement("div");

        message.className =
            "message " + type + " " + extraClass;

        message.innerText = text;

        chatBox.appendChild(message);

        chatBox.scrollTop =
            chatBox.scrollHeight;
    }

})();