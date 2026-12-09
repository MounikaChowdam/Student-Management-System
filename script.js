
// COLLEGE MANAGEMENT SYSTEM

const modules = {
    "Students": [
        ["Student ID", "text"],
        ["Student Name", "text"],
        ["Email", "email"],
        ["Phone", "tel"],
        ["Gender", "select", ["Male", "Female", "Other"]],
        ["Department", "text"],
        ["Academic Year", "select", ["1st Year", "2nd Year", "3rd Year", "4th Year"]],
        ["Address", "textarea"]
    ],

    "Teachers": [
        ["Teacher ID", "text"],
        ["Teacher Name", "text"],
        ["Email", "email"],
        ["Phone", "tel"],
        ["Department", "text"],
        ["Qualification", "text"],
        ["Salary", "number"]
    ],

    "Parents": [
        ["Parent ID", "text"],
        ["Parent Name", "text"],
        ["Student ID", "text"],
        ["Phone", "tel"],
        ["Email", "email"],
        ["Occupation", "text"]
    ],

    "Academics": [
        ["Course ID", "text"],
        ["Course Name", "text"],
        ["Department", "text"],
        ["Semester", "text"],
        ["Academic Year", "text"],
        ["Class Teacher", "text"]
    ],

    "Attendance": [
        ["Student ID", "text"],
        ["Student Name", "text"],
        ["Date", "date"],
        ["Department", "text"],
        ["Status", "select", ["Present", "Absent", "Late"]]
    ],

    "Examinations": [
        ["Exam ID", "text"],
        ["Student ID", "text"],
        ["Subject", "text"],
        ["Exam Date", "date"],
        ["Total Marks", "number"],
        ["Obtained Marks", "number"],
        ["Result", "select", ["Pass", "Fail"]]
    ],

    "Assignments": [
        ["Assignment ID", "text"],
        ["Assignment Title", "text"],
        ["Subject", "text"],
        ["Department", "text"],
        ["Due Date", "date"],
        ["Status", "select", ["Pending", "Submitted", "Completed"]]
    ],

    "Fees & Payments": [
        ["Receipt ID", "text"],
        ["Student ID", "text"],
        ["Student Name", "text"],
        ["Fee Type", "text"],
        ["Amount", "number"],
        ["Payment Date", "date"],
        ["Payment Status", "select", ["Paid", "Pending"]]
    ],

    "Timetable": [
        ["Class", "text"],
        ["Subject", "text"],
        ["Teacher", "text"],
        ["Day", "select", ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]],
        ["Start Time", "time"],
        ["End Time", "time"],
        ["Room Number", "text"]
    ],

    "Library": [
        ["Book ID", "text"],
        ["Book Name", "text"],
        ["Author", "text"],
        ["Category", "text"],
        ["Student ID", "text"],
        ["Issue Date", "date"],
        ["Return Date", "date"]
    ],

    "Transport": [
        ["Vehicle ID", "text"],
        ["Bus Number", "text"],
        ["Driver Name", "text"],
        ["Driver Phone", "tel"],
        ["Route", "text"],
        ["Capacity", "number"]
    ],

    "Hostel": [
        ["Room Number", "text"],
        ["Student ID", "text"],
        ["Student Name", "text"],
        ["Hostel Name", "text"],
        ["Room Type", "select", ["Single", "Double", "Shared"]],
        ["Joining Date", "date"]
    ],

    "Reports": [
        ["Report ID", "text"],
        ["Report Title", "text"],
        ["Department", "text"],
        ["Report Date", "date"],
        ["Description", "textarea"]
    ]
};

let currentModule = "Dashboard";
let editIndex = null;
let activities = JSON.parse(
    localStorage.getItem("collegeActivities") || "[]"
);

function getRecords(module) {
    return JSON.parse(
        localStorage.getItem("college_" + module) || "[]"
    );
}

function saveRecords(module, records) {
    localStorage.setItem(
        "college_" + module,
        JSON.stringify(records)
    );
}

function logActivity(message) {
    activities.unshift({
        message: message,
        time: new Date().toLocaleString()
    });

    activities = activities.slice(0, 8);

    localStorage.setItem(
        "collegeActivities",
        JSON.stringify(activities)
    );

    showActivities();
}

// NAVIGATION

document.getElementById("navigation").addEventListener("click", event => {
    const button = event.target.closest(".nav");

    if (!button) return;

    openModule(button.dataset.page);
});

