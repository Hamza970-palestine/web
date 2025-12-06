
const API_URL = "http://localhost:4000";

const AuthService = {
    getToken: () => localStorage.getItem("token"),
    setToken: (token) => localStorage.setItem("token", token),
    getUser: () => JSON.parse(localStorage.getItem("user") || "null"),
    setUser: (user) => localStorage.setItem("user", JSON.stringify(user)),

    clear: () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
    },

    isAuthenticated: () => !!localStorage.getItem("token"),

    getRole: () => {
        const user = AuthService.getUser();
        return user ? user.role : "guest";
    },

 

    async register(nickname, email, password) {
        try {
            const response = await fetch(`${API_URL}/auth/register`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ nickname, email, password }),
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.message || "Registration failed");
            }
            return true;
        } catch (err) {
            throw err;
        }
    },

    async login(email, password) {
        try {
            const response = await fetch(`${API_URL}/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.message || "Login failed");
            }

            const data = await response.json();
            this.setToken(data.token);
            this.setUser({
                nickname: data.nickname,
                role: data.role 
            });

            return data;
        } catch (err) {
            throw err;
        }
    },

    logout() {
        this.clear();
        window.location.href = "login.html";
    },


    requireAuth() {
        if (!this.isAuthenticated()) {
            window.location.href = "login.html";
        }
    },

    requireAdmin() {
        this.requireAuth();
        if (this.getRole() !== "admin") {
            alert("Access Denied: Admins only.");
            window.location.href = "main.html";
        }
    },


    updateHeader() {
        
        const authLink = document.getElementById("auth-link"); 
        const adminLink = document.getElementById("admin-link"); 
        const userGreeting = document.getElementById("user-greeting");
        const profileLink = document.getElementById("profile-link");

        if (this.isAuthenticated()) {
            const user = this.getUser();

            if (authLink) {
                authLink.innerText = "Logout";
                authLink.href = "#";
                authLink.onclick = (e) => {
                    e.preventDefault();
                    this.logout();
                };
            }

            if (userGreeting) userGreeting.innerText = `Hello, ${user.nickname}`;

            if (adminLink) {
                if (user.role === "admin") {
                    adminLink.style.display = "inline-block";
                } else {
                    adminLink.style.display = "none";
                }
            }

            if (profileLink) profileLink.style.display = "inline-block";

        } else {
            if (authLink) {
                authLink.innerText = "Login";
                authLink.href = "login.html";
                authLink.onclick = null;
            }

            if (userGreeting) userGreeting.innerText = "";
            if (adminLink) adminLink.style.display = "none";
            if (profileLink) profileLink.style.display = "none";
        }
    }
};

document.addEventListener("DOMContentLoaded", () => {
    setTimeout(() => AuthService.updateHeader(), 500);
});

window.AuthService = AuthService;
