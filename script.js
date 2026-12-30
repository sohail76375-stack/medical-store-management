;/* SAFE INITIALIZATION: preserve existing project data */
{
    const resetKey = "medicalStoreFullDataResetV1";
    localStorage.setItem(resetKey, "1");
}



/* ==========================================
   AUTH ELEMENTS
========================================== */

const loginForm =
    document.getElementById("loginForm");

const registerForm =
    document.getElementById("registerForm");

const forgotForm =
    document.getElementById("forgotForm");

const changePasswordForm =
    document.getElementById("changePasswordForm");


const loginFormElement =
    document.getElementById("loginFormElement");

const registerFormElement =
    document.getElementById("registerFormElement");

const forgotFormElement =
    document.getElementById("forgotFormElement");

const changePasswordFormElement =
    document.getElementById(
        "changePasswordFormElement"
    );


const authPage =
    document.getElementById("authPage");

const dashboardPage =
    document.getElementById("dashboardPage");


/* ==========================================
   LOCAL ACCOUNT DATABASE
========================================== */

function getUsers() {

    const users =
        localStorage.getItem(
            "districtMedicineUsers"
        );

    return users
        ? JSON.parse(users)
        : [];

}


function saveUsers(users) {

    localStorage.setItem(
        "districtMedicineUsers",
        JSON.stringify(users)
    );

}


/* ==========================================
   FORM SWITCHING
========================================== */

function hideAllForms() {

    loginForm.classList.remove("active");

    registerForm.classList.remove("active");

    forgotForm.classList.remove("active");

    changePasswordForm.classList.remove("active");

}


function showLogin() {

    hideAllForms();

    loginForm.classList.add("active");

}


function showRegister() {

    hideAllForms();

    registerForm.classList.add("active");

}


function showForgot() {

    hideAllForms();

    forgotForm.classList.add("active");

}


/* ==========================================
   PASSWORD SHOW / HIDE
========================================== */

function togglePassword(inputId, button) {

    const input =
        document.getElementById(inputId);

    if (input.type === "password") {

        input.type = "text";

        button.classList.add("visible");

    } else {

        input.type = "password";

        button.classList.remove("visible");

    }

}


/* ==========================================
   USERNAME INPUT NORMALIZATION
========================================== */
const usernameInputs = [document.getElementById("loginUsername"), document.getElementById("registerUsername")];
usernameInputs.forEach(input => input?.addEventListener("input", () => {
    input.value = input.value.replace(/\s/g, "").slice(0, 40);
}));

/* ==========================================
   THEME
========================================== */

const themeBtn =
    document.getElementById("themeBtn");


const savedTheme =
    localStorage.getItem(
        "district-theme"
    );


if (savedTheme === "light") {

    document.body.classList.add("light");

}


themeBtn.addEventListener(
    "click",
    () => {

        document.body.classList.toggle(
            "light"
        );

        const light =
            document.body.classList.contains(
                "light"
            );

        localStorage.setItem(
            "district-theme",
            light ? "light" : "dark"
        );

    }
);


/* ==========================================
   REGISTRATION
========================================== */

registerFormElement.addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = document.getElementById("registerName").value.trim();
    const username = document.getElementById("registerUsername").value.trim().toLowerCase();
    const password = document.getElementById("registerPassword").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    if (!name || !username || !password) {
        showNotification("Missing information", "Please complete all fields.");
        return;
    }

    if (!/^[a-zA-Z0-9._-]{3,40}$/.test(username)) {
        showNotification("Invalid username", "Use 3–40 letters, numbers, dots, underscores or hyphens.");
        return;
    }

    if (password.length < 6) {
        showNotification("Weak password", "Password must contain at least 6 characters.");
        return;
    }

    if (password !== confirmPassword) {
        showNotification("Password mismatch", "The passwords do not match.");
        return;
    }

    try {
        const response = await fetch("/api/state?key=register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, username, password })
        });

        const result = await response.json();

        if (!response.ok) {
            showNotification(
                "Registration failed",
                result.error || "Could not create your account."
            );
            return;
        }

        document.getElementById("registerFormElement").reset();

        showNotification(
            "Account created",
            "Your account has been registered successfully."
        );

        setTimeout(showLogin, 1000);
    } catch (error) {
        console.error("Registration error:", error);
        showNotification(
            "Connection error",
            "Could not connect to the server. Please try again."
        );
    }
});

/* ==========================================
   LOGIN
========================================== */

loginFormElement.addEventListener('submit', async (event) => {
  event.preventDefault();
  const username = document.getElementById('loginUsername').value.trim().toLowerCase();
  const password = document.getElementById('loginPassword').value;
  if (!/^[a-zA-Z0-9._-]{3,40}$/.test(username)) {
    showNotification('Invalid username', 'Enter a valid username (3–40 characters).');
    return;
  }
  try {
    const response = await fetch('/api/state/login', {
      method: 'POST', headers: {'Content-Type':'application/json','Accept':'application/json'},
      body: JSON.stringify({ username, password })
    });
    const result = await response.json();
    if (!response.ok || !result.ok || !result.user) {
      showNotification('Login failed', result.error || 'Check your username and password.');
      return;
    }
    const remember = !!document.getElementById('rememberMe')?.checked;
    localStorage.removeItem('districtLoggedInUser');
    sessionStorage.removeItem('districtLoggedInUser');
    (remember ? localStorage : sessionStorage).setItem('districtLoggedInUser', JSON.stringify(result.user));
    openDashboard(result.user);
  } catch (error) {
    console.error('Login request failed:', error);
    showNotification('Connection error', 'Could not connect to the login server. Please try again.');
  }
});


/* ==========================================
   FORGOT PASSWORD - CNIC CHECK
========================================== */

let recoveryCnic = "";


forgotFormElement.addEventListener(
    "submit",
    (event) => {

        event.preventDefault();


        const cnic =
            document.getElementById(
                "forgotCnic"
            ).value.trim();


        if (cnic.length !== 13) {

            showNotification(
                "Invalid CNIC",
                "Enter your complete 13 digit CNIC."
            );

            return;

        }


        const users = getUsers();


        const user =
            users.find(
                account =>
                    account.cnic === cnic
            );


        if (!user) {

            showNotification(
                "CNIC not found",
                "No registered account was found with this CNIC."
            );

            return;

        }


        recoveryCnic = cnic;


        document.getElementById(
            "verifiedUserName"
        ).textContent =
            user.name;


        hideAllForms();

        changePasswordForm.classList.add(
            "active"
        );

    }
);


/* ==========================================
   CHANGE PASSWORD
========================================== */

changePasswordFormElement.addEventListener(
    "submit",
    (event) => {

        event.preventDefault();


        const newPassword =
            document.getElementById(
                "newPassword"
            ).value;

        const confirmNewPassword =
            document.getElementById(
                "confirmNewPassword"
            ).value;


        if (newPassword.length < 6) {

            showNotification(
                "Weak password",
                "Password must contain at least 6 characters."
            );

            return;

        }


        if (
            newPassword !==
            confirmNewPassword
        ) {

            showNotification(
                "Password mismatch",
                "The passwords do not match."
            );

            return;

        }


        const users = getUsers();


        const userIndex =
            users.findIndex(
                user =>
                    user.cnic === recoveryCnic
            );


        if (userIndex === -1) {

            showNotification(
                "Error",
                "Account could not be found."
            );

            return;

        }


        users[userIndex].password =
            newPassword;


        saveUsers(users);


        recoveryCnic = "";


        changePasswordFormElement.reset();


        showNotification(
            "Password changed",
            "Your password has been updated successfully."
        );


        setTimeout(
            showLogin,
            1200
        );

    }
);


/* ==========================================
   DASHBOARD OPEN
========================================== */

function openDashboard(user) {

    authPage.style.display =
        "none";

    dashboardPage.classList.add(
        "active"
    );


    document.getElementById(
        "dashboardUserName"
    ).textContent =
        user.name;


    const initial =
        user.name
        .charAt(0)
        .toUpperCase();

    document.getElementById(
        "userInitial"
    ).textContent = initial;

    const sidebarInitial = document.getElementById("sidebarUserInitial");
    const sidebarName = document.getElementById("sidebarUserName");

    if (sidebarInitial) sidebarInitial.textContent = initial;
    if (sidebarName) sidebarName.textContent = user.name;

    updateTodayDate();

}


/* ==========================================
   TODAY'S DATE
========================================== */

function updateTodayDate() {

    const today =
        new Date();


    const options = {

        weekday: "long",

        year: "numeric",

        month: "long",

        day: "numeric"

    };


    document.getElementById(
        "todayDate"
    ).textContent =
        today.toLocaleDateString(
            "en-US",
            options
        );

}


/* ==========================================
   DASHBOARD NAVIGATION
========================================== */

const dashboardSections = [

    "dashboard",

    "hospitals",

    "medicines",

    "inventory",

    "monthly",

    "reports",

    "staff"

];


function openDashboardSection(
    section,
    button
) {

    dashboardSections.forEach(
        name => {

            const element =
                document.getElementById(
                    name === "dashboard"
                        ? "dashboardSection"
                        : name + "Section"
                );

            if (element) {

                element.classList.remove(
                    "active"
                );

            }

        }
    );


    const target =
        document.getElementById(
            section === "dashboard"
                ? "dashboardSection"
                : section + "Section"
        );


    if (target) {

        target.classList.add(
            "active"
        );

    }


    document
        .querySelectorAll(".nav-item")
        .forEach(
            item =>
                item.classList.remove(
                    "active"
                )
        );


    if (button) {

        button.classList.add(
            "active"
        );

    }

    if (section === "monthly" && typeof renderMonthlyRecords === "function") {
        renderMonthlyRecords();
    }


    const titles = {

        dashboard:
            [
                "Dashboard",
                "Welcome back. Here's today's overview."
            ],

        hospitals:
            [
                "Hospitals",
                "Manage hospitals and their medicine records."
            ],

        medicines:
            [
                "Medicines",
                "Manage medicines and medicine information."
            ],

        inventory:
            [
                "Medicine Outflow",
                "Record medicine supplied to hospitals."
            ],

        monthly:
            [
                "Monthly Records",
                "View medicine records by month."
            ],

        reports:
            [
                "Reports",
                "Analyze hospital and medicine activity."
            ],

        staff:
            [
                "Staff",
                "Manage authorized store staff."
            ]

    };


    if (titles[section]) {

        document.getElementById(
            "dashboardTitle"
        ).textContent =
            titles[section][0];


        document.getElementById(
            "dashboardSubtitle"
        ).textContent =
            titles[section][1];

    }

}


function openDashboardSectionByName(
    section
) {

    const buttons =
        document.querySelectorAll(
            ".sidebar .nav-item"
        );


    let targetButton = null;


    buttons.forEach(
        button => {

            const onclick =
                button.getAttribute(
                    "onclick"
                );


            if (
                onclick &&
                onclick.includes(
                    "'" + section + "'"
                )
            ) {

                targetButton =
                    button;

            }

        }
    );


    openDashboardSection(
        section,
        targetButton
    );

}


/* ==========================================
   DASHBOARD THEME
========================================== */

function updateDashboardThemeUI() {

    const light = document.body.classList.contains("light");
    const text = document.getElementById("dashboardThemeText");
    const icon = document.getElementById("dashboardThemeIcon");

    if (text) {
        text.textContent = light ? "Dark theme" : "Light theme";
    }

    if (icon) {
        icon.innerHTML = light
            ? '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.65 17.65l1.42 1.42M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.65 6.35l1.42-1.42"/></svg>'
            : '<svg viewBox="0 0 24 24"><path d="M20 15.2A8.5 8.5 0 0 1 8.8 4 8.5 8.5 0 1 0 20 15.2z"/></svg>';
    }
}

function toggleDashboardTheme() {

    document.body.classList.toggle("light");

    const light = document.body.classList.contains("light");

    localStorage.setItem(
        "district-theme",
        light ? "light" : "dark"
    );

    updateDashboardThemeUI();

}

updateDashboardThemeUI();


/* ==========================================
   LOGOUT
========================================== */

function logout() {
    exitAdminMode();

    dashboardPage.classList.remove(
        "active"
    );
    localStorage.removeItem("districtLoggedInUser");
    sessionStorage.removeItem("districtLoggedInUser");
    authPage.style.display =
        "block";

    showLogin();


    document.getElementById(
        "loginPassword"
    ).value = "";

}


/* ==========================================
   NOTIFICATIONS
========================================== */

const notification =
    document.getElementById(
        "notification"
    );

const notificationTitle =
    document.getElementById(
        "notificationTitle"
    );

const notificationMessage =
    document.getElementById(
        "notificationMessage"
    );


let notificationTimer;


function showNotification(
    title,
    message
) {

    notificationTitle.textContent =
        title;

    notificationMessage.textContent =
        message;


    notification.classList.add(
        "show"
    );


    clearTimeout(
        notificationTimer
    );


    notificationTimer =
        setTimeout(
            () => {

                notification.classList.remove(
                    "show"
                );

            },
            3500
        );

}
/* =========================================================
   CURRENT REQUEST: PROFILE + HOSPITAL MANAGEMENT
========================================================= */

function getCurrentDashboardUser() {
    const saved = localStorage.getItem("districtLoggedInUser") || sessionStorage.getItem("districtLoggedInUser");
    return saved ? JSON.parse(saved) : null;
}

function openProfileMenu() {
    const user = getCurrentDashboardUser();
    if (!user) return;
    const modal = document.getElementById("profileModal");
    const initial = (user.name || "U").charAt(0).toUpperCase();
    document.getElementById("modalProfileInitial").textContent = initial;
    document.getElementById("modalProfileName").textContent = user.name || "Store User";
    document.getElementById("modalProfileCnic").textContent = user.username || user.cnic || "—";
    document.getElementById("profilePasswordPanel").classList.remove("open");
    document.getElementById("profileCurrentPassword").value = "";
    document.getElementById("profileNewPassword").value = "";
    document.getElementById("profileConfirmPassword").value = "";
    modal.classList.add("open");
}

function closeProfileMenu(event) {
    if (event && event.target !== event.currentTarget) return;
    const modal = document.getElementById("profileModal");
    if (modal) modal.classList.remove("open");
}

function showProfilePassword() {
    document.getElementById("profilePasswordPanel").classList.add("open");
    document.getElementById("profileCurrentPassword").focus();
}

function hideProfilePassword() {
    document.getElementById("profilePasswordPanel").classList.remove("open");
}

function changePasswordFromProfile() {
    const user = getCurrentDashboardUser();
    if (!user) return;
    const current = document.getElementById("profileCurrentPassword").value;
    const next = document.getElementById("profileNewPassword").value;
    const confirm = document.getElementById("profileConfirmPassword").value;

    if (current !== user.password) {
        showNotification("Incorrect password", "Your current password is not correct.");
        return;
    }
    if (next.length < 6) {
        showNotification("Weak password", "New password must contain at least 6 characters.");
        return;
    }
    if (next !== confirm) {
        showNotification("Password mismatch", "The new passwords do not match.");
        return;
    }

    const users = getUsers();
    const index = users.findIndex(item => item.cnic === user.cnic);
    if (index === -1) {
        showNotification("Account error", "Your account could not be found.");
        return;
    }
    users[index].password = next;
    saveUsers(users);
    const updatedUser = { ...user, password: next };
    const targetStorage = localStorage.getItem("districtLoggedInUser") ? localStorage : sessionStorage;
    targetStorage.setItem("districtLoggedInUser", JSON.stringify(updatedUser));
    document.getElementById("profilePasswordPanel").classList.remove("open");
    document.getElementById("profileCurrentPassword").value = "";
    document.getElementById("profileNewPassword").value = "";
    document.getElementById("profileConfirmPassword").value = "";
    showNotification("Password updated", "Your password has been changed successfully.");
}

function getHospitals() {
    const saved = localStorage.getItem("districtMedicineHospitals");
    if (saved) {
        try { return JSON.parse(saved) || []; } catch { return []; }
    }
    return [];
}

function saveHospitals(hospitals) {
    localStorage.setItem("districtMedicineHospitals", JSON.stringify(hospitals));
}

/* Preserve existing hospital records. Never clear hospitals automatically. */
localStorage.setItem("hospitalDirectoryResetV2", "1");
localStorage.setItem("hospitalDirectoryResetV3", "1");


function openHospitalModal() {
    const form = document.getElementById("addHospitalForm");
    form.reset();
    document.getElementById("hospitalType").value = "";
    document.querySelectorAll(".hospital-type-option").forEach(button => button.classList.remove("selected"));
    document.getElementById("hospitalModal").classList.add("open");
    setTimeout(() => document.getElementById("hospitalName").focus(), 90);
}

function selectHospitalType(type, button) {
    document.getElementById("hospitalType").value = type;
    document.querySelectorAll(".hospital-type-option").forEach(item => item.classList.remove("selected"));
    button.classList.add("selected");
}

function closeHospitalModal(event) {
    if (event && event.target !== event.currentTarget) return;
    document.getElementById("hospitalModal").classList.remove("open");
}

function openHospitalInfo(index) {
    const hospital = getHospitals()[index];
    if (!hospital) return;
    const modal = document.getElementById("hospitalInfoModal");
    document.getElementById("infoHospitalName").textContent = hospital.name;
    document.getElementById("infoHospitalType").textContent = hospital.type;
    document.getElementById("infoHospitalLocation").textContent = hospital.location;
    modal.classList.add("open");
}

function closeHospitalInfo(event) {
    if (event && event.target !== event.currentTarget) return;
    document.getElementById("hospitalInfoModal").classList.remove("open");
}

let pendingHospitalDelete = -1;
function openHospitalDelete(index) {
    const hospital = getHospitals()[index];
    if (!hospital) return;
    pendingHospitalDelete = index;
    document.getElementById("deleteHospitalName").textContent = hospital.name;
    document.getElementById("deleteHospitalModal").classList.add("open");
}

function closeHospitalDelete(event) {
    if (event && event.target !== event.currentTarget) return;
    document.getElementById("deleteHospitalModal").classList.remove("open");
    pendingHospitalDelete = -1;
}

