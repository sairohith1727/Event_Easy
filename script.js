const EVENT_KEY = "eventEase_role_events_v2";
const USER_KEY = "eventEase_students_v2";
const REG_KEY = "eventEase_role_regs_v2";
const SESSION_KEY = "eventEase_session_v2";
const facultyAccount = {
    email: "faculty@eventease.edu", password: "Faculty@123", name: "Faculty Admin"
}
;
const starterEvents = [
{
    id:"seed1", name:"CodeSprint 2026", category:"Technical", date:futureDate(5), venue:"Computer Science Lab", seats:80, description:"A friendly coding challenge for students who love building and solving problems."
}
,
{
    id:"seed2", name:"Campus Cultural Night", category:"Cultural", date:futureDate(9), venue:"Open Air Auditorium", seats:180, description:"An evening of music, dance, performances and creative expression."
}
,
{
    id:"seed3", name:"Inter-College Football Cup", category:"Sports", date:futureDate(13), venue:"College Sports Ground", seats:120, description:"Bring your team spirit and cheer for your favourite campus team."
}
,
{
    id:"seed4", name:"UI/UX Design Workshop", category:"Workshop", date:futureDate(17), venue:"Innovation Studio", seats:45, description:"Explore design thinking, wireframes and practical interface design."
}
,
{
    id:"seed5", name:"Green Campus Drive", category:"Community", date:futureDate(21), venue:"Main Campus Garden", seats:100, description:"Join fellow students for a campus cleanliness and tree-planting activity."
}
,
{
    id:"seed6", name:"AI & Robotics Expo", category:"Technical", date:futureDate(25), venue:"Seminar Hall A", seats:95, description:"Discover student projects, robotics demonstrations and emerging technology."
}
,
{
    id:"seed7", name:"Photography Walk", category:"Cultural", date:futureDate(30), venue:"College Main Gate", seats:35, description:"Capture campus life and learn simple photography techniques with peers."
}
,
{
    id:"seed8", name:"Career Readiness Session", category:"Workshop", date:futureDate(34), venue:"Placement Cell Hall", seats:70, description:"A practical session on resumes, communication and interview preparation."
}
];
let events = readData(EVENT_KEY, null);
if (!events) events = starterEvents;
let students = readData(USER_KEY, []);
let registrations = readData(REG_KEY, []);
let currentUser = readData(SESSION_KEY, null);
let selectedRole = "student";
let editingId = null;
let selectedEventId = null;
function futureDate(days) {
    const date = new Date();
    date.setDate(date.getDate() + days);
    const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 10);
}
function readData(key, fallback) {
    try {
        const value = localStorage.getItem(key);
        return value ? JSON.parse(value) : fallback;
    }  catch (error) {
        return fallback;
    }
}
function saveData() {
    localStorage.setItem(EVENT_KEY, JSON.stringify(events));
    localStorage.setItem(USER_KEY, JSON.stringify(students));
    localStorage.setItem(REG_KEY, JSON.stringify(registrations));
    localStorage.setItem(SESSION_KEY, JSON.stringify(currentUser));
}
function today() {
    const date = new Date();
    return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}
function formatDate(value) {
    return new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", {
        day: "2-digit", month: "short", year: "numeric"
    }
    );
}
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#039;"
    })[character]);
}

function showToast(message) {
    const toast = document.getElementById("toast");
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => toast.classList.remove("show"), 2400);
}

function setRole(role) {
    selectedRole = role;
    document.querySelectorAll(".role-option").forEach(button => {
        button.classList.toggle("active", button.dataset.role === role);
    });
    document.getElementById("loginIdLabel").firstChild.textContent =
        role === "student" ? "Student email" : "Faculty email";
    document.getElementById("loginId").placeholder =
        role === "student" ? "name@college.edu" : "faculty@eventease.edu";
    document.getElementById("studentSignupLine").classList.toggle("hidden", role !== "student");
    document.getElementById("demoHint").innerHTML = role === "faculty"
        ? "<strong>Faculty demo:</strong> faculty@eventease.edu / Faculty@123"
        : "<strong>New student?</strong> Create an account using your college email. Demo data stays in this browser.";
    document.getElementById("loginError").textContent = "";
}

