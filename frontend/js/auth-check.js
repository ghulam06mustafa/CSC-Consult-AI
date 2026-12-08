const token =
    localStorage.getItem("token");

if (
    token === null ||
    token === undefined ||
    token === ""
) {

    window.location.replace(
        "login.html"
    );

}