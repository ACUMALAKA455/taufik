const sidebarToggle = document.querySelector(".sidebar-toggle");

if (sidebarToggle) {
    sidebarToggle.addEventListener("click", () => {
        const collapsed = document.body.classList.toggle("sidebar-collapsed");
        sidebarToggle.setAttribute("aria-expanded", String(!collapsed));
        sidebarToggle.setAttribute("aria-label", collapsed ? "Perluas navigasi" : "Ciutkan navigasi");
        sidebarToggle.querySelector(".sidebar-toggle-icon").textContent = collapsed ? "›" : "‹";
    });
}
