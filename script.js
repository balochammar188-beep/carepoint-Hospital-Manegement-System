// ================= STORAGE =================

function getCarePointData(key) {
    try {
        const data = JSON.parse(localStorage.getItem(key) || "[]");
        return Array.isArray(data) ? data : [];
    } catch (error) {
        return [];
    }
}

function saveCarePointData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}


// ================= PATIENT MANAGEMENT =================

let patients = getCarePointData("carepointPatients");

function addPatient() {

    const name = document.getElementById("patientName").value.trim();
    const age = document.getElementById("patientAge").value;
    const disease = document.getElementById("patientDisease").value.trim();

    if (!name || !age || !disease) {
        alert("Please fill all fields!");
        return;
    }

    const patient = {
        name: name,
        age: age,
        disease: disease,
        createdAt: new Date().toISOString()
    };

    patients.push(patient);

    saveCarePointData("carepointPatients", patients);

    document.getElementById("patientName").value = "";
    document.getElementById("patientAge").value = "";
    document.getElementById("patientDisease").value = "";

    showPatients();
    updateDashboard();
    updatePatientChart();
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function showPatients() {

    const table = document.getElementById("patientTable");

    if (!table) return;

    patients = getCarePointData("carepointPatients");

    const searchBox = document.getElementById("searchPatient");
    const search = searchBox ? searchBox.value.toLowerCase() : "";

    table.innerHTML = "";

    patients.forEach((patient, index) => {

        const name = String(patient.name || "");
        const disease = String(patient.disease || "");

        if (
            name.toLowerCase().includes(search) ||
            disease.toLowerCase().includes(search)
        ) {

            table.innerHTML += `
                <tr>
                    <td>${escapeHTML(name)}</td>
                    <td>${escapeHTML(patient.age)}</td>
                    <td>${escapeHTML(disease)}</td>
                    <td>
                        <button onclick="editPatient(${index})">Edit</button>
                        <button onclick="deletePatient(${index})">Delete</button>
                    </td>
                </tr>
            `;
        }
    });

    const total = document.getElementById("totalPatients");
    const newTotal = document.getElementById("newPatients");

    if (total) total.innerText = patients.length;
    if (newTotal) newTotal.innerText = patients.length;
}

function editPatient(index) {

    const patient = patients[index];
    if (!patient) return;

    const newName = prompt("Enter new patient name:", patient.name);
    if (newName === null) return;

    const newAge = prompt("Enter new patient age:", patient.age);
    if (newAge === null) return;

    const newDisease = prompt("Enter new disease:", patient.disease);
    if (newDisease === null) return;

    if (!newName.trim() || !newAge.trim() || !newDisease.trim()) {
        alert("Please fill all fields!");
        return;
    }

    patient.name = newName.trim();
    patient.age = newAge.trim();
    patient.disease = newDisease.trim();

    saveCarePointData("carepointPatients", patients);

    showPatients();
    updateDashboard();
    updatePatientChart();

    alert("Patient Updated Successfully!");
}

function deletePatient(index) {

    if (!confirm("Delete this patient?")) return;

    patients.splice(index, 1);

    saveCarePointData("carepointPatients", patients);

    showPatients();
    updateDashboard();
    updatePatientChart();
}


// ================= DASHBOARD COUNTS =================

function updateDashboard() {

    patients = getCarePointData("carepointPatients");

    const doctors = getCarePointData("carepointDoctors");
    const appointments = getCarePointData("carepointAppointments");
    const transactions = getCarePointData("carepointTransactions");

    const patientCount = document.getElementById("dashboardPatients");
    const doctorCount = document.getElementById("dashboardDoctors");
    const appointmentCount = document.getElementById("dashboardAppointments");
    const transactionCount = document.getElementById("dashboardTransactions");

    if (patientCount) patientCount.innerText = patients.length;
    if (doctorCount) doctorCount.innerText = doctors.length;
    if (appointmentCount) appointmentCount.innerText = appointments.length;
    if (transactionCount) transactionCount.innerText = transactions.length;
}


// ================= MONTHLY PATIENT REPORT =================

let patientChartInstance = null;

function updatePatientChart() {

    const canvas = document.getElementById("patientChart");

    if (!canvas || typeof Chart === "undefined") return;

    patients = getCarePointData("carepointPatients");

    const months = [];
    const counts = [];

    const currentDate = new Date();

    for (let i = 5; i >= 0; i--) {

        const date = new Date(
            currentDate.getFullYear(),
            currentDate.getMonth() - i,
            1
        );

        const month = date.getMonth();
        const year = date.getFullYear();

        months.push(
            date.toLocaleString("en-US", { month: "long" })
        );

        const count = patients.filter(patient => {

            if (!patient.createdAt) return false;

            const patientDate = new Date(patient.createdAt);

            return (
                !isNaN(patientDate.getTime()) &&
                patientDate.getMonth() === month &&
                patientDate.getFullYear() === year
            );

        }).length;

        counts.push(count);
    }

    if (patientChartInstance) {
        patientChartInstance.destroy();
    }

    patientChartInstance = new Chart(canvas, {
        type: "bar",

        data: {
            labels: months,

            datasets: [{
                label: "Monthly Patients",
                data: counts,
                backgroundColor: "#3498db"
            }]
        },

        options: {
            responsive: true,

            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        precision: 0
                    }
                }
            }
        }
    });
}