function confirmHospitalDelete() {
    if (pendingHospitalDelete < 0) return;
    const hospitals = getHospitals();
    const removed = hospitals[pendingHospitalDelete];
    if (!removed) return closeHospitalDelete();
    hospitals.splice(pendingHospitalDelete, 1);
    saveHospitals(hospitals);
    renderHospitalDirectory(); updateDashboardData();
    closeHospitalDelete();
    showNotification("Hospital deleted", `${removed.name} was removed from the hospital directory.`);
}

function renderHospitalDirectory() {
    const list = document.getElementById("hospitalDirectoryList");
    if (!list) return;
    const hospitals = getHospitals();
    const count = document.getElementById("hospitalDirectoryCount");
    if (count) count.textContent = `${hospitals.length} Registered Hospital${hospitals.length === 1 ? "" : "s"}`;
    const total = document.getElementById("totalHospitals");
    if (total) total.textContent = hospitals.length;

    if (!hospitals.length) {
        list.innerHTML = `<div class="hospital-empty-state"><span class="empty-state-icon"><svg viewBox="0 0 24 24"><path d="M4 21V8.5L12 4l8 4.5V21M8 21v-4h8v4M9 10h6M12 7v6M9 13h6"/></svg></span><strong>No hospitals registered</strong><small>Use Add Hospital to create the first hospital record.</small></div>`;
        return;
    }

    list.innerHTML = hospitals.map((hospital, index) => `
        <div class="directory-row" tabindex="0">
            <div class="directory-avatar"><svg viewBox="0 0 24 24"><path d="M4 21V8.5L12 4l8 4.5V21M8 21v-4h8v4M9 10h6M12 7v6M9 13h6"/></svg></div>
            <div class="directory-copy"><strong>${escapeHtml(hospital.name)}</strong><small>${escapeHtml(hospital.location)}</small></div>
            <span class="directory-type">${escapeHtml(hospital.type)}</span>
            <div class="directory-actions" aria-label="Hospital actions">
                <button type="button" class="directory-action info-action" onclick="openHospitalInfo(${index})" title="See information" aria-label="See information"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 10v6M12 7.2v.1"/></svg></button>
                <button type="button" class="directory-action delete-action" onclick="openHospitalDelete(${index})" title="Delete hospital" aria-label="Delete hospital"><svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M8 7l1 13h6l1-13M10 11v5M14 11v5"/></svg></button>
            </div>
        </div>
    `).join("");
}

function escapeHtml(value) {
    return String(value).replace(/[&<>'"]/g, character => ({"&":"&amp;","<":"&lt;",">":"&gt;","'":"&#39;",'"':"&quot;"}[character]));
}

document.getElementById("addHospitalForm")?.addEventListener("submit", function(event) {
    event.preventDefault();
    const name = document.getElementById("hospitalName").value.trim();
    const type = document.getElementById("hospitalType").value;
    const location = document.getElementById("hospitalLocation").value.trim();
    if (!name || !type || !location) {
        showNotification("Missing information", "Select a hospital type and complete the hospital name and location.");
        return;
    }
    const hospitals = getHospitals();
    if (hospitals.some(item => item.name.toLowerCase() === name.toLowerCase())) {
        showNotification("Hospital already exists", "A hospital with this name is already registered.");
        return;
    }
    hospitals.push({ name, type, location });
    saveHospitals(hospitals);
    renderHospitalDirectory(); updateDashboardData();
    closeHospitalModal();
    showNotification("Hospital added", `${name} has been added to the hospital directory.`);
});

function updateDashboardData(){
    const hospitals=getHospitals(), medicines=getMedicines(), outflows=getOutflows();
    const totalHospitals=document.getElementById("totalHospitals"); if(totalHospitals)totalHospitals.textContent=hospitals.length;
    const totalMedicines=document.getElementById("totalMedicines"); if(totalMedicines)totalMedicines.textContent=medicines.length;
    const today=todayISO(), distributedToday=outflows.filter(x=>x.date===today).reduce((s,x)=>s+Number(x.quantity||0),0);
    const dist=document.getElementById("distributedToday"); if(dist)dist.textContent=distributedToday.toLocaleString();
    const low=document.getElementById("lowStockCount"); if(low)low.textContent=medicines.filter(x=>Number(x.stock||0)<=10).length.toLocaleString();
    const hospitalList=document.getElementById("dashboardHospitalList");
    if(hospitalList){const totals=new Map();outflows.forEach(x=>totals.set(x.hospital,(totals.get(x.hospital)||0)+Number(x.quantity||0)));hospitalList.innerHTML=hospitals.length?hospitals.slice(0,6).map(h=>`<div class="hospital-row"><div class="hospital-info"><div class="hospital-avatar">${escapeHtml((h.name||"H").charAt(0).toUpperCase())}</div><div><strong>${escapeHtml(h.name)}</strong><small>${escapeHtml(h.location||h.type||"")}</small></div></div><div class="hospital-number"><strong>${Number(totals.get(h.name)||0).toLocaleString()}</strong><span>units</span></div></div>`).join(""):'<div class="dashboard-empty-state">No hospitals registered yet.</div>';}
    const activity=document.getElementById("dashboardActivityList");
    if(activity){
        const validMedicineNames=new Set(medicines.map(m=>m.name));
        const validHospitalNames=new Set(hospitals.map(h=>h.name));
        const recent=outflows.filter(x=>validMedicineNames.has(x.medicine)&&validHospitalNames.has(x.hospital)).sort((a,b)=>String(b.date).localeCompare(String(a.date))).slice(0,6);
        activity.innerHTML=recent.length?recent.map(x=>`<div class="table-row"><span>${escapeHtml(x.medicine)}</span><span>${escapeHtml(x.hospital)}</span><span>${Number(x.quantity||0).toLocaleString()}</span><span>${escapeHtml(formatSmartDate(x.date))}</span><span class="status delivered">Recorded</span></div>`).join(""):'<div class="dashboard-empty-state">No medicine outflow has been recorded yet.</div>';
    }
}

renderHospitalDirectory();

/* =========================================================
   MEDICINE DIRECTORY
========================================================= */
function getMedicines() {
    const saved = localStorage.getItem("districtMedicineMedicines");
    if (saved) {
        try { return JSON.parse(saved) || []; } catch { return []; }
    }
    return [];
}
function saveMedicines(medicines) {
    medicines.forEach(m=>{if(m){delete m.expiry;delete m.price;}});
    localStorage.setItem("districtMedicineMedicines", JSON.stringify(medicines));
}

const INITIAL_MEDICINES_FROM_REFERENCE = [
    ["Paracetamol 500mg","TAB"], ["Cinclare 400mg","CAP"], ["Tylofenac 50mg","TAB"], ["Flygl 400mg","TAB"],
    ["Nexum 40mg","CAP"], ["Multibionta-M","CAP"], ["Cipesta 500mg","TAB"], ["Zetro 250mg","TAB"],
    ["Oradin","SYP"], ["Polybion","SYP"], ["Domel 60ml","SYP"], ["Dijex MP 120ml","SYP"],
    ["Paracetamol 120ml","SYP"], ["Zinc day 60ml","SYP"], ["Consome 120ml","SYP"], ["Zetro 200mg/5ml","SYP"],
    ["Cipesta 60ml","SYP"], ["Cefiget DS","SYP"], ["Orxin","OTHER"], ["Dexamethasone 1mg/1ml","INJ"],
    ["Anrob 100ml","OTHER"], ["Drip Set","OTHER"], ["Cordilean","OTHER"], ["Safinol 1ltr","OTHER"]
];

/* Fresh reference-data reset for this release. The supplied image is used only
   for medicine names/categories. No prices, expiry dates or stock quantities
   are imported from the image. Existing hospitals are also cleared; no hospital
   is seeded from the handwritten reference. */
/* Clean reference release: remove every previously stored hospital, medicine and
   outflow record, then seed ONLY the medicine names/categories from the supplied
   reference image. Prices, expiry dates and stock are intentionally blank/zero. */
/* Preserve existing hospitals, medicines, and outflows. Never reset data automatically. */
localStorage.setItem("medicineHospitalReferenceResetV5", "1");


let activeMedicineFilter = "ALL";
let activeMedicineMonth = "ALL";
let pendingMedicineDelete = -1;

function openMedicineModal() {
    const form = document.getElementById("addMedicineForm");
    if (form) form.reset();
    document.getElementById("medicineType").value = "";
    document.querySelectorAll("#medicineModal .medicine-type-option").forEach(button => button.classList.remove("selected"));
    document.getElementById("medicineModal").classList.add("open");
    setTimeout(() => document.getElementById("medicineName").focus(), 90);
}
function selectMedicineType(type, button) {
    document.getElementById("medicineType").value = type;
    document.querySelectorAll("#medicineModal .medicine-type-option").forEach(item => item.classList.remove("selected"));
    button.classList.add("selected");
}
function closeMedicineModal(event) {
    if (event && event.target !== event.currentTarget) return;
    document.getElementById("medicineModal").classList.remove("open");
}
function filterMedicines(filter, button) {
    activeMedicineFilter = filter;
    document.querySelectorAll(".medicine-filter").forEach(item => item.classList.remove("active"));
    if (button) button.classList.add("active");
    renderMedicineDirectory();
}
function formatMedicineExpiry(value) {
    if (!value) return "Not set";
    const date = new Date(value + "T00:00:00");
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleDateString(undefined, { day:"2-digit", month:"short", year:"numeric" });
}
function moneyValue(value){ return Number(value||0).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2}); }
function openMedicineInfo(index) {
    const items = getMedicines();
    const medicine = items[index];
    if (!medicine) return;
    window.activeMedicineInfoIndex = index;
    document.getElementById("infoMedicineName").textContent = medicine.name;
    document.getElementById("infoMedicineType").textContent = medicine.type;
    document.getElementById("infoMedicineStock").textContent = Number(medicine.stock||0).toLocaleString();
    document.getElementById("medicineInfoModal").classList.add("open");
}
function closeMedicineInfo(event) {
    if (event && event.target !== event.currentTarget) return;
    document.getElementById("medicineInfoModal").classList.remove("open");
}
let editingMedicineIndex=-1;
function openMedicineEditFromInfo(){ const index=Number(window.activeMedicineInfoIndex); if(Number.isInteger(index)) openMedicineEdit(index); }
function openMedicineEdit(index){
    const medicine=getMedicines()[index]; if(!medicine)return;
    editingMedicineIndex=index;
    document.getElementById("editMedicineName").value=medicine.name||"";
    document.getElementById("editMedicineStock").value=Number(medicine.stock||0);
    document.getElementById("editMedicineType").value=medicine.type||"OTHER";
    document.querySelectorAll(".edit-medicine-type-option").forEach(b=>b.classList.toggle("selected",b.textContent.trim()===(medicine.type||"OTHER")));
    document.getElementById("editMedicineModal").classList.add("open");
    document.getElementById("medicineInfoModal")?.classList.remove("open");
}
function selectEditMedicineType(type,button){
    document.getElementById("editMedicineType").value=type;
    document.querySelectorAll(".edit-medicine-type-option").forEach(b=>b.classList.remove("selected"));
    button.classList.add("selected");
}
function closeMedicineEdit(event){ if(event&&event.target!==event.currentTarget)return; document.getElementById("editMedicineModal")?.classList.remove("open"); editingMedicineIndex=-1; }
document.getElementById("editMedicineForm")?.addEventListener("submit",function(e){
    e.preventDefault();
    const name=document.getElementById("editMedicineName").value.trim(), type=document.getElementById("editMedicineType").value, stock=Number(document.getElementById("editMedicineStock").value);
    if(!name||!type||!Number.isFinite(stock)||stock<0){showNotification("Missing information","Enter a valid medicine name, category and stock.");return;}
    const medicines=getMedicines();
    if(medicines.some((m,i)=>i!==editingMedicineIndex&&m.name.toLowerCase()===name.toLowerCase())){showNotification("Medicine already exists","Another medicine already uses this name.");return;}
    medicines[editingMedicineIndex]={...medicines[editingMedicineIndex],name,type,stock}; delete medicines[editingMedicineIndex].expiry; delete medicines[editingMedicineIndex].price;
    saveMedicines(medicines); renderMedicineDirectory(); updateDashboardData(); closeMedicineEdit(); showNotification("Medicine updated",`${name} was updated successfully.`);
});
function openMedicineDelete(index) {
    const medicine = getMedicines()[index]; if (!medicine) return;
    pendingMedicineDelete = index; document.getElementById("deleteMedicineName").textContent = medicine.name; document.getElementById("deleteMedicineModal").classList.add("open");
}
function closeMedicineDelete(event) { if (event && event.target !== event.currentTarget) return; document.getElementById("deleteMedicineModal").classList.remove("open"); pendingMedicineDelete = -1; }
function confirmMedicineDelete() {
    if (pendingMedicineDelete < 0) return;
    const medicines = getMedicines(), removed = medicines[pendingMedicineDelete]; if (!removed) return closeMedicineDelete();
    medicines.splice(pendingMedicineDelete, 1); saveMedicines(medicines); renderMedicineDirectory(); updateDashboardData(); closeMedicineDelete(); showNotification("Medicine deleted", `${removed.name} was removed from the medicine directory.`);
}
function filterMedicineMonth(month, button) { activeMedicineMonth = String(month); document.querySelectorAll(".month-filter").forEach(item => item.classList.remove("active")); if (button) button.classList.add("active"); renderMedicineDirectory(); }
function updateMedicineStock(index, value){ const medicines=getMedicines(); if(!medicines[index])return; medicines[index].stock=Math.max(0,Math.floor(Number(value)||0)); saveMedicines(medicines); renderMedicineDirectory(); updateDashboardData(); }
function startInlineStockEdit(index, button){
    const current=Number(getMedicines()[index]?.stock||0); const input=document.createElement("input"); input.type="number"; input.min="0"; input.step="1"; input.value=current; input.className="medicine-inline-stock-input"; button.replaceWith(input); input.focus(); input.select();
    let done=false; const finish=(save=true)=>{if(done)return;done=true;if(save)updateMedicineStock(index,input.value);else renderMedicineDirectory();};
    input.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();finish(true)}else if(e.key==="Escape"){e.preventDefault();finish(false)}}); input.addEventListener("blur",()=>finish(true));
}
function startMedicineSearch(input){
    const box=document.getElementById("medicineDirectoryResults"); if(!box)return; const query=(input.value||"").trim().toLowerCase(); const medicines=getMedicines().filter(m=>!query||m.name.toLowerCase().startsWith(query));
    if(!query){box.hidden=true;box.innerHTML="";return;}
    box.innerHTML=medicines.slice(0,12).map(m=>`<button type="button" class="medicine-search-result" data-name="${escapeHtml(m.name)}"><span class="result-med-icon">${escapeHtml(m.type)}</span><span><strong>${escapeHtml(m.name)}</strong><small>Stock ${Number(m.stock||0).toLocaleString()} • ${escapeHtml(m.type)}</small></span><b>›</b></button>`).join("")||'<div class="medicine-search-empty">No matching medicines</div>'; box.hidden=false;
    box.querySelectorAll(".medicine-search-result").forEach(btn=>btn.addEventListener("click",()=>{input.value=btn.dataset.name;box.hidden=true;renderMedicineDirectory();}));
}
function renderMedicineDirectory() {
    const list=document.getElementById("medicineDirectoryList"); if(!list)return; const medicines=getMedicines();
    const count=document.getElementById("medicineDirectoryCount"); if(count)count.textContent=`${medicines.length} Medicine & Stock Record${medicines.length===1?"":"s"}`; const total=document.getElementById("totalMedicines"); if(total)total.textContent=medicines.length;
    const search=(document.getElementById("medicineDirectorySearch")?.value||"").trim().toLowerCase(); let filtered=activeMedicineFilter==="ALL"?medicines:medicines.filter(m=>m.type===activeMedicineFilter);
     if(search)filtered=filtered.filter(m=>m.name.toLowerCase().startsWith(search));
    if(!filtered.length){list.innerHTML=`<div class="medicine-empty-state"><span class="empty-state-icon"><svg viewBox="0 0 24 24"><path d="M7.5 4.5a4 4 0 0 1 5.66 0l6.34 6.34a4 4 0 0 1 0 5.66l-1 1a4 4 0 0 1-5.66 0L6.5 11.16a4 4 0 0 1 0-5.66zM8 8l8 8"/></svg></span><strong>No medicines found</strong><small>${search?"Try another medicine name.":"Use Add Medicine to create a medicine record."}</small></div>`;return;}
    list.innerHTML=filtered.map(m=>{const i=medicines.indexOf(m);return `<div class="medicine-row" tabindex="0"><span class="medicine-sno">${i+1}</span><div class="medicine-product"><strong>${escapeHtml(m.name)}</strong><small>Medicine &amp; stock record</small></div><span class="medicine-category">${escapeHtml(m.type)}</span><button type="button" class="medicine-stock medicine-stock-button" onclick="startInlineStockEdit(${i}, this)" title="Click to change stock">${Number(m.stock||0).toLocaleString()}</button><div class="medicine-actions" aria-label="Medicine actions"><button type="button" class="directory-action edit-action" onclick="openMedicineEdit(${i})" title="Edit medicine" aria-label="Edit medicine"><svg viewBox="0 0 24 24"><path d="M4 20h5L20 9l-5-5L4 15v5zM13.5 5.5l5 5"/></svg></button><button type="button" class="directory-action info-action" onclick="openMedicineInfo(${i})" title="See information" aria-label="See information"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 10v6M12 7.2v.1"/></svg></button><button type="button" class="directory-action delete-action" onclick="openMedicineDelete(${i})" title="Delete medicine" aria-label="Delete medicine"><svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M8 7l1 13h6l1-13M10 11v5M14 11v5"/></svg></button></div></div>`}).join("");
}
document.getElementById("medicineDirectorySearch")?.addEventListener("input",function(){startMedicineSearch(this);renderMedicineDirectory();});
document.addEventListener("click",e=>{const box=document.getElementById("medicineDirectoryResults"),input=document.getElementById("medicineDirectorySearch");if(box&&!box.hidden&&!box.contains(e.target)&&e.target!==input)box.hidden=true;});
document.getElementById("addMedicineForm")?.addEventListener("submit",function(event){
    event.preventDefault(); const name=document.getElementById("medicineName").value.trim(), type=document.getElementById("medicineType").value, stock=document.getElementById("medicineStock").value;
    if(!name||!type||stock===""||Number(stock)<0){showNotification("Missing information","Select a medicine type and complete the medicine name and stock.");return;} const medicines=getMedicines();
    if(medicines.some(item=>item.name.toLowerCase()===name.toLowerCase())){showNotification("Medicine already exists","A medicine with this name is already registered.");return;}
    medicines.push({name,type,stock:Number(stock)}); saveMedicines(medicines); renderMedicineDirectory(); updateDashboardData(); closeMedicineModal(); if(window.returnToOutflowAfterMedicine){window.returnToOutflowAfterMedicine=false;document.getElementById("outflowModal")?.classList.add("open");renderOutflowMedicineOptions();} showNotification("Medicine added",`${name} has been added to Medicines & Stock.`);
});
renderMedicineDirectory();

