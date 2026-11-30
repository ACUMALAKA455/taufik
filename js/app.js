(function () {
    const data = window.SIAS_DATA;

    function escapeHtml(value) {
        return String(value ?? "").replace(/[&<>"']/g, (character) => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[character]);
    }

    function finalScore(record) {
        return (record.ulangan * 0.4) + (record.tugas * 0.4) + (record.nilaiAbsensi * 0.2);
    }

    function average(values) {
        return values.length
            ? values.reduce((total, value) => total + value, 0) / values.length
            : null;
    }

    function formatScore(value) {
        return Number(value).toLocaleString("id-ID", {
            minimumFractionDigits: Number.isInteger(Number(value)) ? 0 : 1,
            maximumFractionDigits: 1
        });
    }

    if (!data || !Array.isArray(data.students)) {
        throw new Error("Data siswa tidak tersedia di js/data.js.");
    }

    const subjects = [...new Set(data.students.flatMap((student) =>
        student.akademik.map((record) => record.mapel)
    ))].sort((first, second) => first.localeCompare(second, "id"));

    window.SIAS = {
        students: data.students,
        subjects,
        escapeHtml,
        finalScore,
        average,
        formatScore,
        loadDashboard() {
            return {
                students: data.students,
                workbooks: subjects.map((subject) => ({ subject }))
            };
        },
        searchStudents(query) {
            const normalized = query.trim().toLocaleLowerCase("id");
            return {
                students: data.students.filter((student) =>
                    student.nis.toLocaleLowerCase("id").includes(normalized) ||
                    student.nama.toLocaleLowerCase("id").includes(normalized)
                )
            };
        }
    };
})();