function signIn(event) {
    event.preventDefault();
    const email = document.getElementById("loginId").value.trim().toLowerCase();
    const password = document.getElementById("loginPassword").value;
    const error = document.getElementById("loginError");

    if (selectedRole === "faculty") {
        if (email === facultyAccount.email && password === facultyAccount.password) {
            currentUser = { role:"faculty", name:facultyAccount.name, email };
            enterApp();
        } else {
            error.textContent = "Faculty login details are not correct. Check the demo credentials below.";
        }
        return;
    }

    const student = students.find(item => item.email === email && item.password === password);
    if (!student) {
        error.textContent = "Student account not found. Create an account first or check your details.";
        return;
    }
    currentUser = { role:"student", name:student.name, email:student.email };
    enterApp();
}

function signUp(event) {
    event.preventDefault();
    const name = document.getElementById("signupName").value.trim();
    const email = document.getElementById("signupEmail").value.trim().toLowerCase();
    const password = document.getElementById("signupPassword").value;
    const error = document.getElementById("signupError");

    if (students.some(student => student.email === email)) {
        error.textContent = "An account with this email already exists. Please sign in.";
        return;
    }

    students.push({ name, email, password });
    currentUser = { role:"student", name, email };
    saveData();
    closeModal("signupModal");
    enterApp();
    showToast("Student account created.");
}

function enterApp() {
    saveData();
    document.getElementById("authScreen").classList.add("hidden");
    document.getElementById("appScreen").classList.remove("hidden");

    const isFaculty = currentUser.role === "faculty";
    const initial = currentUser.name.charAt(0).toUpperCase();

    document.getElementById("userName").textContent = currentUser.name;
    document.getElementById("userRole").textContent = isFaculty ? "Faculty workspace" : "Student portal";
    document.getElementById("userAvatar").textContent = initial;
    document.getElementById("sideName").textContent = currentUser.name;
    document.getElementById("sideRole").textContent = isFaculty ? "Faculty account" : "Student account";
    document.getElementById("sideAvatar").textContent = initial;

    document.getElementById("myRegistrationsNav").classList.toggle("hidden", isFaculty);
    document.getElementById("manageEventsNav").classList.toggle("hidden", !isFaculty);
    document.getElementById("allRegistrationsNav").classList.toggle("hidden", !isFaculty);
    document.getElementById("createEventTop").classList.toggle("hidden", !isFaculty);

    document.getElementById("bannerTitle").textContent = isFaculty
        ? "Your campus events, all in one place."
        : "Your next campus memory starts here.";
    document.getElementById("bannerText").textContent = isFaculty
        ? "Create activities, keep track of registrations and bring students together."
        : "Discover activities, reserve your place and make the most of campus life.";

    openPage("dashboard");
}

function signOut() {
    currentUser = null;
    saveData();
    document.getElementById("appScreen").classList.add("hidden");
    document.getElementById("authScreen").classList.remove("hidden");
    document.getElementById("loginForm").reset();
    setRole("student");
}

const pageInfo = {
    dashboard:["Your CAMPUS, YOUR MOMENTS","Dashboard","Here is what's happening around campus."],
    events:["DISCOVER & PARTICIPATE","Explore events","Find an event that matches your interests."],
    myRegistrations:["YOUR EVENT PASSES","My registrations","Your confirmed campus event registrations."],
    manageEvents:["FACULTY CONTROL CENTRE","Manage events","Create and maintain campus activities."],
    allRegistrations:["REGISTRATION OVERVIEW","Student registrations","Review student sign-ups across all events."]
};

function openPage(page) {
    document.querySelectorAll(".page").forEach(item => item.classList.add("hidden"));
    document.getElementById(`${page}Page`).classList.remove("hidden");
    document.querySelectorAll(".nav-button").forEach(button => {
        button.classList.toggle("active", button.dataset.page === page);
    });
    document.getElementById("pageEyebrow").textContent = pageInfo[page][0];
    document.getElementById("pageTitle").textContent = pageInfo[page][1];
    document.getElementById("pageSubtitle").textContent = pageInfo[page][2];
    document.getElementById("createEventTop").classList.toggle("hidden", !(currentUser.role === "faculty" && page === "manageEvents"));

    if (page === "dashboard") renderDashboard();
    if (page === "events") renderEvents();
    if (page === "myRegistrations") renderMyRegistrations();
    if (page === "manageEvents") renderManageEvents();
    if (page === "allRegistrations") renderAllRegistrations();
}