/* =========================================================
   MEDICINE OUTFLOW
========================================================= */
let outflowDraft = [];
let editingOutflowIndex = -1;
let pendingOutflowDelete = -1;
let outflowFree = false;
let editOutflowFree = false;
let outflowMedicineCategory = "ALL";
let editOutflowMedicineCategory = "ALL";

function getOutflows(){
    try {
        const parsed = JSON.parse(localStorage.getItem("districtMedicineOutflows") || "[]");
        return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
        console.error("Could not read medicine outflow records:", error);
        return [];
    }
}
function saveOutflows(items){
    if (!Array.isArray(items)) throw new TypeError("Outflow records must be a list.");
    localStorage.setItem("districtMedicineOutflows", JSON.stringify(items));
    // Verify persistence so the interface never reports success for an unsaved distribution.
    const saved = JSON.parse(localStorage.getItem("districtMedicineOutflows") || "[]");
    if (!Array.isArray(saved) || saved.length !== items.length) throw new Error("The outflow records could not be saved. Please check available browser storage and try again.");
}
function formatSmartDate(value){
    if(!value)return "—"; const target=new Date(value+"T00:00:00"); if(Number.isNaN(target.getTime()))return value;
    const today=new Date(); today.setHours(0,0,0,0); const yesterday=new Date(today); yesterday.setDate(yesterday.getDate()-1);
    if(target.getTime()===today.getTime())return "Today"; if(target.getTime()===yesterday.getTime())return "Yesterday";
    return target.toLocaleDateString(undefined,{day:"2-digit",month:"short",year:"numeric"});
}
function todayISO(){ const d=new Date(); const off=d.getTimezoneOffset(); return new Date(d.getTime()-off*60000).toISOString().slice(0,10); }
function openOutflowModal(){
    outflowFinishInProgress=false;
    const finishButton=document.querySelector("#outflowModal .outflow-finish-btn");if(finishButton){finishButton.disabled=false;finishButton.classList.remove("is-processing");}
    outflowDraft=[]; outflowFree=false; outflowMedicineCategory="ALL";
    document.getElementById("outflowModal").classList.add("open");
    document.getElementById("outflowModal").setAttribute("aria-hidden","false");
    document.getElementById("outflowDate").value=todayISO();
    document.getElementById("outflowQuantity").value="";
    document.getElementById("outflowMedicineSearch").value="";
    document.getElementById("outflowHospitalType").value="ALL"; populateOutflowHospitals();
    document.querySelectorAll("#outflowModal .outflow-category-chip").forEach((b)=>b.classList.toggle("active",b.dataset.category==="ALL"));
    setOutflowFree(false); renderOutflowMedicineOptions(); renderOutflowDraft();
}
function closeOutflowModal(event){ if(event && event.target!==event.currentTarget)return; const modal=document.getElementById("outflowModal"); if(modal){modal.classList.remove("open");modal.setAttribute("aria-hidden","true");} outflowDraft=[]; }
function setOutflowMedicineCategory(category, button){
    outflowMedicineCategory=category||"ALL";
    document.querySelectorAll("#outflowModal .outflow-category-chip").forEach(b=>b.classList.toggle("active",b===button || b.dataset.category===outflowMedicineCategory));
    renderOutflowMedicineOptions();
}
function renderOutflowMedicineOptions(){
    const select=document.getElementById("outflowMedicine"), search=(document.getElementById("outflowMedicineSearch")?.value||"").trim().toLowerCase();
    const medicines=getMedicines().filter(m=>{
        const name=String(m.name||"").toLowerCase();
        const type=String(m.type||"OTHER").toUpperCase();
        return (!search || name.startsWith(search)) && (outflowMedicineCategory==="ALL" || type===outflowMedicineCategory);
    });
    select.innerHTML='<option value="">Select medicine</option>'+medicines.map(m=>`<option value="${escapeHtml(m.name)}">${escapeHtml(m.name)} — ${escapeHtml(m.type)} — Stock ${escapeHtml(m.stock)}</option>`).join("");
    const box=document.getElementById("outflowMedicineResults");
    if(box){
        if(!search){box.hidden=true;box.innerHTML="";}else{
            box.innerHTML=medicines.slice(0,12).map(m=>{
                const stock=Number(m.stock||0);
                const available=stock>0;
                return `<button type="button" class="medicine-search-result${available?"":" zero-stock"}" data-name="${escapeHtml(m.name)}"><span class="result-med-icon">${escapeHtml(m.type)}</span><span><strong>${escapeHtml(m.name)}</strong><small>${available?`Available stock ${stock.toLocaleString()}`:"Stock 0 — add stock before outflow"}</small></span><b>›</b></button>`;
            }).join("")||'<div class="medicine-search-empty">No matching medicine found</div>';
            box.hidden=false;
            box.querySelectorAll(".medicine-search-result").forEach(btn=>btn.addEventListener("click",()=>{
                const med=getMedicines().find(m=>m.name===btn.dataset.name);
                if(!med)return;
                if(Number(med.stock||0)<=0){showNotification("No stock available",`${med.name} currently has 0 stock. Update its stock in Medicines & Stock first.`);return;}
                select.value=btn.dataset.name;
                document.getElementById("outflowMedicineSearch").value=btn.dataset.name;
                box.hidden=true;
            }));
        }
    }
}

document.getElementById("outflowMedicineSearch")?.addEventListener("input",renderOutflowMedicineOptions);
document.addEventListener("click",e=>{const box=document.getElementById("outflowMedicineResults"),input=document.getElementById("outflowMedicineSearch");if(box&&!box.hidden&&!box.contains(e.target)&&e.target!==input)box.hidden=true;});

function populateOutflowHospitals(){
    const type=document.getElementById("outflowHospitalType").value;
    const box=document.getElementById("outflowHospitalChecks"); if(!box)return;
    const hospitals=getHospitals().filter(h=>!type||type==="ALL"||h.type===type);
    box.innerHTML=hospitals.length?hospitals.map((h,i)=>`<label class="outflow-hospital-check"><input type="checkbox" value="${escapeHtml(h.name)}" data-type="${escapeHtml(h.type)}" checked><span>${escapeHtml(h.name)}</span></label>`).join(""):'<div class="outflow-hospital-empty">No hospitals found for this type.</div>';
}
function setOutflowFree(value){ outflowFree=!!value; }
function toggleOutflowFree(){ setOutflowFree(!outflowFree); }
function openMedicineFromOutflow(){
    if(outflowDraft.length){ finishOutflow(); if(outflowDraft.length) return; }
    document.getElementById("outflowModal")?.classList.remove("open");
    window.returnToOutflowAfterMedicine=true;
    openMedicineModal();
}
function addOutflowDraft(){
    const name=document.getElementById("outflowMedicine").value, qty=Number(document.getElementById("outflowQuantity").value);
    const date=todayISO(), med=getMedicines().find(m=>m.name===name);
    const selected=[...document.querySelectorAll("#outflowHospitalChecks input:checked")].map(x=>({hospital:x.value,hospitalType:x.dataset.type}));
    if(!med||!Number.isInteger(qty)||qty<1||!selected.length){showNotification("Missing information","Select a medicine, quantity and at least one hospital.");return;}
    const already=outflowDraft.filter(x=>x.medicine===name).reduce((sum,x)=>sum+Number(x.quantity||0),0);
    const requested=qty*selected.length;
    if(requested+already>Number(med.stock||0)){showNotification("Insufficient stock",`You selected ${selected.length} hospitals. ${med.name} needs ${requested+already} units, but only ${med.stock} are available.`);return;}
    selected.forEach(h=>outflowDraft.push({medicine:med.name,type:med.type,quantity:qty,date,price:0,free:true,hospitalType:h.hospitalType,hospital:h.hospital}));
    renderOutflowDraft();
    document.getElementById("outflowMedicineSearch").value="";renderOutflowMedicineOptions();document.getElementById("outflowQuantity").value="";
    document.querySelectorAll("#outflowHospitalChecks input").forEach(x=>x.checked=true);
    showNotification("Added to list",`${med.name} was added for ${selected.length} hospital(s).`);
}
function renderOutflowDraft(){
 const list=document.getElementById("outflowDraftList"),count=document.getElementById("outflowDraftCount");
 if(count)count.textContent=`${outflowDraft.length} item${outflowDraft.length===1?"":"s"}`;if(!list)return;
 list.innerHTML=outflowDraft.length?outflowDraft.map((x,i)=>`<div class="outflow-draft-row"><span>${escapeHtml(x.medicine)}</span><span>${escapeHtml(x.type)}</span><span>${Number(x.quantity).toLocaleString()}</span><span>${escapeHtml(x.hospital)}</span><span></span><span><button type="button" onclick="removeOutflowDraft(${i})" title="Remove">×</button></span></div>`).join(""):'<div class="outflow-draft-empty">No medicines added yet. Select a medicine and press Next.</div>';
}
function removeOutflowDraft(i){outflowDraft.splice(i,1);renderOutflowDraft();}
function finishOutflow(){
    if(outflowFinishInProgress)return;
    if(!outflowDraft.length){showNotification("Nothing to finish","Add at least one medicine to the outflow list.");return;}

    outflowFinishInProgress=true;
    const finishButton=document.querySelector("#outflowModal .outflow-finish-btn");
    if(finishButton){finishButton.disabled=true;finishButton.classList.add("is-processing");}

    // Capture the draft and storage snapshots before changing anything. This
    // lets us recover cleanly if the browser refuses to save either record.
    const draft=[...outflowDraft].map(item=>({...item}));
    const oldMedicinesRaw=localStorage.getItem("districtMedicineMedicines");
    const oldOutflowsRaw=localStorage.getItem("districtMedicineOutflows");
    try{
        const medicines=getMedicines();
        const requestedByMedicine=new Map();
        draft.forEach(item=>requestedByMedicine.set(item.medicine,(requestedByMedicine.get(item.medicine)||0)+Number(item.quantity||0)));
        for(const [medicineName,requested] of requestedByMedicine){
            const med=medicines.find(entry=>entry.name===medicineName);
            if(!med||Number(med.stock)<requested) throw new Error(`${medicineName} does not have enough stock for all selected hospitals.`);
        }

        const batchId="OUT-"+Date.now()+"-"+Math.random().toString(36).slice(2,8);
        draft.forEach(item=>{
            const med=medicines.find(entry=>entry.name===item.medicine);
            med.stock=Number(med.stock)-Number(item.quantity);
        });
        const all=getOutflows();
        const hospitalBatchIds=new Map();
        draft.forEach((item,index)=>{
            const hospitalKey=`${item.hospitalType}|${item.hospital}`;
            if(!hospitalBatchIds.has(hospitalKey))hospitalBatchIds.set(hospitalKey,`${batchId}-${hospitalBatchIds.size+1}`);
            all.push({...item,id:`${batchId}-${index+1}`,batchId:hospitalBatchIds.get(hospitalKey),distributionId:batchId});
        });

        // Persist both pieces of data before refreshing any UI. Rendering errors
        // must never leave the entry tab stuck in its processing state.
        saveMedicines(medicines);
        saveOutflows(all);
        latestOutflowReportBatchId=hospitalBatchIds.values().next().value||batchId;

        // Confirm that the completed batch is actually present in storage before closing.
        const persisted = getOutflows();
        if (!persisted.some(item => String(item.distributionId || item.batchId || "") === batchId)) {
            throw new Error("The distribution was not found after saving. Please try again.");
        }
        const modal=document.getElementById("outflowModal");
        if(modal){modal.classList.remove("open");modal.setAttribute("aria-hidden","true");}
        outflowDraft=[];
        outflowFinishInProgress=false;
        if(finishButton){finishButton.disabled=false;finishButton.classList.remove("is-processing");}

        // Reset old directory filters so the newly completed hospital distribution
        // cannot be hidden by a previously selected hospital, month, or year.
        ["outflowDirectorySearch","outflowDirectoryType","outflowDirectoryHospital","outflowDirectoryMonth","outflowDirectoryYear"].forEach(id=>{
            const el=document.getElementById(id);
            if(el)el.value=id==="outflowDirectorySearch"?"":"ALL";
        });
        const safeRefresh=(fn)=>{try{if(typeof fn==="function")fn();}catch(error){console.error("Outflow refresh error:",error);}};
        safeRefresh(renderMedicineDirectory);
        safeRefresh(renderOutflowDirectory);
        safeRefresh(updateDashboardData);
        safeRefresh(renderMonthlyRecords);
        // Re-render once more after the browser finishes closing the mini-tab.
        requestAnimationFrame(()=>{
            safeRefresh(renderOutflowDirectory);
            safeRefresh(renderMonthlyRecords);
        });
        showNotification("Medicine outflow completed","The distribution has been saved and is visible in the hospital directory and monthly report.");
    }catch(error){
        // Roll back a partial save, but retain the user's draft so they can retry.
        try{
            if(oldMedicinesRaw===null)localStorage.removeItem("districtMedicineMedicines");
            else localStorage.setItem("districtMedicineMedicines",oldMedicinesRaw);
            if(oldOutflowsRaw===null)localStorage.removeItem("districtMedicineOutflows");
            else localStorage.setItem("districtMedicineOutflows",oldOutflowsRaw);
        }catch(rollbackError){console.error("Could not roll back outflow storage:",rollbackError);}
        outflowFinishInProgress=false;
        if(finishButton){finishButton.disabled=false;finishButton.classList.remove("is-processing");}
        showNotification("Outflow not completed",error?.message||"The distribution could not be saved. Please try again.");
    }
}


/* =========================================================
   OUTLOW WORD REPORT GENERATOR
   Creates a real editable .DOCX report matching the supplied
   computer-printed reference layout. Handwritten values are
   intentionally not reproduced.
========================================================= */
let latestOutflowReportBatchId="";
let outflowFinishInProgress=false;

