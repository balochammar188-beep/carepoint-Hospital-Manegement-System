// ================= PATIENT MANAGEMENT =================

let patients = JSON.parse(localStorage.getItem("carepointPatients")) || [];

function addPatient() {
    let name = document.getElementById("patientName").value.trim();
    let age = document.getElementById("patientAge").value;
    let disease = document.getElementById("patientDisease").value.trim();

    if (name === "" || age === "" || disease === "") {
        alert("Please fill all fields!");
        return;
    }

    let patient = {
        name: name,
        age: age,
        disease: disease
    };

    patients.push(patient);

    localStorage.setItem("carepointPatients", JSON.stringify(patients));

    document.getElementById("patientName").value = "";
    document.getElementById("patientAge").value = "";
    document.getElementById("patientDisease").value = "";

    showPatients();
}

function showPatients() {
    let table = document.getElementById("patientTable");

    if (!table) return;

    let searchBox = document.getElementById("searchPatient");
    let search = searchBox ? searchBox.value.toLowerCase() : "";

    table.innerHTML = "";

    patients.forEach((patient, index) => {
        if (
            patient.name.toLowerCase().includes(search) ||
            patient.disease.toLowerCase().includes(search)
        ) {
            table.innerHTML += `
                <tr>
                    <td>${patient.name}</td>
                    <td>${patient.age}</td>
                    <td>${patient.disease}</td>
                    <td>
                        <button onclick="editPatient(${index})">Edit</button>
                        <button onclick="deletePatient(${index})">Delete</button>
                    </td>
                </tr>
            `;
        }
    });

    let total = document.getElementById("totalPatients");
    let newTotal = document.getElementById("newPatients");

    if (total) total.innerText = patients.length;
    if (newTotal) newTotal.innerText = patients.length;
}

function editPatient(index) {
    let newName = prompt("Enter new patient name:", patients[index].name);
    if (newName === null) return;

    let newAge = prompt("Enter new patient age:", patients[index].age);
    if (newAge === null) return;

    let newDisease = prompt("Enter new disease:", patients[index].disease);
    if (newDisease === null) return;

    if (
        newName.trim() === "" ||
        newAge.trim() === "" ||
        newDisease.trim() === ""
    ) {
        alert("Please fill all fields!");
        return;
    }

    patients[index].name = newName.trim();
    patients[index].age = newAge.trim();
    patients[index].disease = newDisease.trim();

    localStorage.setItem("carepointPatients", JSON.stringify(patients));

    showPatients();

    alert("Patient Updated Successfully!");
}

function deletePatient(index) {
    patients.splice(index, 1);

    localStorage.setItem("carepointPatients", JSON.stringify(patients));

    showPatients();
}

// ================= DASHBOARD COUNTS =================

let dashboardPatients = JSON.parse(localStorage.getItem("carepointPatients")) || [];
let patientCount = document.getElementById("dashboardPatients");

if (patientCount) {
    patientCount.innerText = dashboardPatients.length;
}

let dashboardDoctors = JSON.parse(localStorage.getItem("carepointDoctors")) || [];
let doctorCount = document.getElementById("dashboardDoctors");

if (doctorCount) {
    doctorCount.innerText = dashboardDoctors.length;
}

let dashboardAppointments = JSON.parse(localStorage.getItem("carepointAppointments")) || [];
let appointmentCount = document.getElementById("dashboardAppointments");

if (appointmentCount) {
    appointmentCount.innerText = dashboardAppointments.length;
}

let dashboardTransactions = JSON.parse(localStorage.getItem("carepointTransactions")) || [];
let transactionCount = document.getElementById("dashboardTransactions");

if (transactionCount) {
    transactionCount.innerText = dashboardTransactions.length;
}

// ================= MONTHLY PATIENTS CHART =================

let chartCanvas = document.getElementById("patientChart");

if (chartCanvas && typeof Chart !== "undefined") {
    new Chart(chartCanvas, {
        type: "bar",
        data: {
            labels: [
                "January",
                "February",
                "March",
                "April",
                "May",
                "June"
            ],
            datasets: [{
                label: "Monthly Patients",
                data: [12, 19, 8, 15, 22, 25],
                backgroundColor: "#3498db"
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}

// ================= PAYMENT METHODS CHART =================

(function () {
    let paymentCanvas = document.getElementById("paymentChart");

    if (!paymentCanvas || typeof Chart === "undefined") {
        return;
    }

    let transactions = JSON.parse(
        localStorage.getItem("carepointTransactions")
    ) || [];

    let cash = 0;
    let card = 0;
    let online = 0;

    transactions.forEach(function (item) {
        if (item.method === "Cash") cash++;
        if (item.method === "Card") card++;
        if (item.method === "Online") online++;
    });

    new Chart(paymentCanvas, {
        type: "doughnut",
        data: {
            labels: ["Cash", "Card", "Online"],
            datasets: [{
                data: [cash, card, online],
                backgroundColor: ["#3498db", "#2ecc71", "#f1c40f"]
            }]
        },
        options: {
            responsive: true
        }
    });
})();

// Load patient records when the patient page opens
showPatients();