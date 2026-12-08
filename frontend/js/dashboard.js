const user =
    JSON.parse(
        localStorage.getItem("user")
    );

if (user) {

    document.getElementById(
        "welcomeMessage"
    ).innerText =
        `Welcome ${user.full_name}`;

}

document.getElementById(
    "logoutBtn"
).addEventListener(
    "click",
    function (event) {

        event.preventDefault();

        localStorage.removeItem("token");
        localStorage.removeItem("user");

        window.location.replace(
            "login.html"
        );

    }
);