function wordXmlEscape(value){
    return String(value??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&apos;");
}
function reportDosageForm(type){
    return ({TAB:"Tablets",SYP:"Syrup",CAP:"Capsule",INJ:"Injection",OTHER:"Miscellaneous"}[String(type||"").toUpperCase()]||String(type||"Miscellaneous"));
}
function reportMoney(value){
    const n=Number(value||0);
    return n.toLocaleString("en-US",{minimumFractionDigits:n%1?2:0,maximumFractionDigits:2});
}
function reportDateLong(value){
    if(!value)return "";
    const d=new Date(String(value)+"T00:00:00");
    if(Number.isNaN(d.getTime()))return String(value);
    return d.toLocaleDateString("en-GB",{day:"2-digit",month:"2-digit",year:"numeric"});
}
function reportTypeLabel(type){ return type==="RHC"?"RHCs":type==="MCH"?"MCHs":type==="CD"?"CDs":String(type||""); }
function reportRecordsForBatch(batchId){
    const all=getOutflows();
    const monthlyGroupKey=x=>{const p=getMonthlyDateParts(x.date);return `MONTH-${String(x.hospitalType||"").trim().toLowerCase()}|${String(x.hospital||"").trim().toLowerCase()}|${p.year}-${String(p.month).padStart(2,"0")}`;};
    return all.filter(x=>monthlyGroupKey(x)===String(batchId) || String(x.batchId||"")===String(batchId) || String(x.distributionId||"")===String(batchId));
}
function reportXmlRun(text,{bold=false,size=20,font="Arial",color="000000",italic=false}={}){
    return `<w:r><w:rPr><w:rFonts w:ascii="${font}" w:hAnsi="${font}"/><w:sz w:val="${size}"/>${bold?"<w:b/>":""}${italic?"<w:i/>":""}<w:color w:val="${color}"/></w:rPr><w:t xml:space="preserve">${wordXmlEscape(text)}</w:t></w:r>`;
}
function reportParagraph(text="",opts={}){
    const align=opts.align||"left", before=opts.before||0, after=opts.after||0, line=opts.line||240;
    return `<w:p><w:pPr><w:jc w:val="${align}"/><w:spacing w:before="${before}" w:after="${after}" w:line="${line}"/></w:pPr>${reportXmlRun(text,opts)}</w:p>`;
}
function reportCell(text,opts={}){
    const width=opts.width||1200, bold=!!opts.bold, size=opts.size||18, align=opts.align||"left", shading=opts.shading||"FFFFFF", valign=opts.valign||"center", color=opts.color||"000000";
    const margins='<w:tcMar><w:top w:w="45" w:type="dxa"/><w:left w:w="55" w:type="dxa"/><w:bottom w:w="45" w:type="dxa"/><w:right w:w="55" w:type="dxa"/></w:tcMar>';
    return `<w:tc><w:tcPr><w:tcW w:w="${width}" w:type="dxa"/><w:shd w:fill="${shading}"/><w:vAlign w:val="${valign}"/>${margins}</w:tcPr><w:p><w:pPr><w:jc w:val="${align}"/><w:spacing w:after="0"/></w:pPr>${reportXmlRun(text,{bold,size,font:"Arial",color})}</w:p></w:tc>`;
}
function reportTable(rows,widths,header=false){
    const borders='<w:tblBorders><w:top w:val="single" w:sz="8" w:color="000000"/><w:left w:val="single" w:sz="8" w:color="000000"/><w:bottom w:val="single" w:sz="8" w:color="000000"/><w:right w:val="single" w:sz="8" w:color="000000"/><w:insideH w:val="single" w:sz="6" w:color="000000"/><w:insideV w:val="single" w:sz="6" w:color="000000"/></w:tblBorders>';
    const grid=widths.map(w=>`<w:gridCol w:w="${w}"/>`).join("");
    return `<w:tbl><w:tblPr><w:tblW w:w="10800" w:type="dxa"/>${borders}<w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="20" w:type="dxa"/><w:left w:w="25" w:type="dxa"/><w:bottom w:w="20" w:type="dxa"/><w:right w:w="25" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${grid}</w:tblGrid>${rows.map((r,ri)=>`<w:tr>${r.map((c,ci)=>reportCell(c,{width:widths[ci],bold:header||ri===rows.length-1,size:header?16:15,align:ci===0||ci===3||ci===4||ci===5||ci===6?"center":"left",shading:header?"E7E7E7":"FFFFFF"})).join("")}</w:tr>`).join("")}</w:tbl>`;
}
async function buildOutflowWordReport(records){
    if(!records.length)throw new Error("No report records found.");
    if(!window.JSZip)throw new Error("Word document engine is unavailable.");
    const hospital=records[0].hospital||"";
    const type=records[0].hospitalType||"";
    const date=records[0].date||todayISO();
    const total=records.reduce((sum,x)=>sum+(x.free?0:Number(x.quantity||0)*Number(x.price||0)),0);
    const itemCount=records.length;
    const totalUnits=records.reduce((sum,x)=>sum+Number(x.quantity||0),0);
    const tableRows=[
        ["S.No","Dosage Form","Item Name","Unit Price","Quantity Issued","Total Amount (PKR)","R.P No"],
        ...records.map((x,i)=>[
            String(i+1),
            reportDosageForm(x.type),
            x.medicine||"",
            x.free?"0":reportMoney(x.price),
            Number(x.quantity||0).toLocaleString("en-US"),
            x.free?"FREE DONATIONS":reportMoney(Number(x.quantity||0)*Number(x.price||0)),
            ""
        ])
    ];
    const tableWidth=[650,1500,3300,1050,1200,1900,1200];
    const bodyParts=[];
    bodyParts.push(reportParagraph(`DISTRICT HEALTH OFFICE, QUETTA (${reportTypeLabel(type)})`,{align:"center",bold:true,size:27,after:55}));
    bodyParts.push(`<w:tbl><w:tblPr><w:tblW w:w="10800" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblBorders><w:top w:val="nil"/><w:left w:val="nil"/><w:bottom w:val="nil"/><w:right w:val="nil"/><w:insideH w:val="nil"/><w:insideV w:val="nil"/></w:tblBorders></w:tblPr><w:tblGrid><w:gridCol w:w="5400"/><w:gridCol w:w="5400"/></w:tblGrid><w:tr>${reportCell(`Center Name:  ${hospital}`,{width:5400,bold:true,size:17})}${reportCell(`Dated:  ${reportDateLong(date)}`,{width:5400,bold:true,size:17,align:"right"})}</w:tr></w:tbl>`);
    bodyParts.push(reportTable(tableRows,tableWidth,true));
    bodyParts.push(reportParagraph(`TOTAL AMOUNT =  ${reportMoney(total)}/-`,{align:"right",bold:true,size:18,before:20,after:30}));
    const footerRows=[
        ["Issued By: DMS(QTA)","Received By:","Post Held:"],
        ["Cell No:","Signature:","NIC No:"]
    ];
    bodyParts.push(`<w:tbl><w:tblPr><w:tblW w:w="10800" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblBorders><w:top w:val="single" w:sz="8" w:color="000000"/><w:left w:val="single" w:sz="8" w:color="000000"/><w:bottom w:val="single" w:sz="8" w:color="000000"/><w:right w:val="single" w:sz="8" w:color="000000"/><w:insideH w:val="single" w:sz="6" w:color="000000"/><w:insideV w:val="single" w:sz="6" w:color="000000"/></w:tblBorders></w:tblPr><w:tblGrid><w:gridCol w:w="3600"/><w:gridCol w:w="3600"/><w:gridCol w:w="3600"/></w:tblGrid>${footerRows.map(r=>`<w:tr>${r.map((c,i)=>reportCell(c,{width:3600,bold:true,size:16})).join("")}</w:tr>`).join("")}</w:tbl>`);
    bodyParts.push(reportParagraph(`•  I have Received  ${itemCount.toLocaleString("en-US")}  Items from District Main Pharmacy for  ${hospital}  in full Quantity.`,{size:17,before:80,after:0}));
    const documentXml=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${bodyParts.join("")}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="480" w:right="540" w:bottom="480" w:left="540" w:header="0" w:footer="0" w:gutter="0"/></w:sectPr></w:body></w:document>`;
    const stylesXml=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="0"/></w:pPr></w:pPrDefault></w:docDefaults></w:styles>`;
    const settingsXml=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:settings xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:zoom w:percent="100"/></w:settings>`;
    const contentTypes=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/></Types>`;
    const rels=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`;
    const docRels=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"></Relationships>`;
    const zip=new JSZip();
    zip.file("[Content_Types].xml",contentTypes);
    zip.folder("_rels").file(".rels",rels);
    const word=zip.folder("word");
    word.file("document.xml",documentXml);
    word.file("styles.xml",stylesXml);
    word.file("settings.xml",settingsXml);
    word.folder("_rels").file("document.xml.rels",docRels);
    const safeHospital=(hospital||"Hospital").replace(/[^a-z0-9]+/gi,"-").replace(/^-|-$/g,"")||"Hospital";
    const safeDate=String(date).replace(/[^0-9-]/g,"");
    const fileName=`Medicine-Supply-Report-${safeHospital}-${safeDate}.docx`;
    const blob=await zip.generateAsync({type:"blob",compression:"DEFLATE"});
    return {blob,fileName,hospital,type,date,items:itemCount};
}
async function downloadOutflowReportByBatch(batchId){
    try{
        const records=reportRecordsForBatch(batchId);
        if(!records.length){showNotification("Report unavailable","No outflow records were found for this report.");return;}
        const report=await buildOutflowWordReport(records);
        const url=URL.createObjectURL(report.blob),a=document.createElement("a");
        a.href=url;a.download=report.fileName;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
        showNotification("Word report downloaded","The complete computer-generated supply report has been downloaded.");
    }catch(error){console.error(error);showNotification("Report error","The Word report could not be generated. Please try again.");}
}
function showOutflowReportReady(batchId,items){
    latestOutflowReportBatchId=batchId;
    const first=items[0]||{};
    const set=(id,value)=>{const el=document.getElementById(id);if(el)el.textContent=value||"—";};
    set("outflowReportHospital",first.hospital);
    set("outflowReportHospitalType",first.hospitalType);
    set("outflowReportDate",reportDateLong(first.date));
    set("outflowReportItems",items.length.toLocaleString("en-US")+` medicine${items.length===1?"":"s"}`);
    document.getElementById("outflowReportModal")?.classList.add("open");
}
function closeOutflowReportModal(e){if(e&&e.target!==e.currentTarget)return;document.getElementById("outflowReportModal")?.classList.remove("open");}
function downloadLatestOutflowReport(){if(!latestOutflowReportBatchId){showNotification("Report unavailable","No completed outflow report is ready.");return;}downloadOutflowReportByBatch(latestOutflowReportBatchId);}
function setEditOutflowMedicineCategory(category, button){
    editOutflowMedicineCategory=category||"ALL";
    document.querySelectorAll("#editOutflowModal .outflow-category-chip").forEach(b=>b.classList.toggle("active",b===button || b.dataset.category===editOutflowMedicineCategory));
    renderEditOutflowMedicineOptions();
}
function renderEditOutflowMedicineOptions(){
    const select=document.getElementById("editOutflowMedicine");
    const input=document.getElementById("editOutflowMedicineSearch");
    const box=document.getElementById("editOutflowMedicineResults");
    if(!select)return;
    const search=(input?.value||"").trim().toLowerCase();
    const medicines=getMedicines().filter(m=>{
        const name=String(m.name||"").toLowerCase();
        const type=String(m.type||"OTHER").toUpperCase();
        return (!search || name.startsWith(search)) && (editOutflowMedicineCategory==="ALL" || type===editOutflowMedicineCategory);
    });
    const current=select.value;
    select.innerHTML='<option value="">Select medicine</option>'+medicines.map(m=>`<option value="${escapeHtml(m.name)}">${escapeHtml(m.name)} — ${escapeHtml(m.type)} — Stock ${escapeHtml(m.stock)}</option>`).join("");
    if(current && medicines.some(m=>m.name===current)) select.value=current;
    if(box){
        if(!search){box.hidden=true;box.innerHTML="";return;}
        box.innerHTML=medicines.slice(0,12).map(m=>{const stock=Number(m.stock||0);return `<button type="button" class="medicine-search-result${stock>0?"":" zero-stock"}" data-name="${escapeHtml(m.name)}"><span class="result-med-icon">${escapeHtml(m.type)}</span><span><strong>${escapeHtml(m.name)}</strong><small>${stock>0?`Available stock ${stock.toLocaleString()}`:"Stock 0 — add stock before outflow"}</small></span><b>›</b></button>`;}).join("")||'<div class="medicine-search-empty">No matching medicine found</div>';
        box.hidden=false;
        box.querySelectorAll(".medicine-search-result").forEach(btn=>btn.addEventListener("click",()=>{
            const med=getMedicines().find(m=>m.name===btn.dataset.name);
            if(!med)return;
            select.value=btn.dataset.name;
            select.dispatchEvent(new Event("change",{bubbles:true}));
            if(input)input.value=btn.dataset.name;
            box.hidden=true;
        }));
    }
}
document.getElementById("editOutflowMedicineSearch")?.addEventListener("input",renderEditOutflowMedicineOptions);
document.addEventListener("click",e=>{const box=document.getElementById("editOutflowMedicineResults"),input=document.getElementById("editOutflowMedicineSearch");if(box&&!box.hidden&&!box.contains(e.target)&&e.target!==input)box.hidden=true;});

let pendingOutflowDeleteBatchId="";
let pendingOutflowDeleteRecordId="";
let activeOutflowInfoBatchId="";
function getOutflowGroups(){
    const items=getOutflows();
    const groups=new Map();
    items.forEach((x,index)=>{
        // Older saved records did not have a batchId. Group those by the
        // distribution identity so one hospital/date distribution stays one row.
        const dateParts=getMonthlyDateParts(x.date);
        const monthKey=`MONTH-${String(x.hospitalType||"").trim().toLowerCase()}|${String(x.hospital||"").trim().toLowerCase()}|${dateParts.year}-${String(dateParts.month).padStart(2,"0")}`;
        const key=monthKey;
        if(!groups.has(key))groups.set(key,{key,batchId:key,items:[],first:x});
        groups.get(key).items.push({...x,__index:index});
    });
    for (const group of groups.values()) group.items.sort((a,b)=>String(b.date||"").localeCompare(String(a.date||"")));
    return Array.from(groups.values()).sort((a,b)=>{
        const da=String(a.items[0]?.date||"");
        const db=String(b.items[0]?.date||"");
        return db.localeCompare(da) || String(b.items[0]?.id||"").localeCompare(String(a.items[0]?.id||""));
    });
}
function outflowGroupTotal(group){return group.items.reduce((sum,x)=>sum+(x.free?0:Number(x.price||0)*Number(x.quantity||0)),0);}
function outflowGroupUnits(group){return group.items.reduce((sum,x)=>sum+Number(x.quantity||0),0);}
function openOutflowInfoByDirectoryIndex(index){ const group=getOutflowGroups()[Number(index)]; if(group) openOutflowInfo(group.key); }
function openOutflowInfo(groupKey){
    const group=getOutflowGroups().find(g=>String(g.key)===String(groupKey));
    if(!group)return;
    activeOutflowInfoBatchId=String(group.batchId||group.key);
    const first=group.items[0]||{};
    const set=(id,value)=>{const el=document.getElementById(id);if(el)el.textContent=value==null||value===""?"—":value;};
    set("infoOutflowHospital",first.hospital);
    set("infoOutflowHospitalType",first.hospitalType);
    set("infoOutflowDate",formatSmartDate(first.date));
    set("infoOutflowMedicineCount",group.items.length.toLocaleString());
    set("infoOutflowQuantity",outflowGroupUnits(group).toLocaleString());
    set("infoOutflowPrice",outflowGroupTotal(group)>0?`Rs ${moneyValue(outflowGroupTotal(group))}`:"Free / Donations");
    const list=document.getElementById("infoOutflowMedicineList");
    if(list){
        list.innerHTML=group.items.map((x)=>{
            const med=getMedicines().find(m=>m.name===x.medicine);
            const currentStock=med?Number(med.stock||0).toLocaleString():"—";
            const expiry=med?.expiry?formatMedicineExpiry(med.expiry):"Not set";
            return `<div class="outflow-info-medicine-card">
            <div class="outflow-info-medicine-main"><span class="outflow-info-type">${escapeHtml(x.type||"OTHER")}</span><div><strong>${escapeHtml(x.medicine)}</strong><small>${escapeHtml(reportDosageForm(x.type))}</small></div></div>
            <div class="outflow-info-medicine-meta"><span><b>Quantity Supplied</b>${Number(x.quantity||0).toLocaleString()}</span><span><b>Current Stock</b>${currentStock}</span><span><b>Expiry</b>${escapeHtml(expiry)}</span></div>
            <div class="outflow-item-actions"><button type="button" class="directory-action edit-action" onclick="openEditOutflowByRecordId('${escapeHtml(String(x.id))}')" title="Edit medicine" aria-label="Edit medicine"><svg viewBox="0 0 24 24"><path d="M4 20h5L20 9l-5-5L4 15v5zM13.5 5.5l5 5"/></svg></button><button type="button" class="directory-action delete-action" onclick="openOutflowDeleteRecord('${escapeHtml(String(x.id))}')" title="Delete medicine" aria-label="Delete medicine"><svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M8 7l1 13h6l1-13"/></svg></button></div>
        </div>`;}).join("");
    }
    document.getElementById("outflowInfoModal")?.classList.add("open");
}
function closeOutflowInfo(e){if(e&&e.target!==e.currentTarget)return;document.getElementById("outflowInfoModal")?.classList.remove("open");activeOutflowInfoBatchId="";}
function downloadInfoOutflowReport(){if(activeOutflowInfoBatchId)downloadOutflowReportByBatch(activeOutflowInfoBatchId);}
function openEditOutflowByRecordId(recordId){
    const index=getOutflows().findIndex(x=>String(x.id)===String(recordId));
    if(index<0)return;
    closeOutflowInfo();
    openEditOutflow(index);
}
function openOutflowDelete(groupKey){
    pendingOutflowDeleteRecordId="";
    const group=getOutflowGroups().find(g=>String(g.key)===String(groupKey));
    if(!group)return;
    pendingOutflowDeleteBatchId=String(group.batchId||group.key);
    const first=group.items[0]||{};
    const totalUnits=outflowGroupUnits(group);
    const title=group.items.length>1?`${first.hospital} — ${group.items.length} medicines`:`${first.medicine} → ${first.hospital}`;
    document.getElementById("deleteOutflowName").textContent=title;
    const p=document.querySelector("#deleteOutflowModal .delete-confirm-modal > p");
    if(p)p.innerHTML=`Deleting <strong>${escapeHtml(title)}</strong> will return <strong>${totalUnits.toLocaleString()} units</strong> to medicine stock.`;
    document.getElementById("deleteOutflowModal")?.classList.add("open");
}
function openOutflowDeleteRecord(recordId){
    const item=getOutflows().find(x=>String(x.id)===String(recordId));
    if(!item)return;
    pendingOutflowDeleteBatchId="";pendingOutflowDeleteRecordId=String(recordId);
    document.getElementById("deleteOutflowName").textContent=`${item.medicine} → ${item.hospital}`;
    const p=document.querySelector("#deleteOutflowModal .delete-confirm-modal > p");
    if(p)p.innerHTML=`Deleting <strong>${escapeHtml(item.medicine)} → ${escapeHtml(item.hospital)}</strong> will return <strong>${Number(item.quantity||0).toLocaleString()} units</strong> to medicine stock.`;
    document.getElementById("deleteOutflowModal")?.classList.add("open");
}
function closeOutflowDelete(e){if(e&&e.target!==e.currentTarget)return;document.getElementById("deleteOutflowModal")?.classList.remove("open");pendingOutflowDeleteBatchId="";pendingOutflowDeleteRecordId="";}
function confirmOutflowDelete(){
    if(pendingOutflowDeleteRecordId){
        const items=getOutflows(),index=items.findIndex(x=>String(x.id)===pendingOutflowDeleteRecordId);
        if(index>=0){const item=items[index],meds=getMedicines(),med=meds.find(m=>m.name===item.medicine);if(med)med.stock=Number(med.stock||0)+Number(item.quantity||0);items.splice(index,1);saveMedicines(meds);saveOutflows(items);}
        closeOutflowDelete();closeOutflowInfo();renderMedicineDirectory();renderOutflowDirectory();if(typeof renderMonthlyRecords==="function")renderMonthlyRecords();updateDashboardData();showNotification("Medicine outflow deleted","The selected medicine record was deleted and its quantity was returned to stock.");return;
    }
    if(!pendingOutflowDeleteBatchId)return;
    const items=getOutflows();
    const key=pendingOutflowDeleteBatchId;
    const legacyGroupKey=x=>{const p=getMonthlyDateParts(x.date);return `MONTH-${String(x.hospitalType||"").trim().toLowerCase()}|${String(x.hospital||"").trim().toLowerCase()}|${p.year}-${String(p.month).padStart(2,"0")}`;};
    const affected=items.filter(x=>legacyGroupKey(x)===String(key));
    if(!affected.length){closeOutflowDelete();return;}
    const meds=getMedicines();
    affected.forEach(x=>{const m=meds.find(v=>v.name===x.medicine);if(m)m.stock=Number(m.stock||0)+Number(x.quantity||0);});
    saveMedicines(meds);
    const remaining=items.filter(x=>legacyGroupKey(x)!==String(key));
    saveOutflows(remaining);
    renderMedicineDirectory();renderOutflowDirectory();if(typeof renderMonthlyRecords==="function")renderMonthlyRecords();updateDashboardData();closeOutflowDelete();showNotification("Outflow deleted","The complete hospital distribution was deleted and all supplied quantities were returned to stock.");
}
function openEditOutflow(i){const x=getOutflows()[i];if(!x)return;editingOutflowIndex=i;editOutflowMedicineCategory="ALL";document.querySelectorAll("#editOutflowModal .outflow-category-chip").forEach(b=>b.classList.toggle("active",b.dataset.category==="ALL"));const ms=document.getElementById("editOutflowMedicine");ms.innerHTML='<option value="">Select medicine</option>'+getMedicines().map(m=>`<option value="${escapeHtml(m.name)}">${escapeHtml(m.name)} — ${escapeHtml(m.type)} — Stock ${escapeHtml(m.stock)}</option>`).join("");ms.value=x.medicine;document.getElementById("editOutflowMedicineSearch").value=x.medicine;document.getElementById("editOutflowQuantity").value=x.quantity;document.getElementById("editOutflowDate").value=x.date;document.getElementById("editOutflowPrice").value=x.price;editOutflowFree=true;document.getElementById("editOutflowPrice").value=0;document.getElementById("editOutflowHospitalType").value=x.hospitalType;populateEditOutflowHospitals();document.getElementById("editOutflowHospital").value=x.hospital;document.getElementById("editOutflowModal").classList.add("open");renderEditOutflowMedicineOptions();}
function closeEditOutflow(e){if(e&&e.target!==e.currentTarget)return;document.getElementById("editOutflowModal")?.classList.remove("open");editingOutflowIndex=-1;}
function populateEditOutflowHospitals(){const type=document.getElementById("editOutflowHospitalType").value,sel=document.getElementById("editOutflowHospital"),current=sel.value;sel.innerHTML='<option value="">Select hospital</option>'+getHospitals().filter(h=>!type||h.type===type).map(h=>`<option value="${escapeHtml(h.name)}">${escapeHtml(h.name)}</option>`).join("");if(current)sel.value=current;}
function toggleEditOutflowFree(){editOutflowFree=true;}
function saveEditedOutflow(){
    if(editingOutflowIndex<0)return;
    const items=getOutflows(),old=items[editingOutflowIndex];if(!old)return;
    const name=document.getElementById("editOutflowMedicine").value,qty=Number(document.getElementById("editOutflowQuantity").value),date=document.getElementById("editOutflowDate").value||old.date,price=0,hospitalType=document.getElementById("editOutflowHospitalType").value,hospital=document.getElementById("editOutflowHospital").value,meds=getMedicines(),newMed=meds.find(m=>m.name===name);
    if(!newMed||!qty||!date||!hospitalType||!hospital){showNotification("Missing information","Complete all edit fields before saving.");return;}
    const oldMed=meds.find(m=>m.name===old.medicine);if(oldMed)oldMed.stock=Number(oldMed.stock)+Number(old.quantity);
    if(Number(newMed.stock)<qty){if(oldMed)oldMed.stock=Number(oldMed.stock)-Number(old.quantity);showNotification("Insufficient stock","There is not enough stock for the new quantity.");return;}
    newMed.stock=Number(newMed.stock)-qty;items[editingOutflowIndex]={...old,medicine:newMed.name,type:newMed.type,quantity:qty,date,price,free:editOutflowFree,hospitalType,hospital};saveMedicines(meds);saveOutflows(items);renderMedicineDirectory();renderOutflowDirectory();if(typeof renderMonthlyRecords==="function")renderMonthlyRecords();updateDashboardData();closeEditOutflow();showNotification("Outflow updated","The distribution record and stock were updated.");
}

// Shared month/date helpers used by both the outflow directory and monthly reports.
// These were missing in the previous build, causing directory rendering to stop
// immediately after a distribution was saved.
const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
function getMonthlyDateParts(value){
    const match = String(value || "").match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    if (!match) return {year:"", month:"", day:""};
    return {year:match[1], month:String(Number(match[2])), day:String(Number(match[3]))};
}

function populateOutflowDirectoryFilters(sourceGroups){
    const groups=sourceGroups||getOutflowGroups();
    const hospital=document.getElementById("outflowDirectoryHospital"), month=document.getElementById("outflowDirectoryMonth"), year=document.getElementById("outflowDirectoryYear");
    const type=document.getElementById("outflowDirectoryType")?.value||"ALL";
    if(hospital){const old=hospital.value||"ALL";const names=[...new Set(groups.filter(g=>type==="ALL"||(g.items[0]?.hospitalType===type)).map(g=>g.items[0]?.hospital).filter(Boolean))].sort((a,b)=>a.localeCompare(b));hospital.innerHTML='<option value="ALL">All Hospitals</option>'+names.map(n=>`<option value="${escapeHtml(n)}">${escapeHtml(n)}</option>`).join("");hospital.value=names.includes(old)?old:"ALL";}
    const parts=groups.map(g=>getMonthlyDateParts(g.items[0]?.date));
    if(month){const old=month.value||"ALL";month.innerHTML='<option value="ALL">All Months</option>'+MONTH_NAMES.map((n,i)=>`<option value="${i+1}">${n}</option>`).join("");month.value=old;}
    if(year){const old=year.value||"ALL";const years=[...new Set(parts.map(x=>x.year).filter(Boolean))].sort((a,b)=>Number(b)-Number(a));year.innerHTML='<option value="ALL">All Years</option>'+years.map(y=>`<option value="${escapeHtml(y)}">${escapeHtml(y)}</option>`).join("");year.value=years.includes(old)?old:"ALL";}
}
function resetOutflowDirectoryFilters(){["outflowDirectorySearch","outflowDirectoryType","outflowDirectoryHospital","outflowDirectoryMonth","outflowDirectoryYear"].forEach(id=>{const el=document.getElementById(id);if(el)el.value=id==="outflowDirectorySearch"?"":"ALL";});populateOutflowDirectoryFilters();renderOutflowDirectory();}
let outflowDirectoryRenderTimer=0;
["outflowDirectorySearch","outflowDirectoryType","outflowDirectoryHospital","outflowDirectoryMonth","outflowDirectoryYear"].forEach(id=>document.getElementById(id)?.addEventListener(id==="outflowDirectorySearch"?"input":"change",()=>{
    if(id==="outflowDirectoryType")populateOutflowDirectoryFilters();
    if(id==="outflowDirectorySearch"){clearTimeout(outflowDirectoryRenderTimer);outflowDirectoryRenderTimer=setTimeout(renderOutflowDirectory,120);}else renderOutflowDirectory();
}));
function renderOutflowDirectory(){
    const list=document.getElementById("outflowDirectoryList");if(!list)return;
    const allGroups=getOutflowGroups();
    populateOutflowDirectoryFilters(allGroups);
    const search=(document.getElementById("outflowDirectorySearch")?.value||"").trim().toLowerCase();
    const type=document.getElementById("outflowDirectoryType")?.value||"ALL", hospital=document.getElementById("outflowDirectoryHospital")?.value||"ALL", month=document.getElementById("outflowDirectoryMonth")?.value||"ALL", year=document.getElementById("outflowDirectoryYear")?.value||"ALL";
    const groups=allGroups.filter(g=>{const first=g.items[0]||{},parts=getMonthlyDateParts(first.date);const hay=[first.hospital,first.hospitalType,...g.items.map(x=>x.medicine)].join(" ").toLowerCase();return (!search||hay.includes(search))&&(type==="ALL"||first.hospitalType===type)&&(hospital==="ALL"||first.hospital===hospital)&&(month==="ALL"||parts.month===String(month))&&(year==="ALL"||parts.year===year);});
    const count=document.getElementById("outflowDirectoryCount");
    if(count)count.textContent=`${groups.length} Hospital Distribution${groups.length===1?"":"s"}`;
    if(!groups.length){list.innerHTML='<div class="medicine-empty-state"><span class="empty-state-icon"><svg viewBox="0 0 24 24"><path d="M4 7h16v13H4zM7 4h10v3H7zM8 11h8M8 15h5"/></svg></span><strong>No medicine outflow records</strong><small>Use Medicine Outflow to record a hospital distribution.</small></div>';return;}
    list.innerHTML=groups.map((g,i)=>{
        const first=g.items[0]||{}, units=outflowGroupUnits(g), total=outflowGroupTotal(g), single=g.items.length===1;
        const editButton=`<button class="directory-action edit-action" onclick="openEditOutflow(${g.items[0].__index})" title="Edit first medicine in this distribution" aria-label="Edit distribution"><svg viewBox="0 0 24 24"><path d="M4 20h5L20 9l-5-5L4 15v5zM13.5 5.5l5 5"/></svg></button>`;
        return `<div class="outflow-row outflow-group-row"><span>${i+1}</span><div class="outflow-group-hospital"><button type="button" class="outflow-hospital-link" onclick="openOutflowInfoByDirectoryIndex(${i})" title="View medicines supplied to this hospital"><strong>${escapeHtml(first.hospital||"—")}</strong><small>Click to view supplied medicines</small></button><small class="outflow-hospital-kind">${escapeHtml(first.hospitalType||"—")}</small></div><span>${escapeHtml(first.hospitalType||"—")}</span><span>${escapeHtml(formatSmartDate(first.date))}</span><strong>${g.items.length}</strong><strong>${units.toLocaleString()}</strong><span>${total>0?`Rs ${moneyValue(total)}`:"Free"}</span><div class="directory-actions"><button class="directory-action info-action" onclick="openOutflowInfo('${escapeHtml(String(g.key))}')" title="Info" aria-label="Info"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 10v6M12 7.2v.1"/></svg></button>${editButton}<button class="directory-action delete-action" onclick="openOutflowDelete('${escapeHtml(String(g.key))}')" title="Delete" aria-label="Delete"><svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M8 7l1 13h6l1-13"/></svg></button><button class="directory-action report-action" onclick="downloadOutflowReportByBatch('${escapeHtml(String(g.batchId||g.key))}')" title="Download Word report" aria-label="Download Word report"><svg viewBox="0 0 24 24"><path d="M6 3h9l3 3v15H6zM14 3v4h4M9 12h6M9 16h4M12 15v4M9.5 17l2.5 2.5 2.5-2.5"/></svg></button></div></div>`;
    }).join("");
}
function formatReportDate(value){
    const d = new Date(String(value || "") + "T00:00:00");
    if (Number.isNaN(d.getTime())) return value || "—";
    return d.toLocaleDateString("en-GB", {day:"2-digit", month:"short", year:"numeric"});
}
function moneyValue(value){
    const n=Number(value||0);
    return n.toLocaleString("en-PK", {minimumFractionDigits:0, maximumFractionDigits:2});
}
function populateMonthlyFilterOptions(){
    const records=getOutflows();
    const years=[...new Set(records.map(x=>getMonthlyDateParts(x.date).year).filter(Boolean))].sort((a,b)=>Number(b)-Number(a));
    const medicines=[...new Set(records.map(x=>x.medicine).filter(Boolean))].sort((a,b)=>a.localeCompare(b));
    const month=document.getElementById("monthlyMonth"), year=document.getElementById("monthlyYear"), medicine=document.getElementById("monthlyMedicine"), hospitalType=document.getElementById("monthlyHospitalType"), hospital=document.getElementById("monthlyHospital");
    if(month){ const old=month.value||"ALL"; month.innerHTML='<option value="ALL">All Months</option>'+MONTH_NAMES.map((n,i)=>`<option value="${i+1}">${n}</option>`).join(""); month.value=old; }
    if(year){ const old=year.value||"ALL"; year.innerHTML='<option value="ALL">All Years</option>'+years.map(y=>`<option value="${escapeHtml(y)}">${escapeHtml(y)}</option>`).join(""); year.value=years.includes(old)?old:"ALL"; }
    if(medicine){ const old=medicine.value||"ALL"; medicine.innerHTML='<option value="ALL">All Medicines</option>'+medicines.map(n=>`<option value="${escapeHtml(n)}">${escapeHtml(n)}</option>`).join(""); medicine.value=medicines.includes(old)?old:"ALL"; }
    if(hospitalType && !hospitalType.value) hospitalType.value="ALL";
    populateMonthlyHospitals();
}
function populateMonthlyHospitals(){
    const type=document.getElementById("monthlyHospitalType")?.value||"ALL", select=document.getElementById("monthlyHospital");
    if(!select)return;
    const records=getOutflows().filter(x=>type==="ALL" || x.hospitalType===type);
    const names=[...new Set(records.map(x=>x.hospital).filter(Boolean))].sort((a,b)=>a.localeCompare(b));
    const old=select.value||"ALL";
    select.innerHTML='<option value="ALL">All Hospitals</option>'+names.map(n=>`<option value="${escapeHtml(n)}">${escapeHtml(n)}</option>`).join("");
    select.value=names.includes(old)?old:"ALL";
}
function getFilteredMonthlyRecords(){
    const search=(document.getElementById("monthlySearch")?.value||"").trim().toLowerCase();
    const period=document.getElementById("monthlyPeriod")?.value||"ALL";
    const month=document.getElementById("monthlyMonth")?.value||"ALL", year=document.getElementById("monthlyYear")?.value||"ALL", medicine=document.getElementById("monthlyMedicine")?.value||"ALL", category=document.getElementById("monthlyCategory")?.value||"ALL", type=document.getElementById("monthlyHospitalType")?.value||"ALL", hospital=document.getElementById("monthlyHospital")?.value||"ALL", pricing=document.getElementById("monthlyPricing")?.value||"ALL";
    const today=new Date();today.setHours(0,0,0,0);const weekStart=new Date(today);weekStart.setDate(weekStart.getDate()-6);
    return getOutflows().filter(x=>{
        const parts=getMonthlyDateParts(x.date), recordDate=new Date(String(x.date||"")+"T00:00:00");
        const hay=[x.medicine,x.hospital,x.type,x.hospitalType,x.date,x.free?"free":"paid"].join(" ").toLowerCase();
        const periodMatch=period==="ALL" || (period==="DAILY" && recordDate.getTime()===today.getTime()) || (period==="WEEKLY" && !Number.isNaN(recordDate.getTime()) && recordDate>=weekStart && recordDate<=today) || (period==="MONTHLY" && (month==="ALL" || parts.month===String(month)) && (year==="ALL" || parts.year===year));
        return periodMatch && (!search || hay.includes(search)) && (month==="ALL" || parts.month===String(month)) && (year==="ALL" || parts.year===year) && (medicine==="ALL" || x.medicine===medicine) && (category==="ALL" || x.type===category) && (type==="ALL" || x.hospitalType===type) && (hospital==="ALL" || x.hospital===hospital) && (pricing==="ALL" || (pricing==="FREE" ? !!x.free : !x.free));
    }).sort((a,b)=>String(b.date).localeCompare(String(a.date)));
}
function renderMonthlyRecords(){
    populateMonthlyFilterOptions();
    const records=getFilteredMonthlyRecords();
    monthlyFilteredRecords=records;
    const list=document.getElementById("monthlyRecordsList");
    if(!list)return;
    const totalUnits=records.reduce((s,x)=>s+Number(x.quantity||0),0);
    const freeUnits=records.filter(x=>x.free).reduce((s,x)=>s+Number(x.quantity||0),0);
    const paidValue=records.filter(x=>!x.free).reduce((s,x)=>s+(Number(x.quantity||0)*Number(x.price||0)),0);
    const hospitals=new Set(records.map(x=>x.hospital).filter(Boolean));
    const uniqueMeds=new Set(records.map(x=>x.medicine).filter(Boolean));
    const ids={records:"monthlyTotalRecords",units:"monthlyTotalUnits",hospitals:"monthlyHospitalCount",paid:"monthlyPaidValue",free:"monthlyFreeUnits"};
    document.getElementById(ids.records).textContent=records.length.toLocaleString();
    document.getElementById(ids.units).textContent=totalUnits.toLocaleString();
    document.getElementById(ids.hospitals).textContent=hospitals.size.toLocaleString();
    document.getElementById(ids.paid).textContent=paidValue ? `Rs ${moneyValue(paidValue)}` : "Rs 0";
    document.getElementById(ids.free).textContent=freeUnits.toLocaleString();
    const count=document.getElementById("monthlyResultCount"), label=document.getElementById("monthlyResultLabel"), footer=document.getElementById("monthlyFooterText"), footerTotal=document.getElementById("monthlyFooterTotal");
    if(count)count.textContent=`${records.length} record${records.length===1?"":"s"}`;
    if(label)label.textContent=`${records.length} distribution${records.length===1?"":"s"} • ${uniqueMeds.size} medicine${uniqueMeds.size===1?"":"s"} • ${hospitals.size} hospital${hospitals.size===1?"":"s"}`;
    if(footer)footer.textContent=records.length?"Showing the records that match your selected filters.":"No records match the selected filters.";
    if(footerTotal)footerTotal.textContent=`Total supplied: ${totalUnits.toLocaleString()} units`;
    if(!records.length){ list.innerHTML='<div class="monthly-empty-state"><span><svg viewBox="0 0 24 24"><path d="M5 4h14v16H5zM8 8h8M8 12h8M8 16h5"/></svg></span><strong>No supply records found</strong><small>Complete a Medicine Outflow entry or change the filters to view records here.</small></div>'; return; }
    list.innerHTML=records.map((x,i)=>{
        const total=Number(x.quantity||0)*Number(x.price||0);
        return `<div class="monthly-record-row">\n            <span class="monthly-sno">${i+1}</span>\n            <span class="monthly-date">${escapeHtml(formatSmartDate(x.date))}</span>\n            <div class="monthly-medicine"><strong>${escapeHtml(x.medicine)}</strong><small>${escapeHtml(x.hospital||"—")}</small></div>\n            <span class="monthly-category">${escapeHtml(x.type||"OTHER")}</span>\n            <strong class="monthly-qty">${Number(x.quantity||0).toLocaleString()}</strong>\n            <div class="monthly-hospital"><strong>${escapeHtml(x.hospital||"—")}</strong><small>${escapeHtml(x.hospitalType||"—")}</small></div>\n            <span class="monthly-hospital-type">${escapeHtml(x.hospitalType||"—")}</span>\n            <span class="monthly-pricing ${x.free?"free":"paid"}">${x.free?"FREE":"PAID"}</span>\n            <span class="monthly-price">${x.free?"—":`Rs ${moneyValue(x.price)}`}</span>\n            <span class="monthly-total">${x.free?"Free":`Rs ${moneyValue(total)}`}</span>\n            <button type="button" class="monthly-info-btn" onclick="openMonthlyRecordInfo('${escapeHtml(String(x.id))}')" title="See complete medicine information" aria-label="See complete medicine information"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 10v6M12 7.2v.1"/></svg><span>See Info</span></button>\n        </div>`;
    }).join("");
}
function resetMonthlyFilters(){
    ["monthlySearch","monthlyPeriod","monthlyMonth","monthlyYear","monthlyMedicine","monthlyCategory","monthlyHospitalType","monthlyHospital","monthlyPricing"].forEach(id=>{const el=document.getElementById(id);if(el)el.value=id==="monthlySearch"?"":"ALL";});
    populateMonthlyFilterOptions(); renderMonthlyRecords();
}
function openMonthlyRecordInfo(id){
    const record=getOutflows().find(x=>String(x.id)===String(id));
    if(!record)return;
    const medicine=getMedicines().find(m=>m.name===record.medicine);
    const set=(id,value)=>{const el=document.getElementById(id);if(el)el.textContent=value==null||value===""?"—":value;};
    const total=Number(record.quantity||0)*Number(record.price||0);
    set("monthlyInfoMedicine",record.medicine);
    set("monthlyInfoCategory",record.type||medicine?.type||"OTHER");
    set("monthlyInfoExpiry",medicine?.expiry?formatMedicineExpiry(medicine.expiry):"Not available");
    set("monthlyInfoStock",medicine?Number(medicine.stock||0).toLocaleString():"Not available");
    set("monthlyInfoQuantity",Number(record.quantity||0).toLocaleString()+" units");
    set("monthlyInfoDate",formatSmartDate(record.date));
    set("monthlyInfoHospital",record.hospital);
    set("monthlyInfoHospitalType",record.hospitalType);
    set("monthlyInfoPricing",record.free?"FREE":"PAID");
    set("monthlyInfoUnitPrice",record.free?"Free":"Rs "+moneyValue(record.price));
    set("monthlyInfoTotal",record.free?"Free":"Rs "+moneyValue(total));
    document.getElementById("monthlyRecordInfoModal")?.classList.add("open");
}
function closeMonthlyRecordInfo(e){
    if(e&&e.target!==e.currentTarget)return;
    document.getElementById("monthlyRecordInfoModal")?.classList.remove("open");
}
function exportMonthlyRecords(){
    const records=monthlyFilteredRecords||getFilteredMonthlyRecords();
    if(!records.length){showNotification("Nothing to export","There are no monthly records matching the current filters.");return;}
    const headers=["S.No","Date","Medicine","Category","Quantity","Hospital","Hospital Type","Pricing","Unit Price","Total Value"];
    const rows=records.map((x,i)=>[i+1,x.date,x.medicine,x.type,x.quantity,x.hospital,x.hospitalType,x.free?"Free":"Paid",x.free?0:x.price,x.free?0:Number(x.quantity||0)*Number(x.price||0)]);
    const csv=[headers,...rows].map(row=>row.map(v=>`"${String(v??"").replace(/"/g,'""')}"`).join(",")).join("\n");
    const blob=new Blob(["\ufeff"+csv],{type:"text/csv;charset=utf-8;"}),url=URL.createObjectURL(blob),a=document.createElement("a");
    a.href=url; a.download=`Medicine-Supply-Report-${todayISO()}.csv`; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
    showNotification("Report exported","The filtered monthly supply report was exported as a CSV file.");
}
function printMonthlyRecords(){
    const records=monthlyFilteredRecords||getFilteredMonthlyRecords();
    if(!records.length){showNotification("Nothing to print","There are no monthly records matching the current filters.");return;}
    const totalUnits=records.reduce((s,x)=>s+Number(x.quantity||0),0), paidValue=records.filter(x=>!x.free).reduce((s,x)=>s+Number(x.quantity||0)*Number(x.price||0),0), freeUnits=records.filter(x=>x.free).reduce((s,x)=>s+Number(x.quantity||0),0);
    const rows=records.map((x,i)=>`<tr><td>${i+1}</td><td>${escapeHtml(formatReportDate(x.date))}</td><td>${escapeHtml(x.medicine)}</td><td>${escapeHtml(x.type)}</td><td>${Number(x.quantity||0)}</td><td>${escapeHtml(x.hospital)}</td><td>${escapeHtml(x.hospitalType)}</td><td>${x.free?"FREE":"PAID"}</td><td>${x.free?"—":"Rs "+moneyValue(x.price)}</td><td>${x.free?"Free":"Rs "+moneyValue(Number(x.quantity||0)*Number(x.price||0))}</td></tr>`).join("");
    const win=window.open("","_blank","width=1200,height=800");
    if(!win){showNotification("Print blocked","Allow pop-ups for this page and try again.");return;}
    win.document.write(`<!doctype html><html><head><title>Medicine Supply Report</title><style>body{font-family:Arial,sans-serif;margin:28px;color:#14263a}h1{margin:0 0 5px;font-size:22px}p{color:#60758b;margin:0 0 18px;font-size:12px}.stats{display:flex;gap:10px;margin-bottom:18px}.stat{border:1px solid #d7e1ea;border-radius:10px;padding:10px 14px;min-width:130px}.stat b{display:block;font-size:16px;margin-top:4px}table{width:100%;border-collapse:collapse;font-size:10px}th,td{border:1px solid #d9e2ea;padding:7px;text-align:left}th{background:#eef4f9;text-transform:uppercase;font-size:9px}@media print{body{margin:12mm}}</style></head><body><h1>Medicine Supply Report</h1><p>District Quetta Medicine Store • Generated ${escapeHtml(formatReportDate(todayISO()))}</p><div class="stats"><div class="stat">Records<b>${records.length}</b></div><div class="stat">Units<b>${totalUnits}</b></div><div class="stat">Free Units<b>${freeUnits}</b></div><div class="stat">Paid Value<b>Rs ${moneyValue(paidValue)}</b></div></div><table><thead><tr><th>S.No</th><th>Date</th><th>Medicine</th><th>Category</th><th>Qty</th><th>Hospital</th><th>Type</th><th>Pricing</th><th>Unit Price</th><th>Total</th></tr></thead><tbody>${rows}</tbody></table></body></html>`);
    win.document.close(); win.focus(); setTimeout(()=>win.print(),250);
}

function initMonthlyRecords(){
    ["monthlySearch","monthlyPeriod","monthlyMonth","monthlyYear","monthlyMedicine","monthlyCategory","monthlyHospitalType","monthlyHospital","monthlyPricing"].forEach(id=>{
        const el=document.getElementById(id); if(!el)return;
        el.addEventListener("input",()=>renderMonthlyRecords());
        el.addEventListener("change",()=>{if(id==="monthlyHospitalType")populateMonthlyHospitals();renderMonthlyRecords();});
    });
    renderMonthlyRecords();
}
initMonthlyRecords();


/* =========================================================
   PROFESSIONAL CUSTOM DROPDOWNS — ALL SYSTEM SELECTS
   Native selects remain as the data source, while every visible
   dropdown uses the same lightweight custom glass menu.
========================================================= */
(function initProfessionalDropdowns(){
    let activeShell=null;
    let activeSelect=null;
    let menu=null;

    function ensureMenu(){
        if(menu)return menu;
        menu=document.createElement("div");
        menu.className="custom-dropdown-menu";
        menu.hidden=true;
        document.body.appendChild(menu);
        return menu;
    }
    function closeMenu(){
        if(activeShell)activeShell.classList.remove("open");
        if(menu){menu.hidden=true;menu.innerHTML="";}
        activeShell=null;activeSelect=null;
    }
    function escapeText(value){
        const span=document.createElement("span");
        span.textContent=value==null?"":String(value);
        return span.innerHTML;
    }
    function syncTrigger(select,shell){
        const trigger=shell?.querySelector(".custom-select-trigger");
        const valueEl=trigger?.querySelector(".custom-select-value");
        if(!trigger||!valueEl)return;
        const option=Array.from(select.options).find(o=>o.value===select.value)||select.options[0];
        const text=option?option.textContent.trim():"Select option";
        valueEl.textContent=text||"Select option";
        const placeholder=!select.value;
        trigger.classList.toggle("placeholder",placeholder);
        trigger.setAttribute("aria-label",text||"Select option");
    }
    function positionMenu(shell){
        const m=ensureMenu(),rect=shell.getBoundingClientRect(),gap=6,pad=10;
        const maxH=Math.min(245,Math.max(130,window.innerHeight-pad*2));
        m.style.maxHeight=maxH+"px";
        m.style.width=Math.max(rect.width,150)+"px";
        m.style.left=Math.max(pad,Math.min(rect.left,window.innerWidth-rect.width-pad))+"px";
        const measured=m.getBoundingClientRect();
        let top=rect.bottom+gap;
        if(top+measured.height>window.innerHeight-pad&&rect.top-measured.height-gap>=pad)top=rect.top-measured.height-gap;
        m.style.top=Math.max(pad,top)+"px";
    }
    function openMenu(select,shell){
        if(activeSelect===select&&!ensureMenu().hidden){closeMenu();return;}
        closeMenu();activeSelect=select;activeShell=shell;shell.classList.add("open");
        const m=ensureMenu();m.innerHTML="";
        Array.from(select.options).forEach((option,index)=>{
            const item=document.createElement("button");
            item.type="button";item.className="custom-dropdown-option"+(option.value===select.value?" selected":"");
            item.dataset.value=option.value;
            item.innerHTML=`<span>${escapeText(option.textContent.trim())}</span><span class="option-check">✓</span>`;
            item.addEventListener("click",()=>{select.value=option.value;select.dispatchEvent(new Event("change",{bubbles:true}));syncTrigger(select,shell);closeMenu();});
            item.addEventListener("keydown",e=>{
                const options=m.querySelectorAll(".custom-dropdown-option");
                if(e.key==="Escape"){e.preventDefault();closeMenu();shell.querySelector(".custom-select-trigger")?.focus();}
                if(e.key==="ArrowDown"){e.preventDefault();options[Math.min(index+1,options.length-1)]?.focus();}
                if(e.key==="ArrowUp"){e.preventDefault();options[Math.max(index-1,0)]?.focus();}
            });
            m.appendChild(item);
        });
        m.hidden=false;positionMenu(shell);
        (m.querySelector(".custom-dropdown-option.selected")||m.querySelector(".custom-dropdown-option"))?.focus();
    }
    function enhance(select){
        if(!select||select.dataset.customDropdownReady==="1"||select.classList.contains("search-only-select"))return;
        select.dataset.customDropdownReady="1";
        const shell=document.createElement("div");shell.className="custom-select-shell";
        select.parentNode.insertBefore(shell,select);shell.appendChild(select);
        select.classList.add("native-select-source");
        const trigger=document.createElement("button");trigger.type="button";trigger.className="custom-select-trigger";
        trigger.innerHTML='<span class="custom-select-value">Select option</span>';
        trigger.addEventListener("click",()=>{syncTrigger(select,shell);openMenu(select,shell);});
        trigger.addEventListener("keydown",e=>{if(e.key==="ArrowDown"||e.key==="Enter"||e.key===" "){e.preventDefault();openMenu(select,shell);}});
        shell.insertBefore(trigger,select);
        select.addEventListener("change",()=>syncTrigger(select,shell));
        const optionObserver=new MutationObserver(()=>syncTrigger(select,shell));
        optionObserver.observe(select,{childList:true});
        syncTrigger(select,shell);
    }
    function enhanceAll(){document.querySelectorAll("select:not(.search-only-select)").forEach(enhance);}
    function closeIfOutside(e){if(!activeShell)return;if(activeShell.contains(e.target)||menu?.contains(e.target))return;closeMenu();}

    document.addEventListener("click",closeIfOutside,true);
    document.addEventListener("keydown",e=>{if(e.key==="Escape")closeMenu();});
    window.addEventListener("resize",()=>{if(activeShell&&menu&&!menu.hidden)positionMenu(activeShell);});
    let scrollPositionFrame=0;
    window.addEventListener("scroll",()=>{
        if(scrollPositionFrame)return;
        scrollPositionFrame=requestAnimationFrame(()=>{
            scrollPositionFrame=0;
            if(activeShell&&menu&&!menu.hidden)positionMenu(activeShell);
        });
    },{capture:true,passive:true});

    function syncAllTriggers(){
        document.querySelectorAll("select.native-select-source").forEach(select=>{
            const shell=select.closest(".custom-select-shell");
            if(shell)syncTrigger(select,shell);
        });
    }
    function boot(){
        enhanceAll();
        // Keep dropdown styling consistent for filters inserted by mini-tabs or
        // refreshed sections, not only the selects present on initial load.
        const observer=new MutationObserver(records=>{
            let needsEnhance=false;
            records.forEach(record=>record.addedNodes.forEach(node=>{
                if(node.nodeType!==1)return;
                if(node.matches?.("select:not(.search-only-select)"))needsEnhance=true;
                if(node.querySelector?.("select:not(.search-only-select)"))needsEnhance=true;
            }));
            if(needsEnhance)enhanceAll();
        });
        observer.observe(document.body,{childList:true,subtree:true});
        // Avoid a permanent polling loop: select change events and option observers
        // keep custom dropdowns synchronized without repeatedly scanning the DOM.
    }
    if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot,{once:true});else boot();
})();

