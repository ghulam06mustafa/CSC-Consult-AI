const existingToken =
    localStorage.getItem("token");

if (existingToken) {

    window.location.replace(
        "dashboard.html"
    );

}

const registerForm =
    document.getElementById("registerForm");

const message =
    document.getElementById("message");


registerForm.addEventListener(
    "submit",
    async function (event) {

        event.preventDefault();

        const full_name =
            document.getElementById("name").value;

        const email =
            document.getElementById("email").value;

        const password =
            document.getElementById("password").value;

        try {

            const response = await fetch(
                "http://127.0.0.1:8000/auth/register",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        full_name: full_name,
                        email: email,
                        password: password
                    })
                }
            );

            const data =
                await response.json();

            if (response.ok) {

                message.innerText =
                    "Registration Successful. Redirecting to Login...";

                setTimeout(() => {

                    window.location.replace(
                        "login.html"
                    );

                }, 1500);

            } else {

                message.innerText =
                    data.detail || "Registration Failed";

            }

        } catch (error) {

            console.error(error);

            message.innerText =
                "Unable to connect to server";

        }

    }
);