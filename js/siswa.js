const searchInput = document.getElementById("studentSearch");
const profileContainer = document.getElementById("studentProfile");
const studentEmpty = document.getElementById("studentEmpty");

function formatDate(value) {
    if (!value) return "Belum diisi";
    const date = new Date(`${value}T00:00:00`);
    return Number.isNaN(date.getTime())
        ? SIAS.escapeHtml(value)
        : date.toLocaleDateString("id-ID", {
            day: "2-digit",
            month: "long",
            year: "numeric"
        });
}

function renderStudent(student) {
    const chartRecords = student.akademik.map((record, index) => ({
        record,
        score: SIAS.finalScore(record),
        color: `hsl(${Math.round((210 + (index * 360 / student.akademik.length)) % 360)}, 68%, 38%)`
    }));
    const totalGradeScore = chartRecords.reduce((total, item) => total + item.score, 0);
    const lastPositiveIndex = chartRecords.reduce(
        (lastIndex, item, index) => item.score > 0 ? index : lastIndex,
        -1
    );
    let roundedPercentageTotal = 0;
    const displayedPercentages = chartRecords.map(({ score }, index) => {
        if (!totalGradeScore || score <= 0) return 0;
        if (index === lastPositiveIndex) return Number((100 - roundedPercentageTotal).toFixed(1));
        const percentage = Number((score / totalGradeScore * 100).toFixed(1));
        roundedPercentageTotal += percentage;
        return percentage;
    });
    let chartProgress = -90;
    const pieSlices = chartRecords.map(({ score, color }, index) => {
        const sliceAngle = totalGradeScore ? score / totalGradeScore * 360 : 0;
        const startAngle = chartProgress;
        const endAngle = startAngle + sliceAngle;
        const pointAt = (angle, distance) => ({
            x: 120 + (distance * Math.cos(angle * Math.PI / 180)),
            y: 120 + (distance * Math.sin(angle * Math.PI / 180))
        });
        let slice = "";

        if (sliceAngle >= 360) {
            slice = `<circle cx="120" cy="120" r="118" fill="${color}" stroke="#fff" stroke-width="2" />`;
        } else if (sliceAngle > 0) {
            const start = pointAt(startAngle, 118);
            const end = pointAt(endAngle, 118);
            const label = pointAt(startAngle + sliceAngle / 2, 70);
            const path = `M 120 120 L ${start.x} ${start.y} A 118 118 0 ${sliceAngle > 180 ? 1 : 0} 1 ${end.x} ${end.y} Z`;
            slice = `
                <path d="${path}" fill="${color}" stroke="#fff" stroke-width="2" />
                <text class="grade-chart-pie-label" x="${label.x}" y="${label.y}">${SIAS.formatScore(displayedPercentages[index])}%</text>
            `;
        }
        chartProgress = endAngle;
        return slice;
    }).join("");
    const averageGrade = SIAS.average(chartRecords.map(({ score }) => score));
    const gradeChart = chartRecords.length && totalGradeScore > 0
        ? `
            <section class="grade-chart-section" aria-labelledby="grade-chart-title">
                <div class="grade-chart-heading">
                    <div>
                        <p class="eyebrow">VISUALISASI AKADEMIK</p>
                        <h3 id="grade-chart-title">Komposisi Nilai Akhir</h3>
                        <p>Persentase sektor menunjukkan bagian dari total nilai akhir.</p>
                    </div>
                    <p class="grade-chart-average">Rata-rata <strong>${SIAS.formatScore(averageGrade)}</strong><span>/100</span></p>
                </div>
                <div class="grade-chart-visual">
                    <svg class="grade-chart-pie" xmlns="http://www.w3.org/2000/svg" role="img" viewBox="0 0 240 240"
                        aria-label="Grafik nilai akhir per mata pelajaran">
                        ${pieSlices}
                    </svg>
                    <ul class="grade-chart-list" aria-label="Nilai akhir setiap mata pelajaran">
                        ${chartRecords.map(({ record, score, color }) => `
                            <li class="grade-chart-item">
                                <span class="grade-chart-color" style="background-color:${color}" aria-hidden="true"></span>
                                <span class="grade-chart-subject">${SIAS.escapeHtml(record.mapel)}</span>
                                <strong>${SIAS.formatScore(score)}</strong>
                            </li>
                        `).join("")}
                    </ul>
                </div>
            </section>
        `
        : "";
    const academics = student.akademik.length
        ? student.akademik.map((record) => `
            <tr>
                <td>${SIAS.escapeHtml(record.mapel)}</td>
                <td>${SIAS.formatScore(record.ulangan)}</td>
                <td>${SIAS.formatScore(record.tugas)}</td>
                <td>${SIAS.formatScore(record.kehadiran)}%</td>
                <td>${SIAS.formatScore(record.nilaiAbsensi)}</td>
                <td><strong>${SIAS.formatScore(SIAS.finalScore(record))}</strong></td>
            </tr>
        `).join("")
        : '<tr><td colspan="6">Belum ada data nilai.</td></tr>';

    profileContainer.innerHTML = `
        <article class="panel profile-panel">
            <div class="profile-heading">
                <div class="avatar" aria-hidden="true">🎓</div>
                <div>
                    <p class="eyebrow">PROFIL SISWA</p>
                    <h2>${SIAS.escapeHtml(student.nama)}</h2>
                    <p>NIS ${SIAS.escapeHtml(student.nis)} · ${SIAS.escapeHtml(student.kelas)}</p>
                </div>
            </div>
            <h3>Keterangan Siswa</h3>
            <dl class="profile-details">
                <div><dt>Nama lengkap</dt><dd>${SIAS.escapeHtml(student.nama)}</dd></div>
                <div><dt>NIS</dt><dd>${SIAS.escapeHtml(student.nis)}</dd></div>
                <div><dt>Kelas</dt><dd>${SIAS.escapeHtml(student.kelas)}</dd></div>
                <div><dt>Jurusan</dt><dd>${SIAS.escapeHtml(student.jurusan || "Belum diisi")}</dd></div>
                <div><dt>Jenis kelamin</dt><dd>${SIAS.escapeHtml(student.jenisKelamin || "Belum diisi")}</dd></div>
                <div><dt>Tanggal lahir</dt><dd>${formatDate(student.tanggalLahir)}</dd></div>
                <div><dt>Nomor telepon</dt><dd>${SIAS.escapeHtml(student.telepon || "Belum diisi")}</dd></div>
                <div><dt>Orang tua / wali</dt><dd>${SIAS.escapeHtml(student.wali || "Belum diisi")}</dd></div>
                <div class="detail-full"><dt>Alamat</dt><dd>${SIAS.escapeHtml(student.alamat || "Belum diisi")}</dd></div>
            </dl>
            ${gradeChart}
            <div class="panel-heading profile-academic-heading">
                <div>
                    <h3>Nilai dan Kehadiran</h3>
                    <p>Nilai akhir: ulangan 40%, tugas 40%, nilai absensi 20%.</p>
                </div>
            </div>
            <div class="table-wrap">
                <table>
                    <thead>
                        <tr>
                            <th>Mata Pelajaran</th><th>Ulangan</th><th>Tugas Harian</th>
                            <th>Kehadiran</th><th>Nilai Absensi</th><th>Nilai Akhir</th>
                        </tr>
                    </thead>
                    <tbody>${academics}</tbody>
                </table>
            </div>
        </article>
    `;
}