function renderDashboard() {
    const upcoming = events.filter(item => item.date >= today()).sort((a,b) => a.date.localeCompare(b.date));
    const mine = registrations.filter(item => item.email === currentUser.email);
    document.getElementById("statEvents").textContent = events.length;
    document.getElementById("statRegistrations").textContent =
        currentUser.role === "faculty" ? registrations.length : mine.length;
    document.getElementById("statUpcoming").textContent = upcoming.length;
    document.getElementById("statSecondLabel").textContent =
        currentUser.role === "faculty" ? "TOTAL SIGN-UPS" : "MY REGISTRATIONS";
    document.getElementById("statSecondHint").textContent =
        currentUser.role === "faculty" ? "Across all campus events" : "Your event sign-ups";

    document.getElementById("dashboardEvents").innerHTML = upcoming.slice(0,3).map(item => `
        <article class="mini-event">
            <span class="event-date">${formatDate(item.date).toUpperCase()}</span>
            <h3>${escapeHTML(item.name)}</h3>
            <p>${escapeHTML(item.category)} · ${escapeHTML(item.venue)}</p>
        </article>
    `).join("") || '<p class="empty-state">No upcoming events at the moment.</p>';
}

function renderEvents() {
    const search = document.getElementById("eventSearch").value.trim().toLowerCase();
    const category = document.getElementById("categoryFilter").value;
    const dateMode = document.getElementById("dateFilter").value;

    const filtered = events.filter(item => {
        const text = `${item.name} ${item.category} ${item.venue} ${item.description}`.toLowerCase();
        return text.includes(search) && (!category || item.category === category) &&
            (dateMode === "all" || item.date >= today());
    }).sort((a,b) => a.date.localeCompare(b.date));

    document.getElementById("eventCount").textContent = `${filtered.length} events found`;
    document.getElementById("eventsGrid").innerHTML = filtered.map(item => {
        const count = registrations.filter(reg => reg.eventId === item.id).length;
        const available = Math.max(0, item.seats - count);
        const percent = Math.min(100, count / item.seats * 100);
        const theme = item.category.toLowerCase();
        const symbol = ({technical:"⌘",cultural:"♫",sports:"⚽",workshop:"✎",community:"✦"})[theme] || "✦";
        return `
            <article class="event-card">
                <div class="event-cover ${theme}">
                    <span class="cover-symbol">${symbol}</span>
                    <span class="category-pill">${escapeHTML(item.category)}</span>
                </div>
                <div class="event-body">
                    <h3>${escapeHTML(item.name)}</h3>
                    <p class="event-description">${escapeHTML(item.description || "Join this campus event and take part in the experience.")}</p>
                    <div class="event-details">◷ ${formatDate(item.date)}<br>⌖ ${escapeHTML(item.venue)}</div>
                    <div class="seat-row"><span>${count} registered</span><span>${available} seats left</span></div>
                    <div class="seat-track"><span style="width:${percent}%"></span></div>
                    ${currentUser.role === "student"
                        ? `<button class="event-action" data-action="register" data-id="${item.id}" ${available === 0 || item.date < today() ? "disabled" : ""}>${available === 0 ? "Fully booked" : item.date < today() ? "Event completed" : "Register for event →"}</button>`
                        : `<button class="event-action" disabled>Student registration open</button>`}
                </div>
            </article>`;
    }).join("") || '<p class="empty-state">No events match your search. Try a different category.</p>';
}

function renderMyRegistrations() {
    const mine = registrations.filter(item => item.email === currentUser.email);
    document.getElementById("myRegistrationList").innerHTML = mine.map(item => `
        <div class="registration-item">
            <div><strong>${escapeHTML(item.eventName)}</strong><small>Registered on ${formatDate(item.registeredOn)} · ${escapeHTML(item.email)}</small></div>
            <span class="category-pill">Confirmed</span>
        </div>
    `).join("") || '<p class="empty-state">You have not registered for an event yet. Explore events to reserve your first place.</p>';
}