// ================= PAYMENT METHODS REPORT =================

let paymentChartInstance = null;

function updatePaymentChart() {

    const canvas = document.getElementById("paymentChart");

    if (!canvas || typeof Chart === "undefined") return;

    const transactions = getCarePointData("carepointTransactions");

    let cash = 0;
    let card = 0;
    let online = 0;

    transactions.forEach(item => {

        if (item.method === "Cash") cash++;
        if (item.method === "Card") card++;
        if (item.method === "Online") online++;

    });

    if (paymentChartInstance) {
        paymentChartInstance.destroy();
    }

    paymentChartInstance = new Chart(canvas, {

        type: "doughnut",

        data: {
            labels: ["Cash", "Card", "Online"],

            datasets: [{
                label: "Payment Methods",
                data: [cash, card, online],
                backgroundColor: [
                    "#3498db",
                    "#2ecc71",
                    "#f1c40f"
                ]
            }]
        },

        options: {
            responsive: true
        }

    });
}


// ================= INITIALIZE DASHBOARD =================

document.addEventListener("DOMContentLoaded", function() {

    showPatients();

    updateDashboard();

    updatePatientChart();

    updatePaymentChart();

});
// ================= DOCTOR MANAGEMENT =================

let doctors = JSON.parse(localStorage.getItem("carepointDoctors")) || [];

function addDoctor() {
    let name = document.getElementById("doctorName").value.trim();
    let specialty = document.getElementById("doctorSpecialty").value.trim();
    let phone = document.getElementById("doctorPhone").value.trim();
    let email = document.getElementById("doctorEmail").value.trim();

    if (!name || !specialty || !phone || !email) {
        alert("Please fill all fields!");
        return;
    }

    let doctor = {
        name: name,
        specialty: specialty,
        phone: phone,
        email: email
    };

    doctors.push(doctor);

    localStorage.setItem("carepointDoctors", JSON.stringify(doctors));

    document.getElementById("doctorName").value = "";
    document.getElementById("doctorSpecialty").value = "";
    document.getElementById("doctorPhone").value = "";
    document.getElementById("doctorEmail").value = "";

    showDoctors();
}

function showDoctors() {
    let table = document.getElementById("doctorTable");
    if (!table) return;

    let search = document.getElementById("searchDoctor").value.toLowerCase();

    table.innerHTML = "";

    doctors.forEach((doctor, index) => {
        if (
            doctor.name.toLowerCase().includes(search) ||
            doctor.specialty.toLowerCase().includes(search)
        ) {
            table.innerHTML += `
                <tr>
                    <td>${doctor.name}</td>
                    <td>${doctor.specialty}</td>
                    <td>${doctor.phone}</td>
                    <td>${doctor.email}</td>
                    <td>
                        <button onclick="editDoctor(${index})">Edit</button>
                        <button onclick="deleteDoctor(${index})">Delete</button>
                    </td>
                </tr>
            `;
        }
    });

    document.getElementById("totalDoctors").innerText = doctors.length;
    document.getElementById("newDoctors").innerText = doctors.length;
}

function editDoctor(index) {
    let doctor = doctors[index];

    let name = prompt("Enter Doctor Name:", doctor.name);
    if (name === null) return;

    let specialty = prompt("Enter Specialization:", doctor.specialty);
    if (specialty === null) return;

    let phone = prompt("Enter Phone:", doctor.phone);
    if (phone === null) return;

    let email = prompt("Enter Email:", doctor.email);
    if (email === null) return;

    doctors[index] = { name, specialty, phone, email };

    localStorage.setItem("carepointDoctors", JSON.stringify(doctors));
    showDoctors();
}

function deleteDoctor(index) {
    if (confirm("Are you sure you want to delete this doctor?")) {
        doctors.splice(index, 1);
        localStorage.setItem("carepointDoctors", JSON.stringify(doctors));
        showDoctors();
    }
}