function searchStudent() {
    const query = searchInput.value.trim();
    if (query.length < 2) {
        profileContainer.replaceChildren(studentEmpty);
        studentEmpty.textContent = "Masukkan minimal 2 karakter NIS atau nama siswa.";
        return;
    }

    const { students } = SIAS.searchStudents(query);
    if (!students.length) {
        profileContainer.innerHTML =
            '<div class="empty-state">Siswa tidak ditemukan. Periksa kembali NIS atau nama.</div>';
    } else if (students.length === 1) {
        renderStudent(students[0]);
    } else {
        profileContainer.innerHTML = `
            <section class="panel">
                <h2>Hasil Pencarian</h2>
                <div class="result-list">
                    ${students.map((student) => `
                        <button class="result-item" type="button" data-student-nis="${SIAS.escapeHtml(student.nis)}">
                            <span class="avatar avatar-small" aria-hidden="true">🎓</span>
                            <span><strong>${SIAS.escapeHtml(student.nama)}</strong>
                                <small>NIS ${SIAS.escapeHtml(student.nis)} · ${SIAS.escapeHtml(student.kelas)}</small>
                            </span>
                            <span aria-hidden="true">→</span>
                        </button>
                    `).join("")}
                </div>
            </section>
        `;
    }
}

document.getElementById("searchButton").addEventListener("click", searchStudent);
searchInput.addEventListener("input", searchStudent);
searchInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") searchStudent();
});
document.getElementById("refreshStudentDataButton").addEventListener("click", () => {
    document.getElementById("studentDataStatus").textContent =
        `${SIAS.students.length} data siswa dimuat dari JavaScript.`;
    searchStudent();
});
profileContainer.addEventListener("click", (event) => {
    const result = event.target.closest(".result-item");
    if (!result) return;
    const student = SIAS.students.find((item) => item.nis === result.dataset.studentNis);
    if (student) renderStudent(student);
});