function renderManageEvents() {
    document.getElementById("manageEventsList").innerHTML = events
        .slice().sort((a,b) => a.date.localeCompare(b.date)).map(item => {
            const count = registrations.filter(reg => reg.eventId === item.id).length;
            return `<div class="manage-item">
                <div><strong>${escapeHTML(item.name)}</strong><small>${formatDate(item.date)} · ${escapeHTML(item.venue)} · ${count}/${item.seats} registrations</small></div>
                <div class="manage-actions"><button class="secondary-button" data-action="edit" data-id="${item.id}">Edit</button> <button class="danger-button" data-action="delete" data-id="${item.id}">Delete</button></div>
            </div>`;
        }).join("") || '<p class="empty-state">No events created yet.</p>';
}

function renderAllRegistrations() {
    const rows = document.getElementById("allRegistrationRows");
    document.getElementById("emptyAllRegistrations").classList.toggle("hidden", registrations.length > 0);
    rows.innerHTML = registrations.map(item => `
        <tr><td><strong>${escapeHTML(item.student)}</strong></td><td>${escapeHTML(item.email)}</td><td>${escapeHTML(item.eventName)}</td><td>${formatDate(item.registeredOn)}</td></tr>
    `).join("");
}

function openEventModal(id = null) {
    editingId = id;
    const item = events.find(event => event.id === id);
    document.getElementById("eventForm").reset();
    document.getElementById("eventError").textContent = "";
    document.getElementById("eventModalTitle").textContent = item ? "Update campus event" : "Create a campus event";
    document.getElementById("eventDate").min = today();
    document.getElementById("eventDate").value = item ? item.date : futureDate(7);
    if (item) {
        document.getElementById("eventName").value = item.name;
        document.getElementById("eventCategory").value = item.category;
        document.getElementById("eventVenue").value = item.venue;
        document.getElementById("eventSeats").value = item.seats;
        document.getElementById("eventDescription").value = item.description || "";
    } else {
        document.getElementById("eventSeats").value = 100;
    }
    document.getElementById("eventModal").classList.remove("hidden");
}

function saveEvent(event) {
    event.preventDefault();
    const item = {
        name:document.getElementById("eventName").value.trim(),
        category:document.getElementById("eventCategory").value,
        date:document.getElementById("eventDate").value,
        venue:document.getElementById("eventVenue").value.trim(),
        seats:Number(document.getElementById("eventSeats").value),
        description:document.getElementById("eventDescription").value.trim()
    };
    const error = document.getElementById("eventError");
    if (!item.name || !item.date || !item.venue || !Number.isInteger(item.seats) || item.seats < 1) {
        error.textContent = "Please complete all required fields correctly.";
        return;
    }
    if (item.date < today()) {
        error.textContent = "Please choose today or a future date.";
        return;
    }
    const old = events.find(eventItem => eventItem.id === editingId);
    const registeredCount = old ? registrations.filter(reg => reg.eventId === old.id).length : 0;
    if (item.seats < registeredCount) {
        error.textContent = `Seats cannot be lower than existing registrations (${registeredCount}).`;
        return;
    }
    if (old) Object.assign(old, item);
    else events.push({ id:Date.now().toString(36), ...item });
    saveData();
    closeModal("eventModal");
    renderManageEvents();
    renderEvents();
    renderDashboard();
    showToast(old ? "Event details updated." : "New event published.");
}

function openRegistrationModal(id) {
    const item = events.find(event => event.id === id);
    if (!item) return;
    const count = registrations.filter(reg => reg.eventId === id).length;
    if (count >= item.seats) return showToast("This event is fully booked.");
    if (registrations.some(reg => reg.eventId === id && reg.email === currentUser.email)) {
        return showToast("You have already registered for this event.");
    }
    selectedEventId = id;
    document.getElementById("registerEventName").textContent = item.name;
    document.getElementById("studentName").value = currentUser.name;
    document.getElementById("studentEmail").value = currentUser.email;
    document.getElementById("registrationError").textContent = "";
    document.getElementById("registerModal").classList.remove("hidden");
}