showDoctors();

// ================ APPOINTMENT MANAGEMENT ================

let appointments = JSON.parse(localStorage.getItem("carepointAppointments")) || [];

function addAppointment() {
    let patient = document.getElementById("appointmentPatient").value.trim();
    let doctor = document.getElementById("appointmentDoctor").value.trim();
    let date = document.getElementById("appointmentDate").value;
    let time = document.getElementById("appointmentTime").value;
    let status = document.getElementById("appointmentStatus").value;

    if (!patient || !doctor || !date || !time) {
        alert("Please fill all fields!");
        return;
    }

    let appointment = {
        patient: patient,
        doctor: doctor,
        date: date,
        time: time,
        status: status
    };

    appointments.push(appointment);

    localStorage.setItem("carepointAppointments", JSON.stringify(appointments));

    document.getElementById("appointmentPatient").value = "";
    document.getElementById("appointmentDoctor").value = "";
    document.getElementById("appointmentDate").value = "";
    document.getElementById("appointmentTime").value = "";

    showAppointments();
}

function showAppointments() {
    let table = document.getElementById("appointmentTable");
    if (!table) return;

    let search = document.getElementById("searchAppointment").value.toLowerCase();

    table.innerHTML = "";

    appointments.forEach((appointment, index) => {
        if (
            appointment.patient.toLowerCase().includes(search) ||
            appointment.doctor.toLowerCase().includes(search)
        ) {
            table.innerHTML += `
                <tr>
                    <td>${appointment.patient}</td>
                    <td>${appointment.doctor}</td>
                    <td>${appointment.date}</td>
                    <td>${appointment.time}</td>
                    <td>${appointment.status}</td>
                    <td>
                        <button onclick="deleteAppointment(${index})">Delete</button>
                    </td>
                </tr>
            `;
        }
    });

    document.getElementById("totalAppointments").innerText = appointments.length;
    document.getElementById("newAppointments").innerText = appointments.length;
}

function deleteAppointment(index) {
    if (confirm("Delete this appointment?")) {
        appointments.splice(index, 1);
        localStorage.setItem("carepointAppointments", JSON.stringify(appointments));
        showAppointments();
    }
}

showAppointments();

// ================ BED MANAGEMENT ================

let beds = JSON.parse(localStorage.getItem("carepointBeds")) || [];

function addBed() {
    let number = document.getElementById("bedNumber").value.trim();
    let type = document.getElementById("bedType").value;
    let status = document.getElementById("bedStatus").value;
    let patient = document.getElementById("bedPatient").value.trim();

    if (!number || !type) {
        alert("Please enter Bed Number and Room Type!");
        return;
    }

    if (status === "Occupied" && !patient) {
        alert("Please enter Patient Name!");
        return;
    }

    if (beds.some(bed => bed.number.toLowerCase() === number.toLowerCase())) {
        alert("This Bed Number already exists!");
        return;
    }

    beds.push({
        number: number,
        type: type,
        status: status,
        patient: patient
    });

    localStorage.setItem("carepointBeds", JSON.stringify(beds));

    document.getElementById("bedNumber").value = "";
    document.getElementById("bedType").value = "";
    document.getElementById("bedStatus").value = "Available";
    document.getElementById("bedPatient").value = "";

    showBeds();
}

function showBeds() {
    let table = document.getElementById("bedTable");
    if (!table) return;

    let search = document.getElementById("searchBed").value.toLowerCase();

    table.innerHTML = "";

    beds.forEach((bed, index) => {
        if (
            bed.number.toLowerCase().includes(search) ||
            bed.type.toLowerCase().includes(search) ||
            bed.status.toLowerCase().includes(search)
        ) {
            table.innerHTML += `
                <tr>
                    <td>${bed.number}</td>
                    <td>${bed.type}</td>
                    <td>${bed.status}</td>
                    <td>${bed.patient || "-"}</td>
                    <td>
                        <button onclick="deleteBed(${index})">Delete</button>
                    </td>
                </tr>
            `;
        }
    });

    document.getElementById("totalBeds").innerText = beds.length;
    document.getElementById("availableBeds").innerText =
        beds.filter(bed => bed.status === "Available").length;
    document.getElementById("occupiedBeds").innerText =
        beds.filter(bed => bed.status === "Occupied").length;
}

function deleteBed(index) {
    if (confirm("Delete this bed?")) {
        beds.splice(index, 1);
        localStorage.setItem("carepointBeds", JSON.stringify(beds));
        showBeds();
    }
}

showBeds();

// ================ LAB REPORT MANAGEMENT ================

