const existingToken =
    localStorage.getItem("token");

if (existingToken) {

    window.location.replace(
        "dashboard.html"
    );

}

const loginForm = document.getElementById("loginForm");
const message = document.getElementById("message");

loginForm.addEventListener(
    "submit",
    async function (event) {

        event.preventDefault();

        const email =
            document.getElementById("loginEmail").value;

        const password =
            document.getElementById("loginPassword").value;

        try {

            const response = await fetch(
                "http://127.0.0.1:8000/auth/login",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        email: email,
                        password: password
                    })
                }
            );

            const data = await response.json();

            if (response.ok) {

                localStorage.setItem(
                    "token",
                    data.access_token
                );

                localStorage.setItem(
                    "user",
                    JSON.stringify(data.user)
                );

                message.innerText =
                    "Login Successful. Redirecting...";

                setTimeout(() => {

                    window.location.href =
                        "dashboard.html";

                }, 1500);

            } else {

                message.innerText =
                    data.detail || "Login Failed";

            }

        } catch (error) {

            console.error(error);

            message.innerText =
                "Unable to connect to server";

        }

    }
);