document.querySelectorAll("[data-quick]").forEach(button => {
    button.addEventListener("click", () => {
        openModule(button.dataset.quick);
        showForm();
    });
});

function openModule(module) {
    currentModule = module;
    editIndex = null;

    document.querySelectorAll(".nav").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.page === module
        );
    });

    document.getElementById("pageTitle").textContent = module;

    document.getElementById("pageSubtitle").textContent =
        module === "Dashboard"
        ? "Welcome to your college management portal."
        : "Manage your " + module.toLowerCase() + " records.";

    document.getElementById("dashboardPage").hidden =
        module !== "Dashboard";

    document.getElementById("modulePage").hidden =
        module === "Dashboard";

    if (module === "Settings") {
        showSettings();
        return;
    }

    if (module === "Reports") {
        showReportPage();
        return;
    }

    if (modules[module]) {
        document.getElementById("moduleTitle").textContent = module;
        document.getElementById("addButton").hidden = false;
        document.getElementById("formArea").hidden = true;
        document.getElementById("searchInput").value = "";

        buildTable();
    }

    if (module === "Dashboard") {
        updateDashboard();
        drawChart();
    }
}

// CREATE FORM

document.getElementById("addButton").addEventListener("click", showForm);

function showForm() {
    if (!modules[currentModule]) return;

    editIndex = null;

    document.getElementById("recordForm").reset();

    document.getElementById("formHeading").textContent =
        "Add New " + currentModule + " Record";

    document.getElementById("saveButton").textContent = "Save Record";

    document.getElementById("formArea").hidden = false;

    const fields = document.getElementById("formFields");
    fields.innerHTML = "";

    modules[currentModule].forEach((field, index) => {
        const [label, type, options] = field;

        const wrapper = document.createElement("div");
        wrapper.className = "field";

        const lab = document.createElement("label");
        lab.textContent = label;
        lab.htmlFor = "field" + index;

        let input;

        if (type === "select") {
            input = document.createElement("select");

            const first = document.createElement("option");
            first.value = "";
            first.textContent = "Select " + label;
            input.appendChild(first);

            options.forEach(option => {
                const item = document.createElement("option");
                item.value = option;
                item.textContent = option;
                input.appendChild(item);
            });

        } else if (type === "textarea") {
            input = document.createElement("textarea");
        } else {
            input = document.createElement("input");
            input.type = type;
        }

        input.id = "field" + index;
        input.name = "field" + index;
        input.required = true;

        wrapper.append(lab, input);
        fields.appendChild(wrapper);
    });

    document.getElementById("formArea").scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

// CANCEL FORM

document.getElementById("cancelButton").addEventListener("click", () => {
    document.getElementById("formArea").hidden = true;
    document.getElementById("recordForm").reset();
    editIndex = null;
});

// SAVE AND UPDATE RECORDS

document.getElementById("recordForm").addEventListener("submit", event => {
    event.preventDefault();

    const records = getRecords(currentModule);
    const values = modules[currentModule].map((field, index) => {
        return document.getElementById("field" + index).value.trim();
    });

    if (values.some(value => !value)) {
        alert("Please fill in all fields.");
        return;
    }

    if (editIndex === null) {
        records.push(values);
        logActivity("New " + currentModule + " record added");
        alert("Record Added Successfully!");
    } else {
        records[editIndex] = values;
        logActivity(currentModule + " record updated");
        alert("Record Updated Successfully!");
    }

    saveRecords(currentModule, records);

    document.getElementById("formArea").hidden = true;
    document.getElementById("recordForm").reset();

    editIndex = null;

    buildTable();
    updateDashboard();
});

// DISPLAY TABLE

function buildTable() {
    const fields = modules[currentModule];
    const records = getRecords(currentModule);

    const head = document.getElementById("tableHead");
    const body = document.getElementById("tableBody");

    head.innerHTML = "";
    body.innerHTML = "";

    const headingRow = document.createElement("tr");

    fields.forEach(field => {
        const th = document.createElement("th");
        th.textContent = field[0];
        headingRow.appendChild(th);
    });

    const actionHeading = document.createElement("th");
    actionHeading.textContent = "Actions";
    headingRow.appendChild(actionHeading);

    head.appendChild(headingRow);

    const keyword = document.getElementById("searchInput")
        .value.toLowerCase();

    const filtered = records.map((record, index) => ({
        record,
        index
    })).filter(item =>
        item.record.some(value =>
            String(value).toLowerCase().includes(keyword)
        )
    );

    document.getElementById("recordCount").textContent =
        filtered.length + " records";

    if (filtered.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = fields.length + 1;
        cell.className = "empty";
        cell.textContent = "No records available. Add your first record!";

        row.appendChild(cell);
        body.appendChild(row);
        return;
    }

    filtered.forEach(item => {
        const row = document.createElement("tr");

        item.record.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const actionCell = document.createElement("td");

        const edit = document.createElement("button");
        edit.className = "edit";
        edit.textContent = "Edit";
        edit.dataset.action = "edit";
        edit.dataset.index = item.index;

        const del = document.createElement("button");
        del.className = "delete";
        del.textContent = "Delete";
        del.dataset.action = "delete";
        del.dataset.index = item.index;

        actionCell.append(edit, del);
        row.appendChild(actionCell);
        body.appendChild(row);
    });
}

// EDIT AND DELETE

document.getElementById("tableBody").addEventListener("click", event => {
    const button = event.target.closest("button");

    if (!button) return;

    const index = Number(button.dataset.index);
    const records = getRecords(currentModule);

    if (button.dataset.action === "edit") {
        editIndex = index;
        showForm();

        const record = records[index];

        record.forEach((value, i) => {
            document.getElementById("field" + i).value = value;
        });

        document.getElementById("formHeading").textContent =
            "Update " + currentModule + " Record";

        document.getElementById("saveButton").textContent =
            "Update Record";
    }

    if (button.dataset.action === "delete") {
        if (confirm("Do you want to delete this record?")) {
            records.splice(index, 1);
            saveRecords(currentModule, records);

            logActivity(currentModule + " record deleted");
            buildTable();
            updateDashboard();

            alert("Record Deleted Successfully!");
        }
    }
});

// SEARCH

document.getElementById("searchInput").addEventListener(
    "input",
    buildTable
);

// DASHBOARD STATISTICS

function updateDashboard() {
    const students = getRecords("Students");
    const teachers = getRecords("Teachers");
    const parents = getRecords("Parents");
    const attendance = getRecords("Attendance");
    const fees = getRecords("Fees & Payments");

    document.getElementById("studentCount").textContent =
        students.length;

    document.getElementById("teacherCount").textContent =
        teachers.length;

    document.getElementById("parentCount").textContent =
        parents.length;

    const today = new Date().toISOString().slice(0, 10);

    const todayAttendance = attendance.filter(record =>
        record[2] === today
    );

    const present = todayAttendance.filter(record =>
        record[4] === "Present"
    ).length;

    const percentage = todayAttendance.length
        ? Math.round(present / todayAttendance.length * 100)
        : 0;

    document.getElementById("attendanceCount").textContent =
        percentage + "%";

    const collected = fees
        .filter(record => record[6] === "Paid")
        .reduce((sum, record) => sum + Number(record[4]), 0);

    document.getElementById("feeCount").textContent =
        "₹" + collected.toLocaleString("en-IN");

    drawChart();
}

// ACTIVITIES

function showActivities() {
    const container = document.getElementById("activities");
    container.innerHTML = "";

    if (activities.length === 0) {
        container.innerHTML =
            '<p class="empty">No activities yet.</p>';
        return;
    }

    activities.slice(0, 5).forEach(activity => {
        const item = document.createElement("div");
        item.className = "activity";

        const icon = document.createElement("div");
        icon.className = "activity-icon";
        icon.textContent = "📌";

        const content = document.createElement("div");
        const title = document.createElement("strong");
        title.textContent = activity.message;

        const time = document.createElement("small");
        time.textContent = activity.time;

        content.append(title, time);
        item.append(icon, content);
        container.appendChild(item);
    });
}

// ATTENDANCE CHART

function drawChart() {
    const canvas = document.getElementById("attendanceChart");
    if (!canvas) return;

    const width = canvas.clientWidth || 500;
    const height = 230;
    const ratio = window.devicePixelRatio || 1;

    canvas.width = width * ratio;
    canvas.height = height * ratio;

    const ctx = canvas.getContext("2d");
    ctx.scale(ratio, ratio);

    const attendance = getRecords("Attendance");
    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const values = [];

    days.forEach((day, index) => {
        const date = new Date();
        const currentDay = date.getDay();
        const difference = (currentDay + 6) % 7;
        date.setDate(date.getDate() - difference + index);

        const dateString = date.toISOString().slice(0, 10);

        const daily = attendance.filter(record => record[2] === dateString);
        const present = daily.filter(record => record[4] === "Present").length;

        values.push(daily.length
            ? Math.round(present / daily.length * 100)
            : 0
        );
    });

    const left = 35;
    const right = width - 15;
    const top = 15;
    const bottom = 185;

    ctx.font = "11px Arial";
    ctx.textAlign = "right";
    ctx.fillStyle = "#8a96a9";

    [0, 25, 50, 75, 100].forEach(value => {
        const y = bottom - (value / 100) * (bottom - top);

        ctx.fillText(value + "%", left - 8, y + 4);

        ctx.strokeStyle = "#edf0f5";
        ctx.beginPath();
        ctx.moveTo(left, y);
        ctx.lineTo(right, y);
        ctx.stroke();
    });

    const points = values.map((value, index) => ({
        x: left + index * (right - left) / 5,
        y: bottom - value / 100 * (bottom - top)
    }));

    ctx.beginPath();

    points.forEach((point, index) => {
        if (index === 0) ctx.moveTo(point.x, point.y);
        else ctx.lineTo(point.x, point.y);
    });

    ctx.lineWidth = 3;
    ctx.strokeStyle = "#2875d9";
    ctx.stroke();

    points.forEach((point, index) => {
        ctx.fillStyle = "#2875d9";
        ctx.beginPath();
        ctx.arc(point.x, point.y, 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#69778d";
        ctx.textAlign = "center";
        ctx.fillText(days[index], point.x, 210);
    });
}

// REPORTS

function showReportPage() {
    document.getElementById("moduleTitle").textContent =
        "College Reports";

    document.getElementById("addButton").hidden = true;
    document.getElementById("formArea").hidden = true;
    document.getElementById("searchInput").value = "";

    const body = document.getElementById("tableBody");
    const head = document.getElementById("tableHead");

    head.innerHTML = "<tr><th>Module</th><th>Total Records</th></tr>";
    body.innerHTML = "";

    Object.keys(modules).forEach(module => {
        const row = document.createElement("tr");

        const name = document.createElement("td");
        name.textContent = module;

        const count = document.createElement("td");
        count.textContent = getRecords(module).length;

        row.append(name, count);
        body.appendChild(row);
    });

    document.getElementById("recordCount").textContent =
        "College summary";
}

// SETTINGS

function showSettings() {
    document.getElementById("moduleTitle").textContent =
        "Admin Settings";

    document.getElementById("addButton").hidden = true;
    document.getElementById("formArea").hidden = false;

    document.getElementById("formHeading").textContent =
        "Administrator Profile";

    document.getElementById("formFields").innerHTML = `
        <div class="field">
            <label>Admin Name</label>
            <input id="settingName" placeholder="Enter admin name"
                   required>
        </div>
        <div class="field">
            <label>College Name</label>
            <input id="settingCollege" placeholder="Enter college name"
                   required>
        </div>`;

    const settings = JSON.parse(
        localStorage.getItem("collegeSettings") || "{}"
    );

    document.getElementById("settingName").value =
        settings.name || "";

    document.getElementById("settingCollege").value =
        settings.college || "";

    document.getElementById("tableHead").innerHTML = "";
    document.getElementById("tableBody").innerHTML = "";
    document.getElementById("searchInput").value = "";
    document.getElementById("recordCount").textContent = "Profile settings";

    document.getElementById("recordForm").onsubmit = function(event) {
        event.preventDefault();

        const name = document.getElementById("settingName").value.trim();
        const college = document.getElementById("settingCollege").value.trim();

        localStorage.setItem("collegeSettings", JSON.stringify({
            name,
            college
        }));

        document.getElementById("adminName").textContent = name;

        alert("Settings Saved Successfully!");
    };
}

// Restore normal form submission after leaving Settings

const originalSubmit = document.getElementById("recordForm").onsubmit;

document.getElementById("navigation").addEventListener("click", () => {
    if (currentModule !== "Settings") {
        document.getElementById("recordForm").onsubmit = null;
    }
});

// INITIALIZE

const settings = JSON.parse(
    localStorage.getItem("collegeSettings") || "{}"
);

if (settings.name) {
    document.getElementById("adminName").textContent = settings.name;
}

showActivities();
updateDashboard();

window.addEventListener("resize", drawChart);