if (typeof updateDashboardData === "function") updateDashboardData();
// Render persisted outflow data on startup as well as after a new distribution.
(function initializeOutflowViews(){
    const run=()=>{
        try { if(typeof renderOutflowDirectory === "function") renderOutflowDirectory(); } catch(error) { console.error("Initial outflow directory render failed:", error); }
        try { if(typeof renderMonthlyRecords === "function") renderMonthlyRecords(); } catch(error) { console.error("Initial monthly report render failed:", error); }
    };
    if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", run, {once:true});
    else run();
})();
/* ======================================
   DOWNLOAD BUTTON FUNCTIONALITY
   Supports the authentication and dashboard headers.
====================================== */
(function () {
    function initializeDownloadWidgets() {
        document.querySelectorAll(".download-widget").forEach(function (widget) {
            if (widget.dataset.downloadReady === "true") return;
            widget.dataset.downloadReady = "true";

            const toggle = widget.querySelector(".header-download-btn");
            const popup = widget.querySelector(".download-popup");
            const close = widget.querySelector(".download-close");
            if (!toggle || !popup || !close) return;

            function closePopup() {
                popup.classList.remove("active");
                toggle.setAttribute("aria-expanded", "false");
            }

            toggle.setAttribute("aria-expanded", "false");
            toggle.addEventListener("click", function (event) {
                event.stopPropagation();
                const shouldOpen = !popup.classList.contains("active");
                document.querySelectorAll(".download-popup.active").forEach(function (openPopup) {
                    openPopup.classList.remove("active");
                    const owner = openPopup.closest(".download-widget");
                    owner?.querySelector(".header-download-btn")?.setAttribute("aria-expanded", "false");
                });
                if (shouldOpen) {
                    popup.classList.add("active");
                    toggle.setAttribute("aria-expanded", "true");
                }
            });

            close.addEventListener("click", closePopup);
            document.addEventListener("click", function (event) {
                if (!widget.contains(event.target)) closePopup();
            });
            document.addEventListener("keydown", function (event) {
                if (event.key === "Escape") closePopup();
            });
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initializeDownloadWidgets, { once: true });
    } else {
        initializeDownloadWidgets();
    }
})();

// Restore a remembered login after reload/reopening the website. No password is stored.
(function restoreRememberedLogin(){
    try {
        const raw = localStorage.getItem("districtLoggedInUser") || sessionStorage.getItem("districtLoggedInUser");
        if (!raw) return;
        const user = JSON.parse(raw);
        if (user && user.name) openDashboard(user);
        else { localStorage.removeItem("districtLoggedInUser"); sessionStorage.removeItem("districtLoggedInUser"); }
    } catch (error) {
        localStorage.removeItem("districtLoggedInUser"); sessionStorage.removeItem("districtLoggedInUser");
        console.warn("Could not restore saved login:", error);
    }
})();


/* =========================================================
   DECEMBER 2026 UPDATE: monthly hospital editor + two Word reports
   ========================================================= */
let activeMonthlyGroupKey = '';
function openEditHospitalMonth(groupKey){
  const group=getOutflowGroups().find(g=>String(g.key)===String(groupKey));
  if(!group)return;
  activeMonthlyGroupKey=String(group.key);
  const first=group.items[0]||{};
  let modal=document.getElementById('hospitalMonthEditModal');
  if(!modal){
    modal=document.createElement('div'); modal.id='hospitalMonthEditModal'; modal.className='modal-backdrop';
    modal.innerHTML=`<div class="modal-card hospital-month-editor" role="dialog" aria-modal="true" aria-labelledby="hospitalMonthEditTitle"><div class="modal-header"><div><span class="section-kicker">DISTRIBUTION MANAGEMENT</span><h2 id="hospitalMonthEditTitle">Edit hospital distribution</h2><p id="hospitalMonthEditSubtitle"></p></div><button type="button" class="modal-close" onclick="closeHospitalMonthEditor()" aria-label="Close">×</button></div><div class="hospital-month-editor-toolbar"><label>Hospital<select id="hospitalMonthEditHospital" disabled></select></label><label>Distribution month<input id="hospitalMonthEditMonth" disabled></label><button type="button" class="primary-btn" onclick="addHospitalMonthEditRow()">+ Add medicine</button></div><div id="hospitalMonthEditRows" class="hospital-month-edit-rows"></div><div class="modal-footer"><button type="button" class="secondary-btn" onclick="closeHospitalMonthEditor()">Cancel</button><button type="button" class="primary-btn" onclick="saveHospitalMonthEdit()">Save changes</button></div></div>`;
    document.body.appendChild(modal);
  }
  const p=getMonthlyDateParts(first.date); const monthName=MONTH_NAMES[Math.max(0,Number(p.month)-1)]||'Unknown';
  document.getElementById('hospitalMonthEditSubtitle').textContent=`${first.hospitalType||''} • ${monthName} ${p.year||''} • edit, add or remove supplied medicines`;
  document.getElementById('hospitalMonthEditHospital').innerHTML=`<option>${escapeHtml(first.hospital||'')}</option>`;
  document.getElementById('hospitalMonthEditMonth').value=`${monthName} ${p.year||''}`;
  renderHospitalMonthEditRows(group.items);
  modal.classList.add('open'); modal.setAttribute('aria-hidden','false');
}
function renderHospitalMonthEditRows(rows){
  const box=document.getElementById('hospitalMonthEditRows'); if(!box)return;
  const meds=getMedicines();
  box.innerHTML=rows.map((r,i)=>`<div class="hospital-month-edit-row" data-record-id="${escapeHtml(String(r.id||''))}"><label>Medicine<select class="hme-medicine">${meds.map(m=>`<option value="${escapeHtml(m.name)}" ${m.name===r.medicine?'selected':''}>${escapeHtml(m.name)} (${escapeHtml(m.type||'OTHER')})</option>`).join('')}</select></label><label>Quantity<input class="hme-quantity" type="number" min="1" step="1" value="${Number(r.quantity||0)}"></label><label>Date<input class="hme-date" type="date" value="${escapeHtml(r.date||todayISO())}"></label><button type="button" class="directory-action delete-action" onclick="this.closest('.hospital-month-edit-row').remove()" title="Remove medicine" aria-label="Remove medicine">×</button></div>`).join('')||'<div class="dashboard-empty-state">No medicines in this monthly distribution. Add a medicine to continue.</div>';
}
function addHospitalMonthEditRow(){
  const box=document.getElementById('hospitalMonthEditRows'); if(!box)return;
  const meds=getMedicines(); if(!meds.length){showNotification('No medicines','Add a medicine in Medicines & Stock first.');return;}
  const row=document.createElement('div'); row.className='hospital-month-edit-row'; row.dataset.recordId='';
  row.innerHTML=`<label>Medicine<select class="hme-medicine">${meds.map(m=>`<option value="${escapeHtml(m.name)}">${escapeHtml(m.name)} (${escapeHtml(m.type||'OTHER')})</option>`).join('')}</select></label><label>Quantity<input class="hme-quantity" type="number" min="1" step="1" value="1"></label><label>Date<input class="hme-date" type="date" value="${todayISO()}"></label><button type="button" class="directory-action delete-action" onclick="this.closest('.hospital-month-edit-row').remove()" title="Remove medicine" aria-label="Remove medicine">×</button>`;
  box.appendChild(row); row.scrollIntoView({behavior:'smooth',block:'nearest'});
}
function closeHospitalMonthEditor(){const m=document.getElementById('hospitalMonthEditModal');if(m){m.classList.remove('open');m.setAttribute('aria-hidden','true');}activeMonthlyGroupKey='';}
function saveHospitalMonthEdit(){
  const group=getOutflowGroups().find(g=>String(g.key)===activeMonthlyGroupKey); if(!group)return;
  const rows=[...document.querySelectorAll('#hospitalMonthEditRows .hospital-month-edit-row')];
  const first=group.items[0]||{}; const original=group.items.map(x=>({...x}));
  const proposed=rows.map(row=>{const med=getMedicines().find(m=>m.name===row.querySelector('.hme-medicine')?.value);return {id:row.dataset.recordId||`edit-${Date.now()}-${Math.random().toString(36).slice(2,7)}`,medicine:med?.name||'',type:med?.type||'OTHER',quantity:Number(row.querySelector('.hme-quantity')?.value||0),date:row.querySelector('.hme-date')?.value||'',price:0,free:true,hospitalType:first.hospitalType,hospital:first.hospital,batchId:first.batchId||group.key,distributionId:first.distributionId||group.key};});
  if(proposed.some(x=>!x.medicine||!Number.isInteger(x.quantity)||x.quantity<1||!x.date)){showNotification('Check medicine details','Every row needs a medicine, whole-number quantity and date.');return;}
  const meds=getMedicines();
  original.forEach(x=>{const m=meds.find(v=>v.name===x.medicine);if(m)m.stock=Number(m.stock||0)+Number(x.quantity||0);});
  for(const x of proposed){const m=meds.find(v=>v.name===x.medicine);if(!m||Number(m.stock||0)<x.quantity){showNotification('Insufficient stock',`${x.medicine} does not have enough available stock.`);return;}m.stock=Number(m.stock||0)-x.quantity;}
  const all=getOutflows(); const ids=new Set(original.map(x=>String(x.id))); const remaining=all.filter(x=>!ids.has(String(x.id)));
  saveMedicines(meds); saveOutflows([...remaining,...proposed]);
  closeHospitalMonthEditor(); renderMedicineDirectory(); renderOutflowDirectory(); updateDashboardData();
  showNotification('Distribution updated','The hospital monthly distribution and current stock have been updated.');
}

// Render one row per hospital per month; actions apply to the complete monthly group.
const _renderOutflowDirectoryBase = renderOutflowDirectory;
renderOutflowDirectory=function(){
  const list=document.getElementById('outflowDirectoryList'); if(!list)return;
  const groups=getOutflowGroups(); populateOutflowDirectoryFilters(groups);
  const search=(document.getElementById('outflowDirectorySearch')?.value||'').trim().toLowerCase();
  const type=document.getElementById('outflowDirectoryType')?.value||'ALL', hospital=document.getElementById('outflowDirectoryHospital')?.value||'ALL', month=document.getElementById('outflowDirectoryMonth')?.value||'ALL', year=document.getElementById('outflowDirectoryYear')?.value||'ALL';
  const visible=groups.filter(g=>{const f=g.items[0]||{},p=getMonthlyDateParts(f.date);return (!search||[f.hospital,f.hospitalType,...g.items.map(x=>x.medicine)].join(' ').toLowerCase().includes(search))&&(type==='ALL'||f.hospitalType===type)&&(hospital==='ALL'||f.hospital===hospital)&&(month==='ALL'||p.month===String(month))&&(year==='ALL'||p.year===year);});
  const count=document.getElementById('outflowDirectoryCount');if(count)count.textContent=`${visible.length} hospital-month distribution${visible.length===1?'':'s'}`;
  if(!visible.length){list.innerHTML='<div class="medicine-empty-state"><strong>No medicine outflow records</strong><small>Complete a Medicine Outflow entry to see distributions here.</small></div>';return;}
  list.innerHTML=visible.map((g,i)=>{const f=g.items[0]||{},p=getMonthlyDateParts(f.date),mn=MONTH_NAMES[Math.max(0,Number(p.month)-1)]||'',total=outflowGroupTotal(g);return `<div class="outflow-row outflow-group-row"><span>${i+1}</span><div class="outflow-group-hospital"><strong>${escapeHtml(f.hospital||'—')}</strong><small>${escapeHtml(f.hospitalType||'—')} • ${mn} ${p.year||''}</small></div><span>${escapeHtml(f.hospitalType||'—')}</span><span>${escapeHtml(formatSmartDate(f.date))}</span><strong>${g.items.length}</strong><strong>${outflowGroupUnits(g).toLocaleString()}</strong><span>${total>0?`Rs ${moneyValue(total)}`:'Free'}</span><div class="directory-actions"><button type="button" class="directory-action info-action" onclick="openOutflowInfo('${escapeHtml(String(g.key))}')" title="Info" aria-label="Info"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 10v6M12 7.2v.1"/></svg></button><button type="button" class="directory-action edit-action" onclick="openEditHospitalMonth('${escapeHtml(String(g.key))}')" title="Edit" aria-label="Edit"><svg viewBox="0 0 24 24"><path d="M4 20h5L20 9l-5-5L4 15v5zM13.5 5.5l5 5"/></svg></button><button type="button" class="directory-action delete-action" onclick="openOutflowDelete('${escapeHtml(String(g.key))}')" title="Delete" aria-label="Delete"><svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M8 7l1 13h6l1-13"/></svg></button></div></div>`;}).join('');
};

// Build a lightweight, editable Word document using the already-loaded JSZip engine.
function createSimpleWordDocx(paragraphs, filename){
  const esc=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  const body=paragraphs.map(p=>p.table?`<w:tbl><w:tblPr><w:tblBorders><w:top w:val="single" w:sz="6" w:color="000000"/><w:left w:val="single" w:sz="6" w:color="000000"/><w:bottom w:val="single" w:sz="6" w:color="000000"/><w:right w:val="single" w:sz="6" w:color="000000"/><w:insideH w:val="single" w:sz="4" w:color="777777"/><w:insideV w:val="single" w:sz="4" w:color="777777"/></w:tblBorders></w:tblPr>${p.table.map((row,ri)=>`<w:tr>${row.map(c=>`<w:tc><w:tcPr><w:tcW w:w="3600" w:type="dxa"/>${ri===0?'<w:shd w:fill="E7E7E7"/>':''}</w:tcPr><w:p><w:r><w:rPr>${ri===0?'<w:b/>':''}<w:rFonts w:ascii="Arial" w:hAnsi="Arial"/><w:sz w:val="20"/></w:rPr><w:t xml:space="preserve">${esc(c)}</w:t></w:r></w:p></w:tc>`).join('')}</w:tr>`).join('')}</w:tbl>`:`<w:p><w:pPr><w:spacing w:after="${p.after??100}"/><w:jc w:val="${p.center?'center':'left'}"/></w:pPr><w:r><w:rPr>${p.bold?'<w:b/>':''}<w:rFonts w:ascii="Arial" w:hAnsi="Arial"/><w:sz w:val="${p.size||22}"/></w:rPr><w:t xml:space="preserve">${esc(p.text)}</w:t></w:r></w:p>`).join('');
  const zip=new JSZip();zip.file('[Content_Types].xml','<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');zip.file('_rels/.rels','<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');zip.file('word/document.xml',`<?xml version="1.0" encoding="UTF-8"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="720" w:right="720" w:bottom="720" w:left="720"/></w:sectPr></w:body></w:document>`);zip.generateAsync({type:'blob'}).then(blob=>{const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);});
}
function generatePresentStockWordReport(){
  const medicines=getMedicines();if(!medicines.length){showNotification('No stock data','Add medicines and stock before generating this report.');return;}
  const categories=[['Tablets','TAB'],['Capsules','CAP'],['Syrups','SYP'],['Injections/Infusions','INJ'],['Miscellaneous items','OTHER']];
  const paras=[{text:'To,',size:22},{text:'The District Health Officer,',size:22},{text:'Quetta.',size:22},{text:'Subject: Categorized Medicine Stock Report at District Main Store District Quetta',bold:true,size:22,after:220},{text:'R/Sir,',size:22},{text:'On the subject cited above it is stated that the present categorized medicine stock report at District Main Store District Quetta is hereby attached below:',size:22},{text:`Categorized Medicine Stock Report of ${MONTH_NAMES[new Date().getMonth()]} ${new Date().getFullYear()}`,bold:true,size:24,center:true,after:160},{text:`Total items: ${medicines.length}`,bold:true,size:22}];
  categories.forEach(([label,type])=>{const rows=medicines.filter(m=>String(m.type||'OTHER').toUpperCase()===type);paras.push({text:`${label} (${rows.length} Items)`,bold:true,size:22,after:60});paras.push({table:[['S.No','Item','Quantity'],...rows.map((m,i)=>[String(i+1),m.name,`${Number(m.stock||0).toLocaleString()} ${type==='TAB'?'Tablets':type==='CAP'?'Capsules':type==='SYP'?'Bottles':type==='INJ'?'Ampoules':'Units'}`])]});});
  paras.push({text:'',after:500},{text:'Pharmacist',bold:true,size:22},{text:'(District Main Pharmacy)',size:20});
  createSimpleWordDocx(paras,`Present-Stock-Report-${todayISO()}.docx`);
}
function generateMonthlyDistributedWordReport(){
  const now=new Date(),month=now.getMonth()+1,year=String(now.getFullYear());
  const records=getOutflows().filter(x=>{const p=getMonthlyDateParts(x.date);return p.year===year&&p.month===String(month);});
  if(!records.length){showNotification('No distributions','There are no medicine distributions recorded for the current month.');return;}
  const groups=new Map();records.forEach(x=>{const k=`${x.hospitalType||''}|${x.hospital||''}`;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(x);});
  const paras=[{text:'DISTRICT QUETTA MEDICINE STORE',bold:true,size:26,center:true},{text:`Monthly Distributed Medicine Report — ${MONTH_NAMES[now.getMonth()]} ${year}`,bold:true,size:24,center:true,after:200}];
  for(const items of groups.values()){const first=items[0];const medMap=new Map();items.forEach(x=>medMap.set(x.medicine,(medMap.get(x.medicine)||0)+Number(x.quantity||0)));paras.push({text:`${first.hospitalType||''} — ${first.hospital||''}`,bold:true,size:22,after:60});paras.push({table:[['S.No','Medicine','Quantity Distributed'],...[...medMap].map(([name,qty],i)=>[String(i+1),name,qty.toLocaleString()])]});paras.push({text:'',after:100});}
  createSimpleWordDocx(paras,`Distributed-Medicines-${MONTH_NAMES[now.getMonth()]}-${year}.docx`);
}

