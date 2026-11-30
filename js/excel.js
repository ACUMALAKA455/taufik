const allStudentRows = document.getElementById("allStudentRows");
const allScoreSearch = document.getElementById("allScoreSearch");
const allScoreCount = document.getElementById("allScoreCount");
const allScoreSummary = document.getElementById("allScoreSummary");
const scoreRecords = SIAS.students.flatMap((student) =>
    student.akademik.map((record) => ({ student, record }))
);

allScoreSummary.textContent =
    `${SIAS.students.length} siswa · ${SIAS.subjects.length} mata pelajaran · ${scoreRecords.length} data nilai`;

function renderAllScores() {
    const query = allScoreSearch.value.trim().toLocaleLowerCase("id");
    const visibleRecords = scoreRecords.filter(({ student, record }) =>
        [student.nis, student.nama, student.kelas, record.mapel]
            .join(" ")
            .toLocaleLowerCase("id")
            .includes(query)
    );

    allScoreCount.textContent = `${visibleRecords.length} data`;
    allStudentRows.innerHTML = visibleRecords.length
        ? visibleRecords.map(({ student, record }) => `
            <tr>
                <td>${SIAS.escapeHtml(student.nis)}</td>
                <td><strong>${SIAS.escapeHtml(student.nama)}</strong></td>
                <td>${SIAS.escapeHtml(student.kelas)}</td>
                <td>${SIAS.escapeHtml(record.mapel)}</td>
                <td>${SIAS.formatScore(record.ulangan)}</td>
                <td>${SIAS.formatScore(record.tugas)}</td>
                <td>${SIAS.formatScore(record.kehadiran)}%</td>
                <td>${SIAS.formatScore(record.nilaiAbsensi)}</td>
                <td><strong>${SIAS.formatScore(SIAS.finalScore(record))}</strong></td>
            </tr>
        `).join("")
        : '<tr><td colspan="9" class="no-results">Tidak ada data yang cocok.</td></tr>';
}

allScoreSearch.addEventListener("input", renderAllScores);
renderAllScores();
