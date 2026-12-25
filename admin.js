let admins = JSON.parse(localStorage.getItem("carepointAdmins")) || [];

function showAdmins() {
    let table = document.getElementById("adminTable");

    table.innerHTML = "";

    admins.forEach((admin, index) => {
        table.innerHTML += `
            <tr>
                <td>${admin.name}</td>
                <td>${admin.email}</td>
                <td>
                    <button onclick="deleteAdmin(${index})">Delete</button>
                </td>
            </tr>
        `;
    });
}

document.getElementById("adminForm").addEventListener("submit", function(event) {
    event.preventDefault();

    let name = document.getElementById("adminName").value;
    let email = document.getElementById("adminEmail").value;
    let password = document.getElementById("adminPassword").value;

    let admin = {
        name: name,
        email: email,
        password: password
    };

    admins.push(admin);

    localStorage.setItem("carepointAdmins", JSON.stringify(admins));

    alert("Admin Added Successfully!");

    document.getElementById("adminForm").reset();

    showAdmins();
});

function deleteAdmin(index) {
    admins.splice(index, 1);

    localStorage.setItem("carepointAdmins", JSON.stringify(admins));

    showAdmins();
}

showAdmins();