// Improve long-page rendering and scrolling without costly animation effects.
document.documentElement.classList.add('smooth-store-ui');


/* =========================================================
   EDIT DISTRIBUTION IN THE SAME MEDICINE OUTFLOW WORKSPACE
   ========================================================= */
const _openOutflowModalNewMode = openOutflowModal;
const _closeOutflowModalBase = closeOutflowModal;
const _finishOutflowNewMode = finishOutflow;

openOutflowModal = function(){
  activeMonthlyGroupKey = '';
  _openOutflowModalNewMode();
  const title=document.getElementById('outflowModalTitle');
  const intro=document.querySelector('#outflowModal > .mini-modal > p');
  const finish=document.querySelector('#outflowModal .outflow-finish-btn span');
  if(title)title.textContent='Add Medicine Outflow';
  if(intro)intro.textContent='Add medicines one by one, then select Finish to save the complete distribution.';
  if(finish)finish.textContent='Finish';
};

closeOutflowModal = function(event){
  _closeOutflowModalBase(event);
  if(!event || event.target===event.currentTarget || event.type===undefined){
    activeMonthlyGroupKey='';
  }
};

function openEditHospitalMonth(groupKey){
  const group=getOutflowGroups().find(g=>String(g.key)===String(groupKey));
  if(!group || !group.items.length)return;
  activeMonthlyGroupKey=String(group.key);
  const first=group.items[0];
  outflowFinishInProgress=false;
  outflowDraft=group.items.map(item=>({...item}));
  outflowFree=true;
  outflowMedicineCategory='ALL';

  const modal=document.getElementById('outflowModal');
  if(!modal)return;
  const title=document.getElementById('outflowModalTitle');
  const intro=modal.querySelector('.mini-modal > p');
  const finish=modal.querySelector('.outflow-finish-btn span');
  if(title)title.textContent='Edit Medicine Outflow';
  if(intro)intro.textContent='Update this hospital distribution. Add medicines, change quantities or remove items, then save changes.';
  if(finish)finish.textContent='Save changes';

  document.getElementById('outflowDate').value=first.date||todayISO();
  document.getElementById('outflowQuantity').value='';
  document.getElementById('outflowMedicineSearch').value='';
  document.getElementById('outflowHospitalType').value=first.hospitalType||'ALL';
  populateOutflowHospitals();
  // Editing is scoped to the selected hospital-month group. Keep its hospital
  // selected and prevent accidental additions to a different hospital.
  document.querySelectorAll('#outflowHospitalChecks input[type="checkbox"]').forEach(check=>{
    const selected=check.value===first.hospital;
    check.checked=selected;
    check.disabled=true;
  });
  document.querySelectorAll('#outflowModal .outflow-category-chip').forEach(button=>button.classList.toggle('active',button.dataset.category==='ALL'));
  setOutflowFree(true);
  renderOutflowMedicineOptions();
  renderOutflowDraft();
  modal.classList.add('open');
  modal.setAttribute('aria-hidden','false');
  modal.scrollTop=0;
  document.getElementById('outflowMedicineSearch')?.focus({preventScroll:true});
}

