const academicRows = document.getElementById("academicRows");
const dashboardSearch = document.getElementById("dashboardSearch");
const classFilter = document.getElementById("classFilter");
const tableResultCount = document.getElementById("tableResultCount");
const leaderboardRows = document.getElementById("leaderboardRows");
const leaderboardClassFilter = document.getElementById("leaderboardClassFilter");
const leaderboardResultCount = document.getElementById("leaderboardResultCount");
const toggleLeaderboard = document.getElementById("toggleLeaderboard");
const { students, workbooks } = SIAS.loadDashboard();
const dashboardRecords = students.flatMap((student) =>
    student.akademik.map((record) => ({ student, record }))
);
const studentRankings = students.map((student) => ({
    student,
    average: SIAS.average(student.akademik.map(SIAS.finalScore))
})).sort((first, second) =>
    second.average - first.average ||
    first.student.nama.localeCompare(second.student.nama, "id")
);
let showAllRankings = false;
let sortState = { key: null, direction: 1 };

function renderLeaderboard() {
    const selectedClass = leaderboardClassFilter.value;
    const rankings = studentRankings.filter(({ student }) =>
        !selectedClass || student.kelas === selectedClass
    );
    const visibleRankings = showAllRankings ? rankings : rankings.slice(0, 5);
    leaderboardResultCount.textContent = rankings.length
        ? `Menampilkan ${visibleRankings.length} dari ${rankings.length} siswa`
        : "";
    toggleLeaderboard.hidden = rankings.length <= 5;
    toggleLeaderboard.textContent = showAllRankings ? "Tampilkan 5 besar" : "Lihat semua peringkat";

    leaderboardRows.innerHTML = visibleRankings.length
        ? visibleRankings.map(({ student, average }, index) => {
            const rank = index + 1;
            const rankLabel = rank === 1 ? "🥇" : rank === 2 ? "🥈" : rank === 3 ? "🥉" : rank;
            return `
                <li class="leaderboard-item${rank <= 3 ? ` leaderboard-top-${rank}` : ""}">
                    <span class="leaderboard-rank" aria-label="Peringkat ${rank}">${rankLabel}</span>
                    <span class="leaderboard-student">
                        <strong>${SIAS.escapeHtml(student.nama)}</strong>
                        <small>${SIAS.escapeHtml(student.nis)} · ${SIAS.escapeHtml(student.kelas)}</small>
                        <span class="leaderboard-progress"><span style="width:${Math.max(0, Math.min(100, average))}%"></span></span>
                    </span>
                    <strong class="leaderboard-score">${SIAS.formatScore(average)}</strong>
                </li>
            `;
        }).join("")
        : '<li class="leaderboard-empty">Belum ada data nilai.</li>';
}

function getSortValue(item, key) {
    if (["nis", "nama", "kelas", "mapel"].includes(key)) {
        return key === "mapel" ? item.record.mapel : item.student[key];
    }
    if (key === "nilaiAkhir") return SIAS.finalScore(item.record);
    return item.record[key];
}

function renderRows() {
    const query = dashboardSearch.value.trim().toLocaleLowerCase("id");
    const selectedClass = classFilter.value;
    let rows = dashboardRecords.filter(({ student, record }) => {
        const text = [student.nis, student.nama, student.kelas, record.mapel].join(" ").toLocaleLowerCase("id");
        return (!query || text.includes(query)) && (!selectedClass || student.kelas === selectedClass);
    });

    if (sortState.key) {
        rows = rows.slice().sort((first, second) => {
            const a = getSortValue(first, sortState.key);
            const b = getSortValue(second, sortState.key);
            const comparison = typeof a === "number" ? a - b : String(a).localeCompare(String(b), "id");
            return comparison * sortState.direction;
        });
    }

    tableResultCount.textContent = `${rows.length} dari ${dashboardRecords.length} data`;
    academicRows.innerHTML = rows.length
        ? rows.map(({ student, record }) => `
            <tr>
                <td>${SIAS.escapeHtml(student.nis)}</td>
                <td><strong class="student-name">${SIAS.escapeHtml(student.nama)}</strong></td>
                <td><span class="class-tag">${SIAS.escapeHtml(student.kelas)}</span></td>
                <td>${SIAS.escapeHtml(record.mapel)}</td>
                <td>${SIAS.formatScore(record.ulangan)}</td>
                <td>${SIAS.formatScore(record.tugas)}</td>
                <td>${SIAS.formatScore(record.kehadiran)}%</td>
                <td>${SIAS.formatScore(record.nilaiAbsensi)}</td>
                <td><strong class="final-score">${SIAS.formatScore(SIAS.finalScore(record))}</strong></td>
            </tr>
        `).join("")
        : '<tr><td colspan="9" class="no-results">Tidak ada data yang cocok.</td></tr>';
}

const grades = dashboardRecords.map(({ record }) => SIAS.finalScore(record));
const attendance = dashboardRecords.map(({ record }) => record.kehadiran);
document.getElementById("studentCount").textContent = students.length;
document.getElementById("subjectCount").textContent = workbooks.length;
document.getElementById("averageGrade").textContent = SIAS.formatScore(SIAS.average(grades));
document.getElementById("averageAttendance").textContent = `${SIAS.formatScore(SIAS.average(attendance))}%`;
document.getElementById("dashboardDate").textContent = new Intl.DateTimeFormat("id-ID", {
    weekday: "long", day: "numeric", month: "long", year: "numeric"
}).format(new Date());

const classes = [...new Set(students.map((student) => student.kelas))]
    .sort((first, second) => first.localeCompare(second, "id"));
for (const select of [classFilter, leaderboardClassFilter]) {
    select.innerHTML = '<option value="">Semua kelas</option>' +
        classes.map((kelas) => `<option value="${SIAS.escapeHtml(kelas)}">${SIAS.escapeHtml(kelas)}</option>`).join("");
}

dashboardSearch.addEventListener("input", renderRows);
classFilter.addEventListener("change", renderRows);
leaderboardClassFilter.addEventListener("change", () => {
    showAllRankings = false;
    renderLeaderboard();
});
toggleLeaderboard.addEventListener("click", () => {
    showAllRankings = !showAllRankings;
    renderLeaderboard();
});
document.getElementById("resetDashboardFilters").addEventListener("click", () => {
    dashboardSearch.value = "";
    classFilter.value = "";
    sortState = { key: null, direction: 1 };
    document.querySelectorAll(".sort-button").forEach((button) => {
        button.querySelector("span").textContent = "↕";
        button.closest("th").removeAttribute("aria-sort");
    });
    renderRows();
});
document.querySelectorAll(".sort-button").forEach((button) => {
    button.addEventListener("click", () => {
        const key = button.dataset.sort;
        sortState = { key, direction: sortState.key === key ? -sortState.direction : 1 };
        document.querySelectorAll(".sort-button").forEach((item) => {
            const active = item === button;
            item.querySelector("span").textContent = active
                ? (sortState.direction === 1 ? "↑" : "↓")
                : "↕";
            item.closest("th").setAttribute("aria-sort", active
                ? (sortState.direction === 1 ? "ascending" : "descending")
                : "none");
        });
        renderRows();
    });
});
document.getElementById("refreshDashboard").addEventListener("click", () => {
    renderLeaderboard();
    renderRows();
});

renderLeaderboard();
renderRows();