let reports = JSON.parse(localStorage.getItem("carepointReports")) || [];

function addReport() {
    let patient = document.getElementById("reportPatient").value.trim();
    let test = document.getElementById("reportTest").value.trim();
    let date = document.getElementById("reportDate").value;
    let status = document.getElementById("reportStatus").value;

    if (!patient || !test || !date) {
        alert("Please fill all fields!");
        return;
    }

    let report = {
        patient: patient,
        test: test,
        date: date,
        status: status
    };

    reports.push(report);

    localStorage.setItem("carepointReports", JSON.stringify(reports));

    document.getElementById("reportPatient").value = "";
    document.getElementById("reportTest").value = "";
    document.getElementById("reportDate").value = "";
    document.getElementById("reportStatus").value = "Pending";

    showReports();
}

function showReports() {
    let table = document.getElementById("reportTable");
    if (!table) return;

    let search = document.getElementById("searchReport").value.toLowerCase();

    table.innerHTML = "";

    reports.forEach((report, index) => {
        if (
            report.patient.toLowerCase().includes(search) ||
            report.test.toLowerCase().includes(search)
        ) {
            table.innerHTML += `
                <tr>
                    <td>${report.patient}</td>
                    <td>${report.test}</td>
                    <td>${report.date}</td>
                    <td>${report.status}</td>
                    <td>
                        <button onclick="deleteReport(${index})">Delete</button>
                    </td>
                </tr>
            `;
        }
    });

    document.getElementById("totalReports").innerText = reports.length;
    document.getElementById("pendingReports").innerText =
        reports.filter(report => report.status === "Pending").length;
    document.getElementById("completedReports").innerText =
        reports.filter(report => report.status === "Completed").length;
}

function deleteReport(index) {
    if (confirm("Delete this report?")) {
        reports.splice(index, 1);
        localStorage.setItem("carepointReports", JSON.stringify(reports));
        showReports();
    }
}

showReports();

// ================ TRANSACTION MANAGEMENT ================

let transactions = JSON.parse(localStorage.getItem("carepointTransactions")) || [];

function addTransaction() {
    let patient = document.getElementById("transactionPatient").value.trim();
    let amount = Number(document.getElementById("transactionAmount").value);
    let method = document.getElementById("transactionMethod").value;
    let status = document.getElementById("transactionStatus").value;
    let date = document.getElementById("transactionDate").value;

    if (!patient || !amount || amount <= 0 || !method || !date) {
        alert("Please fill all fields correctly!");
        return;
    }

    let transaction = {
        patient: patient,
        amount: amount,
        method: method,
        status: status,
        date: date
    };

    transactions.push(transaction);

    localStorage.setItem("carepointTransactions", JSON.stringify(transactions));

    document.getElementById("transactionPatient").value = "";
    document.getElementById("transactionAmount").value = "";
    document.getElementById("transactionMethod").value = "";
    document.getElementById("transactionStatus").value = "Paid";
    document.getElementById("transactionDate").value = "";

    showTransactions();
}

function showTransactions() {
    let table = document.getElementById("transactionTable");
    if (!table) return;

    let search = document.getElementById("searchTransaction").value.toLowerCase();

    table.innerHTML = "";

    transactions.forEach((transaction, index) => {
        if (transaction.patient.toLowerCase().includes(search)) {
            table.innerHTML += `
                <tr>
                    <td>${transaction.patient}</td>
                    <td>Rs. ${transaction.amount}</td>
                    <td>${transaction.method}</td>
                    <td>${transaction.status}</td>
                    <td>${transaction.date}</td>
                    <td>
                        <button onclick="deleteTransaction(${index})">Delete</button>
                    </td>
                </tr>
            `;
        }
    });

    let totalAmount = transactions.reduce((sum, t) => {
        return sum + Number(t.amount);
    }, 0);

    document.getElementById("totalTransactions").innerText = transactions.length;
    document.getElementById("totalAmount").innerText = "Rs. " + totalAmount;
    document.getElementById("pendingPayments").innerText =
        transactions.filter(t => t.status === "Pending").length;
}

function deleteTransaction(index) {
    if (confirm("Delete this transaction?")) {
        transactions.splice(index, 1);
        localStorage.setItem("carepointTransactions", JSON.stringify(transactions));
        showTransactions();
    }
}

showTransactions();

// ===== ADMIN MANAGEMENT =====

let admins = JSON.parse(localStorage.getItem("carepointAdmins")) || [];

