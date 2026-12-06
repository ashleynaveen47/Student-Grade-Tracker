const API = "/api/students";

let students = [];

const studentForm = document.getElementById("studentForm");

// Escape HTML
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

// Calculate average
function calculateAverage(student) {
    return (
        Number(student.subject1) +
        Number(student.subject2) +
        Number(student.subject3)
    ) / 3;
}

// Calculate grade
function calculateGrade(average) {
    if (average >= 90) return "A+";
    if (average >= 80) return "A";
    if (average >= 70) return "B";
    if (average >= 60) return "C";
    if (average >= 50) return "D";
    return "F";
}

// Load students
async function loadStudents() {
    try {
        const response = await fetch(API);

        if (!response.ok) {
            throw new Error("Unable to load students");
        }

        students = await response.json();

        displayStudents(students);
        updateStatistics();

        // Refresh separate chart.js chart
        if (typeof loadPerformanceChart === "function") {
            loadPerformanceChart();
        }

    } catch (error) {
        console.error(error);
        alert("Unable to connect to the server.");
    }
}

// Display students
function displayStudents(data) {
    const studentList = document.getElementById("studentList");

    if (!studentList) return;

    if (data.length === 0) {
        studentList.innerHTML = `
            <tr>
                <td colspan="9" style="text-align:center;padding:25px;">
                    No student records found.
                </td>
            </tr>
        `;
        return;
    }

    studentList.innerHTML = data.map(student => {
        const average = calculateAverage(student);
        const grade = calculateGrade(average);

        return `
            <tr>
                <td>${student.id}</td>
                <td>${escapeHTML(student.name)}</td>
                <td>${escapeHTML(student.email)}</td>
                <td>${student.subject1}</td>
                <td>${student.subject2}</td>
                <td>${student.subject3}</td>
                <td>${average.toFixed(2)}</td>
                <td>
                    <span class="grade">${grade}</span>
                </td>
                <td>
                    <button class="btn-edit"
                        onclick="editStudent(${student.id})">
                        Edit
                    </button>

                    <button class="btn-danger"
                        onclick="deleteStudent(${student.id})">
                        Delete
                    </button>
                </td>
            </tr>
        `;
    }).join("");
}

// Update dashboard statistics
function updateStatistics() {
    const total = students.length;

    const allMarks = students.flatMap(student => [
        Number(student.subject1),
        Number(student.subject2),
        Number(student.subject3)
    ]);

    const totalMarks = allMarks.reduce(
        (sum, mark) => sum + mark, 0
    );

    const average = allMarks.length
        ? totalMarks / allMarks.length
        : 0;

    const highest = allMarks.length
        ? Math.max(...allMarks)
        : 0;

    const lowest = allMarks.length
        ? Math.min(...allMarks)
        : 0;

    document.getElementById("total").textContent = total;
    document.getElementById("average").textContent = average.toFixed(2);
    document.getElementById("highest").textContent = highest;
    document.getElementById("lowest").textContent = lowest;
}

// Add or update student
if (studentForm) {

    studentForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const student = {
            name: document.getElementById("name").value.trim(),
            email: document.getElementById("email").value.trim(),
            subject1: Number(document.getElementById("subject1").value),
            subject2: Number(document.getElementById("subject2").value),
            subject3: Number(document.getElementById("subject3").value)
        };

        if (!student.name || !student.email) {
            alert("Please enter student name and email.");
            return;
        }

        const marks = [
            student.subject1,
            student.subject2,
            student.subject3
        ];

        if (marks.some(mark =>
            !Number.isFinite(mark) || mark < 0 || mark > 100
        )) {
            alert("Marks must be between 0 and 100.");
            return;
        }

        const editId = studentForm.dataset.editId;

        try {

            const response = await fetch(
                editId ? `${API}/${editId}` : API,
                {
                    method: editId ? "PUT" : "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify(student)
                }
            );

            if (!response.ok) {
                throw new Error("Unable to save student");
            }

            studentForm.reset();

            delete studentForm.dataset.editId;

            document.getElementById("formTitle").textContent =
                "Add New Student";

            document.getElementById("submitBtn").textContent =
                "Add Student";

            document.getElementById("cancelBtn").style.display =
                "none";

            await loadStudents();

            alert(editId
                ? "Student updated successfully!"
                : "Student added successfully!");

        } catch (error) {

            console.error(error);
            alert("Something went wrong while saving the student.");

        }

    });

}

// Edit student
function editStudent(id) {

    const student = students.find(item => item.id === id);

    if (!student) return;

    document.getElementById("name").value = student.name;
    document.getElementById("email").value = student.email;

    document.getElementById("subject1").value = student.subject1;
    document.getElementById("subject2").value = student.subject2;
    document.getElementById("subject3").value = student.subject3;

    studentForm.dataset.editId = id;

    document.getElementById("formTitle").textContent =
        "Edit Student Details";

    document.getElementById("submitBtn").textContent =
        "Update Student";

    document.getElementById("cancelBtn").style.display =
        "inline-block";

    studentForm.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

}

// Delete student
async function deleteStudent(id) {

    if (!confirm("Are you sure you want to delete this student?")) {
        return;
    }

    try {

        const response = await fetch(`${API}/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error("Unable to delete student");
        }

        await loadStudents();

        alert("Student deleted successfully!");

    } catch (error) {

        console.error(error);
        alert("Unable to delete student.");

    }

}

// Cancel editing
const cancelBtn = document.getElementById("cancelBtn");

if (cancelBtn) {

    cancelBtn.addEventListener("click", function() {

        studentForm.reset();

        delete studentForm.dataset.editId;

        document.getElementById("formTitle").textContent =
            "Add New Student";

        document.getElementById("submitBtn").textContent =
            "Add Student";

        cancelBtn.style.display = "none";

    });

    cancelBtn.style.display = "none";

}

// Search students
const searchInput = document.getElementById("search");

if (searchInput) {

    searchInput.addEventListener("input", function() {

        const searchValue = this.value.toLowerCase();

        const filteredStudents = students.filter(student =>
            student.name.toLowerCase().includes(searchValue) ||
            student.email.toLowerCase().includes(searchValue)
        );

        displayStudents(filteredStudents);

    });

}

// Load data when page opens
document.addEventListener("DOMContentLoaded", loadStudents);