function saveEditedHospitalMonthFromOutflow(){
  const group=getOutflowGroups().find(g=>String(g.key)===activeMonthlyGroupKey);
  if(!group)return;
  const proposed=outflowDraft.map(item=>({...item}));
  if(!proposed.length){showNotification('No medicines','Keep at least one medicine in this distribution or use Delete from the distribution list.');return;}
  if(proposed.some(item=>!item.medicine||!Number.isInteger(Number(item.quantity))||Number(item.quantity)<1||!item.date)){
    showNotification('Check medicine details','Every medicine needs a valid name, whole-number quantity and date.');return;
  }

  const original=group.items.map(item=>({...item}));
  const medicines=getMedicines();
  const adjusted=medicines.map(item=>({...item}));
  // Restore the old distribution quantities first, then validate the replacement.
  for(const item of original){
    const medicine=adjusted.find(m=>m.name===item.medicine);
    if(medicine)medicine.stock=Number(medicine.stock||0)+Number(item.quantity||0);
  }
  const requested=new Map();
  for(const item of proposed)requested.set(item.medicine,(requested.get(item.medicine)||0)+Number(item.quantity));
  for(const [name,qty] of requested){
    const medicine=adjusted.find(m=>m.name===name);
    if(!medicine || Number(medicine.stock||0)<qty){
      showNotification('Insufficient stock',`${name} needs ${qty} units, but only ${Number(medicine?.stock||0).toLocaleString()} are available after restoring this distribution.`);
      return;
    }
  }
  for(const [name,qty] of requested){
    const medicine=adjusted.find(m=>m.name===name);
    medicine.stock=Number(medicine.stock||0)-qty;
  }

  const oldMedicinesRaw=localStorage.getItem('districtMedicineMedicines');
  const oldOutflowsRaw=localStorage.getItem('districtMedicineOutflows');
  try{
    const oldIds=new Set(original.map(item=>String(item.id)));
    const remaining=getOutflows().filter(item=>!oldIds.has(String(item.id)));
    const replacement=proposed.map((item,index)=>({
      ...item,
      id:item.id&& !String(item.id).startsWith('edit-') ? item.id : `EDIT-${Date.now()}-${index}-${Math.random().toString(36).slice(2,6)}`,
      batchId:original[0].batchId||group.key,
      distributionId:original[0].distributionId||group.key,
      hospital:original[0].hospital,
      hospitalType:original[0].hospitalType,
      price:0,
      free:true
    }));
    saveMedicines(adjusted);
    saveOutflows([...remaining,...replacement]);
  }catch(error){
    if(oldMedicinesRaw===null)localStorage.removeItem('districtMedicineMedicines');
    else localStorage.setItem('districtMedicineMedicines',oldMedicinesRaw);
    if(oldOutflowsRaw===null)localStorage.removeItem('districtMedicineOutflows');
    else localStorage.setItem('districtMedicineOutflows',oldOutflowsRaw);
    showNotification('Changes not saved',error.message||'Could not save the distribution.');
    return;
  }

  activeMonthlyGroupKey='';
  outflowDraft=[];
  const modal=document.getElementById('outflowModal');
  modal?.classList.remove('open');
  modal?.setAttribute('aria-hidden','true');
  const checks=document.querySelectorAll('#outflowHospitalChecks input[type="checkbox"]');
  checks.forEach(check=>check.disabled=false);
  if(document.getElementById('outflowModalTitle'))document.getElementById('outflowModalTitle').textContent='Add Medicine Outflow';
  const finish=document.querySelector('#outflowModal .outflow-finish-btn span');if(finish)finish.textContent='Finish';
  renderMedicineDirectory();renderOutflowDirectory();updateDashboardData();
  if(typeof renderMonthlyRecords==='function')renderMonthlyRecords();
  showNotification('Distribution updated','The existing hospital-month distribution and current stock have been updated.');
}