function showAdmins() {
    let table = document.getElementById("adminTable");

    if (!table) return;

    table.innerHTML = "";

    admins.forEach((admin, index) => {
        table.innerHTML += `
            <tr>
                <td>${admin.name}</td>
                <td>${admin.email}</td>
                <td>${admin.role}</td>
                <td>
                    <button onclick="deleteAdmin(${index})">
                        Delete
                    </button>
                </td>
            </tr>
        `;
    });
}

function addAdmin(event) {
    event.preventDefault();

    let name = document.getElementById("adminName").value.trim();
    let email = document.getElementById("adminEmail").value.trim();
    let password = document.getElementById("adminPassword").value;
    let role = document.getElementById("adminRole").value;

    if (!name || !email || !password) {
        alert("Please fill all fields!");
        return;
    }

    admins.push({
        name: name,
        email: email,
        password: password,
        role: role
    });

    localStorage.setItem("carepointAdmins", JSON.stringify(admins));

    document.getElementById("adminForm").reset();

    showAdmins();

    alert("Admin added successfully!");
}

function deleteAdmin(index) {
    if (confirm("Are you sure you want to delete this admin?")) {
        admins.splice(index, 1);

        localStorage.setItem("carepointAdmins", JSON.stringify(admins));

        showAdmins();
    }
}

let adminForm = document.getElementById("adminForm");

if (adminForm) {
    adminForm.addEventListener("submit", addAdmin);
    showAdmins();
}

// ===== MODERN PROFILE SYSTEM =====

window.openProfile = function() {
    let profile = document.getElementById("profileModal");

    if (profile) {
        let adminName = localStorage.getItem("carepointAdminName") || "3 Idiots";

        document.getElementById("profileDisplayName").textContent = adminName;

        profile.hidden = false;
    }
};

window.closeProfile = function() {
    let profile = document.getElementById("profileModal");

    if (profile) {
        profile.hidden = true;
    }
};

// Update profile name automatically
document.addEventListener("DOMContentLoaded", function() {
    let name = localStorage.getItem("carepointAdminName") || "3 Idiots";

    let displayName = document.getElementById("profileDisplayName");

    if (displayName) {
        displayName.textContent = name;
    }
});
// ===== ADMIN PROFILE PICTURE SYSTEM =====

function openProfile() {
    const modal = document.getElementById("profileModal");

    if (modal) {
        modal.hidden = false;
    }

    const savedName = localStorage.getItem("carepointAdminName") || "3 Idiots";
    const nameDisplay = document.getElementById("profileDisplayName");

    if (nameDisplay) {
        nameDisplay.textContent = savedName;
    }

    const savedImage = localStorage.getItem("carepointAdminPicture");
    const imageDisplay = document.getElementById("adminProfileImage");

    if (savedImage && imageDisplay) {
        imageDisplay.src = savedImage;
    }
}

function closeProfile() {
    const modal = document.getElementById("profileModal");

    if (modal) {
        modal.hidden = true;
    }
}

function uploadAdminPicture(event) {
    const file = event.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
        alert("Please select an image file!");
        return;
    }

    if (file.size > 2 * 1024 * 1024) {
        alert("Please select an image smaller than 2 MB!");
        return;
    }

    const reader = new FileReader();

    reader.onload = function () {
        localStorage.setItem("carepointAdminPicture", reader.result);

        const imageDisplay = document.getElementById("adminProfileImage");

        if (imageDisplay) {
            imageDisplay.src = reader.result;
        }

        alert("Profile picture saved successfully!");
    };

    reader.readAsDataURL(file);
}

// Load saved profile picture
document.addEventListener("DOMContentLoaded", function () {
    const savedImage = localStorage.getItem("carepointAdminPicture");
    const imageDisplay = document.getElementById("adminProfileImage");

    if (savedImage && imageDisplay) {
        imageDisplay.src = savedImage;
    }
});
// Firebase Connection
const firebaseConfig = {
  apiKey: "AIzaSyDmaayM01p6PwnKoqvjbWIEYb_rSSElEhg",
  authDomain: "carepoint-hospital-bf729.firebaseapp.com",
  projectId: "carepoint-hospital-bf729",
  storageBucket: "carepoint-hospital-bf729.firebasestorage.app",
  messagingSenderId: "1013327666165",
  appId: "1:1013327666165:web:f5aa879b138dd0fbe21ebc"
};

if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

const db = firebase.firestore();
// Firebase Authentication
const auth = firebase.auth();

auth.onAuthStateChanged(function(user) {
    const currentPage = window.location.pathname;

    if (!user && !currentPage.endsWith("login.html")) {
        window.location.href = "login.html";
    }

    if (user && currentPage.endsWith("login.html")) {
        window.location.href = "index.html";
    }
});






