// =====================
// ACTIVE NAVIGATION (only for index page)
// =====================
const sections = document.querySelectorAll("section");
const navLinks = document.querySelectorAll(".nav-link");

if (sections.length > 0) {
    window.addEventListener("scroll", () => {
        let current = "";

        sections.forEach(section => {
            const sectionTop = section.offsetTop - 120;
            if (window.scrollY >= sectionTop) {
                current = section.getAttribute("id");
            }
        });

        navLinks.forEach(link => {
            link.classList.remove("active");
            if (link.getAttribute("href") === "#" + current) {
                link.classList.add("active");
            }
        });
    });
}


// =====================
// SMART NAVIGATION FIX
// =====================
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', function (e) {

        const href = this.getAttribute("href");

        // SAME PAGE SCROLL
        if (href.startsWith("#")) {
            e.preventDefault();

            const targetSection = document.querySelector(href);

            if (targetSection) {
                window.scrollTo({
                    top: targetSection.offsetTop - 70,
                    behavior: "smooth"
                });
            }
        }
        // DIFFERENT PAGE (index.html#section) → allow default
    });
});


// =====================
// REGISTER FORM
// =====================
const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", function (e) {
        e.preventDefault();

        const name = document.getElementById("name").value;
        const email = document.getElementById("email").value;
        const password = document.getElementById("password").value;

        console.log("Register Data:", { name, email, password });

        alert("Registration submitted (backend later)");
    });
}


// =====================
// DEBUG
// =====================
console.log("CSC Consult AI JS Loaded");




const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", function (e) {
        e.preventDefault();

        const email = document.getElementById("loginEmail").value;
        const password = document.getElementById("loginPassword").value;

        console.log("Login Data:", { email, password });

        alert("Login submitted (backend later)");
    });
}



// highlight active sidebar link
const sidebarLinks = document.querySelectorAll(".sidebar a");

sidebarLinks.forEach(link => {
    link.addEventListener("click", () => {
        sidebarLinks.forEach(l => l.classList.remove("active"));
        link.classList.add("active");
    });
});



const profileForm = document.getElementById("profileForm");

if (profileForm) {
    profileForm.addEventListener("submit", function (e) {
        e.preventDefault();

        const data = {
            name: document.getElementById("fullName").value,
            degree: document.getElementById("degree").value,
            field: document.getElementById("field").value,
            cgpa: document.getElementById("cgpa").value,
            interests: document.getElementById("interests").value
        };

        console.log("Profile Data:", data);

        alert("Profile saved (backend later)");
    });
}


const generateBtn = document.getElementById("generateBtn");

if (generateBtn) {
    generateBtn.addEventListener("click", () => {
        alert("AI Recommendations will be generated (backend later)");
    });
}



const generateDocBtn = document.getElementById("generateDocBtn");

if (generateDocBtn) {
    generateDocBtn.addEventListener("click", () => {
        const type = document.getElementById("docType").value;
        const input = document.getElementById("docInput").value;

        console.log("Generate:", { type, input });

        document.getElementById("docOutput").innerHTML =
            "<p><strong>Generated " + type.toUpperCase() + ":</strong><br>AI content will appear here...</p>";
    });
}




const sendBtn = document.getElementById("sendBtn");

if (sendBtn) {
    sendBtn.addEventListener("click", () => {
        const input = document.getElementById("chatInput");
        const chatBox = document.getElementById("chatBox");

        const text = input.value.trim();
        if (!text) return;

        // user message
        const userMsg = document.createElement("div");
        userMsg.classList.add("message", "user");
        userMsg.innerText = text;
        chatBox.appendChild(userMsg);

        // bot reply (placeholder)
        const botMsg = document.createElement("div");
        botMsg.classList.add("message", "bot");
        botMsg.innerText = "AI response will appear here...";
        chatBox.appendChild(botMsg);

        input.value = "";
        chatBox.scrollTop = chatBox.scrollHeight;
    });
}