finishOutflow = function(){
  if(activeMonthlyGroupKey){saveEditedHospitalMonthFromOutflow();return;}
  _finishOutflowNewMode();
};

// Quantity is directly editable in the current-outflow list while in the editor.
renderOutflowDraft = function(){
  const list=document.getElementById('outflowDraftList');
  const count=document.getElementById('outflowDraftCount');
  if(count)count.textContent=`${outflowDraft.length} item${outflowDraft.length===1?'':'s'}`;
  if(!list)return;
  list.innerHTML=outflowDraft.length?outflowDraft.map((item,index)=>
    `<div class="outflow-draft-row" data-draft-index="${index}">
      <span title="${escapeHtml(item.medicine)}">${escapeHtml(item.medicine)}</span>
      <span>${escapeHtml(item.type||'OTHER')}</span>
      <span><input class="outflow-draft-quantity" aria-label="Quantity for ${escapeHtml(item.medicine)}" type="number" min="1" step="1" value="${Number(item.quantity||1)}" data-index="${index}"></span>
      <span title="${escapeHtml(item.hospital)}">${escapeHtml(item.hospital)}</span>
      <span></span>
      <span><button type="button" class="outflow-draft-remove" onclick="removeOutflowDraft(${index})" title="Remove medicine" aria-label="Remove ${escapeHtml(item.medicine)}">×</button></span>
    </div>`).join(''):
    '<div class="outflow-draft-empty">No medicines added yet. Select a medicine and press Next.</div>';
  list.querySelectorAll('.outflow-draft-quantity').forEach(input=>input.addEventListener('change',()=>{
    const index=Number(input.dataset.index),quantity=Number(input.value);
    if(!Number.isInteger(quantity)||quantity<1){input.value=outflowDraft[index]?.quantity||1;showNotification('Invalid quantity','Enter a whole number greater than zero.');return;}
    if(outflowDraft[index])outflowDraft[index].quantity=quantity;
  }));
};


/* =========================================================
   OUTLFOW QUALITY-OF-LIFE: AUTOSAVE, SELECT-ALL, ENTER KEYS
   Draft checkpoints are local recovery data; stock is changed
   only when Finish/Save Changes is explicitly confirmed.
========================================================= */
(function installOutflowSafetyAndKeyboard(){
  const DRAFT_KEY='districtMedicineOutflowDraftCheckpoint_v1';
  let lastCheckpointAt=0;
  const $=id=>document.getElementById(id);
  function checkpointDraft(showStatus=false){
    const modal=$('outflowModal');
    if(!modal || (!modal.classList.contains('open') && !outflowDraft.length)) return;
    const checks=[...document.querySelectorAll('#outflowHospitalChecks input[type="checkbox"]')].map(c=>({value:c.value,checked:c.checked,disabled:c.disabled,type:c.dataset.type}));
    const data={version:1,savedAt:new Date().toISOString(),draft:outflowDraft.map(x=>({...x})),activeGroupKey:activeMonthlyGroupKey||'',form:{medicine:$('outflowMedicine')?.value||'',search:$('outflowMedicineSearch')?.value||'',quantity:$('outflowQuantity')?.value||'',hospitalType:$('outflowHospitalType')?.value||'ALL',date:$('outflowDate')?.value||todayISO(),checks}};
    try{localStorage.setItem(DRAFT_KEY,JSON.stringify(data));lastCheckpointAt=Date.now();const status=$('outflowAutosaveStatus');if(status&&showStatus)status.textContent='Draft saved just now';}
    catch(error){const status=$('outflowAutosaveStatus');if(status)status.textContent='Autosave unavailable — browser storage is full';console.warn('Outflow draft autosave failed',error);}
  }
  function readCheckpoint(){try{const value=JSON.parse(localStorage.getItem(DRAFT_KEY)||'null');return value&&Array.isArray(value.draft)?value:null;}catch{return null;}}
  function restoreCheckpoint(){
    const saved=readCheckpoint();if(!saved||!saved.draft.length)return false;
    // Never silently replace an active editor or a newly started unsaved draft.
    if(outflowDraft.length)return false;
    outflowDraft=saved.draft.map(x=>({...x}));
    if(saved.activeGroupKey){activeMonthlyGroupKey=saved.activeGroupKey;const title=$('outflowModalTitle');if(title)title.textContent='Edit Medicine Outflow';const finish=$('outflowModal')?.querySelector('.outflow-finish-btn span');if(finish)finish.textContent='Save changes';}
    if($('outflowDate'))$('outflowDate').value=saved.form?.date||todayISO();
    if($('outflowQuantity'))$('outflowQuantity').value=saved.form?.quantity||'';
    if($('outflowMedicineSearch'))$('outflowMedicineSearch').value=saved.form?.search||'';
    if($('outflowHospitalType'))$('outflowHospitalType').value=saved.form?.hospitalType||'ALL';
    populateOutflowHospitals();
    const savedChecks=saved.form?.checks||[];
    document.querySelectorAll('#outflowHospitalChecks input[type="checkbox"]').forEach(c=>{const match=savedChecks.find(x=>x.value===c.value);if(match){c.checked=!!match.checked;c.disabled=!!match.disabled;}});
    if($('outflowMedicine'))$('outflowMedicine').value=saved.form?.medicine||'';
    renderOutflowDraft();renderOutflowMedicineOptions();
    if($('outflowAutosaveStatus'))$('outflowAutosaveStatus').textContent='Recovered autosaved draft from '+new Date(saved.savedAt).toLocaleString();
    showNotification('Draft recovered','Your previous medicine outflow progress has been restored.');
    return true;
  }
  function clearCheckpoint(){try{localStorage.removeItem(DRAFT_KEY);}catch{}}

  // Wrap the final workspace opener so any unfinished checkpoint can be recovered.
  const originalOpen=window.openOutflowModal;
  window.openOutflowModal=function(){
    originalOpen();
    const saved=readCheckpoint();
    if(saved?.draft?.length){restoreCheckpoint();}
    else checkpointDraft(false);
    syncSelectAll();
  };

  // Closing the modal never discards the draft. It checkpoints immediately and
  // hides the modal; reopening restores the same draft. Escape/backdrop included.
  window.closeOutflowModal=function(event){
    if(event && event.target!==event.currentTarget)return;
    checkpointDraft(true);
    const modal=$('outflowModal');if(modal){modal.classList.remove('open');modal.setAttribute('aria-hidden','true');}
  };

  function syncSelectAll(){
    const master=$('outflowSelectAllHospitals');if(!master)return;
    const checks=[...document.querySelectorAll('#outflowHospitalChecks input[type="checkbox"]:not(:disabled)')];
    master.checked=checks.length>0&&checks.every(c=>c.checked);
    master.indeterminate=checks.some(c=>c.checked)&&!master.checked;
  }
  window.toggleAllOutflowHospitals=function(checked){
    document.querySelectorAll('#outflowHospitalChecks input[type="checkbox"]:not(:disabled)').forEach(c=>c.checked=!!checked);
    checkpointDraft(false);
  };
  const basePopulate=window.populateOutflowHospitals;
  window.populateOutflowHospitals=function(){basePopulate();syncSelectAll();};
  document.addEventListener('change',e=>{
    if(e.target.matches('#outflowHospitalChecks input[type="checkbox"]')){syncSelectAll();checkpointDraft(false);}
    if(e.target.closest('#outflowModal') && e.target.matches('input,select')) checkpointDraft(false);
  });
  document.addEventListener('input',e=>{if(e.target.closest('#outflowModal')&&e.target.matches('input,select'))checkpointDraft(false);});

  // Medicine search: Enter selects the only match (or the first exact/prefix
  // match), then moves focus to quantity.
  $('outflowMedicineSearch')?.addEventListener('keydown',e=>{
    if(e.key!=='Enter')return;
    e.preventDefault();
    const box=$('outflowMedicineResults');
    const buttons=[...(box?.querySelectorAll('.medicine-search-result')||[])];
    if(!buttons.length){showNotification('No medicine found','Try another medicine name.');return;}
    const term=$('outflowMedicineSearch').value.trim().toLowerCase();
    const chosen=buttons.find(b=>(b.dataset.name||'').toLowerCase()===term)||buttons[0];
    chosen.click();
    $('outflowQuantity')?.focus();
    checkpointDraft(false);
  });
  // Enter in quantity is equivalent to Next. It validates all fields using the
  // existing addOutflowDraft routine and preserves the selected hospitals.
  $('outflowQuantity')?.addEventListener('keydown',e=>{
    if(e.key!=='Enter')return;
    e.preventDefault();
    const before=outflowDraft.length;
    addOutflowDraft();
    if(outflowDraft.length>before){checkpointDraft(true);$('outflowMedicineSearch')?.focus();}
  });

  // Every 10 seconds, and immediately after edits, persist a recovery snapshot.
  window.setInterval(()=>checkpointDraft(true),10000);
  window.addEventListener('beforeunload',()=>checkpointDraft(false));

  // A successful Finish or edit-save clears the recovery checkpoint.
  const originalFinish=window.finishOutflow;
  window.finishOutflow=function(){
    const wasEditing=!!activeMonthlyGroupKey;
    const countBefore=getOutflows().length;
    originalFinish();
    window.setTimeout(()=>{
      const stillOpen=$('outflowModal')?.classList.contains('open');
      if(!stillOpen && (wasEditing || getOutflows().length>=countBefore)) clearCheckpoint();
    },250);
  };
  const originalSaveEdited=window.saveEditedHospitalMonthFromOutflow;
  if(typeof originalSaveEdited==='function')window.saveEditedHospitalMonthFromOutflow=function(){originalSaveEdited();if(!$('outflowModal')?.classList.contains('open'))clearCheckpoint();};
})();


/* SECURE ADMIN USER CONTROL */
let adminSessionToken = sessionStorage.getItem('districtAdminSession') || '';
function openAdminLogin(){
  const modal=document.getElementById('adminLoginModal'); if(!modal)return;
  document.getElementById('adminLoginError').textContent='';
  document.getElementById('adminPasswordInput').value='';
  modal.classList.add('open'); modal.setAttribute('aria-hidden','false');
  setTimeout(()=>document.getElementById('adminPasswordInput')?.focus(),80);
}
function closeAdminLogin(){const m=document.getElementById('adminLoginModal');if(m){m.classList.remove('open');m.setAttribute('aria-hidden','true');}}
async function adminApi(path, options={}){
  const response=await fetch('/api/state?key='+encodeURIComponent(path),{...options,headers:{'Content-Type':'application/json','Authorization':'Bearer '+adminSessionToken,...(options.headers||{})}});
  const data=await response.json().catch(()=>({}));
  if(!response.ok)throw new Error(data.error||'Administrator request failed.');
  return data;
}
document.getElementById('adminLoginForm')?.addEventListener('submit',async e=>{
  e.preventDefault();const password=document.getElementById('adminPasswordInput').value;
  const error=document.getElementById('adminLoginError');error.textContent='Checking…';
  try{
    const r=await fetch('/api/state?key=admin-login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({password})});
    const data=await r.json().catch(()=>({}));if(!r.ok)throw new Error(data.error||'Admin authentication failed.');
    adminSessionToken=data.token;sessionStorage.setItem('districtAdminSession',adminSessionToken);
    closeAdminLogin();document.getElementById('adminNavItem').style.display='flex';
    document.getElementById('adminAccessBtn').classList.add('is-authenticated');
    openAdminPanel(document.getElementById('adminNavItem'));loadAdminUsers();
    showNotification('Administrator access granted','User control is now available in the sidebar.');
  }catch(err){error.textContent=err.message;}
});
function openAdminPanel(button){
  if(!adminSessionToken){openAdminLogin();return;}
  document.querySelectorAll('.dashboard-section').forEach(s=>s.classList.remove('active'));
  document.getElementById('adminSection')?.classList.add('active');
  document.querySelectorAll('.sidebar .nav-item').forEach(b=>b.classList.remove('active'));
  button?.classList.add('active');
  document.getElementById('dashboardTitle').textContent='Admin User Control';
  document.getElementById('dashboardSubtitle').textContent='Approve registrations and manage authorized accounts.';
  loadAdminUsers();
}
async function loadAdminUsers(){
  const list=document.getElementById('adminUserList'),stats=document.getElementById('adminUserStats');if(!list)return;
  list.innerHTML='<div class="admin-empty">Loading accounts…</div>';
  try{
    const data=await adminApi('admin-users');const users=data.users||[];
    const pending=users.filter(u=>!u.is_approved).length,active=users.filter(u=>u.is_approved&&u.is_active!==false).length;
    stats.innerHTML=`<span><b>${users.length}</b> Total users</span><span><b>${pending}</b> Pending approval</span><span><b>${active}</b> Active users</span>`;
    if(!users.length){list.innerHTML='<div class="admin-empty">No registered users found.</div>';return;}
    list.innerHTML=users.map(u=>{const status=!u.is_approved?'Pending':u.is_active===false?'Deactivated':'Approved';const safeId=String(u.id).replace(/[^a-zA-Z0-9_-]/g,'');return `<article class="admin-user-row"><div class="admin-user-avatar">${escapeHtml((u.name||u.username||'U').charAt(0).toUpperCase())}</div><div class="admin-user-details"><strong>${escapeHtml(u.name||'Unnamed user')}</strong><small>@${escapeHtml(u.username||'no-username')}</small></div><span class="admin-status ${!u.is_approved?'pending':u.is_active===false?'inactive':'approved'}">${status}</span><div class="admin-user-actions">${!u.is_approved?`<button class="admin-approve" onclick="changeAdminUser('${safeId}',{is_approved:true,is_active:true})">Approve</button>`:''}${u.is_approved&&u.is_active!==false?`<button class="admin-deactivate" onclick="changeAdminUser('${safeId}',{is_active:false})">Deactivate</button>`:''}${u.is_approved&&u.is_active===false?`<button class="admin-approve" onclick="changeAdminUser('${safeId}',{is_active:true})">Activate</button>`:''}<button class="admin-delete" onclick="deleteAdminUser('${safeId}')">Delete</button></div></article>`}).join('');
  }catch(err){list.innerHTML=`<div class="admin-empty admin-error">${escapeHtml(err.message)}<br><small>Check admin API deployment and database migration.</small></div>`;}
}
async function changeAdminUser(id,changes){try{await adminApi('admin-users',{method:'PATCH',body:JSON.stringify({id,changes})});showNotification('User updated','Account access settings have been saved.');await loadAdminUsers();}catch(e){showNotification('Update failed',e.message);}}
async function deleteAdminUser(id){if(!confirm('Permanently delete this user account? This cannot be undone.'))return;try{await adminApi('admin-users',{method:'DELETE',body:JSON.stringify({id})});showNotification('User deleted','The account has been removed.');await loadAdminUsers();}catch(e){showNotification('Delete failed',e.message);}}
function exitAdminMode(){adminSessionToken='';sessionStorage.removeItem('districtAdminSession');const nav=document.getElementById('adminNavItem');if(nav)nav.style.display='none';document.getElementById('adminAccessBtn')?.classList.remove('is-authenticated');}

document.addEventListener('DOMContentLoaded',()=>{
  if(adminSessionToken){
    const nav=document.getElementById('adminNavItem');if(nav)nav.style.display='flex';
    document.getElementById('adminAccessBtn')?.classList.add('is-authenticated');
  }
});