function saveRegistration(event) {
    event.preventDefault();
    const item = events.find(eventItem => eventItem.id === selectedEventId);
    const count = registrations.filter(reg => reg.eventId === selectedEventId).length;
    const error = document.getElementById("registrationError");
    if (!item || count >= item.seats) {
        error.textContent = "Sorry, no seats are available.";
        return;
    }
    if (registrations.some(reg => reg.eventId === selectedEventId && reg.email === currentUser.email)) {
        error.textContent = "You are already registered for this event.";
        return;
    }
    registrations.push({
        id:Date.now().toString(36),
        eventId:item.id,
        eventName:item.name,
        student:currentUser.name,
        email:currentUser.email,
        registeredOn:today()
    });
    saveData();
    closeModal("registerModal");
    renderEvents();
    renderDashboard();
    showToast("Your event place is confirmed.");
}

function deleteEvent(id) {
    const item = events.find(event => event.id === id);
    if (!item) return;
    if (registrations.some(reg => reg.eventId === id)) {
        showToast("This event has student registrations, so it cannot be deleted.");
        return;
    }
    if (!confirm(`Delete "${item.name}" from the event list?`)) return;
    events = events.filter(event => event.id !== id);
    saveData();
    renderManageEvents();
    renderEvents();
    renderDashboard();
    showToast("Event deleted.");
}

function exportCSV() {
    if (!registrations.length) return showToast("There are no registrations to export.");
    const rows = [["Student","Email","Event","Registered On"], ...registrations.map(reg =>
        [reg.student,reg.email,reg.eventName,reg.registeredOn])];
    const csv = rows.map(row => row.map(value => `"${String(value).replace(/"/g,'""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], {type:"text/csv;charset=utf-8"});
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "eventease_student_registrations.csv";
    link.click();
    URL.revokeObjectURL(url);
    showToast("Registration report downloaded.");
}

function closeModal(id) {
    document.getElementById(id).classList.add("hidden");
}

document.querySelectorAll(".role-option").forEach(button =>
    button.addEventListener("click", () => setRole(button.dataset.role)));
document.getElementById("loginForm").addEventListener("submit", signIn);
document.getElementById("signupForm").addEventListener("submit", signUp);
document.getElementById("showSignup").addEventListener("click", () => {
    document.getElementById("signupForm").reset();
    document.getElementById("signupError").textContent = "";
    document.getElementById("signupModal").classList.remove("hidden");
});
document.getElementById("logoutButton").addEventListener("click", signOut);
document.querySelectorAll(".nav-button").forEach(button =>
    button.addEventListener("click", () => openPage(button.dataset.page)));
document.querySelectorAll("[data-open-page]").forEach(button =>
    button.addEventListener("click", () => openPage(button.dataset.openPage)));
document.querySelectorAll("[data-close]").forEach(button =>
    button.addEventListener("click", () => closeModal(button.dataset.close)));
document.getElementById("createEventButton").addEventListener("click", () => openEventModal());
document.getElementById("createEventTop").addEventListener("click", () => openEventModal());
document.getElementById("eventForm").addEventListener("submit", saveEvent);
document.getElementById("registrationForm").addEventListener("submit", saveRegistration);
document.getElementById("eventSearch").addEventListener("input", renderEvents);
document.getElementById("categoryFilter").addEventListener("change", renderEvents);
document.getElementById("dateFilter").addEventListener("change", renderEvents);
document.getElementById("exportButton").addEventListener("click", exportCSV);

document.getElementById("eventsGrid").addEventListener("click", event => {
    const button = event.target.closest("button[data-action='register']");
    if (button) openRegistrationModal(button.dataset.id);
});
document.getElementById("manageEventsList").addEventListener("click", event => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    if (button.dataset.action === "edit") openEventModal(button.dataset.id);
    if (button.dataset.action === "delete") deleteEvent(button.dataset.id);
});
document.querySelectorAll(".modal-backdrop").forEach(backdrop => {
    backdrop.addEventListener("click", event => {
        if (event.target === backdrop) backdrop.classList.add("hidden");
    });
});

if (currentUser && currentUser.role && currentUser.email) {
    enterApp();
} else {
    document.getElementById("authScreen").classList.remove("hidden");
    document.getElementById("appScreen").classList.add("hidden");
    setRole("student");
}
