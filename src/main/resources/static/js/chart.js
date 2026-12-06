let performanceChart = null;

async function loadPerformanceChart() {
    const canvas = document.getElementById("performanceChart");

    if (!canvas || typeof Chart === "undefined") return;

    try {
        const response = await fetch("/api/students");

        if (!response.ok) {
            throw new Error("Unable to load student data");
        }

        const students = await response.json();

        if (performanceChart) {
            performanceChart.destroy();
        }

        performanceChart = new Chart(canvas, {
            type: "bar",

            data: {
                labels: students.map(student => student.name),

                datasets: [
                    {
                        label: "Subject 1",
                        data: students.map(student => student.subject1),
                        backgroundColor: "#635bdb"
                    },
                    {
                        label: "Subject 2",
                        data: students.map(student => student.subject2),
                        backgroundColor: "#22b8a7"
                    },
                    {
                        label: "Subject 3",
                        data: students.map(student => student.subject3),
                        backgroundColor: "#f3a64a"
                    }
                ]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,

                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100
                    }
                }
            }
        });

    } catch (error) {
        console.error("Chart error:", error);
    }
}

document.addEventListener("DOMContentLoaded", loadPerformanceChart);