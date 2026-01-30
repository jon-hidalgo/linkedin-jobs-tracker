(() => {
  const PILL_ID = "li-job-status-pill";
  const STATUSES = [
    { key: "none", label: "Status" },
    { key: "applied", label: "Applied ✅" },
    { key: "interview", label: "Interview 🟡" },
    { key: "rejected", label: "Rejected ❌" }
  ];

  function jobId() {
    const params = new URLSearchParams(window.location.search);
    return params.get('currentJobId') || window.location.href.match(/\/jobs\/view\/(\d+)/)?.[1] || "default";
  }

  function injectOnce() {
    if (document.getElementById(PILL_ID)) return;

    const saveBtn = document.querySelector('[data-view-name="job-save-button"]');
    if (!saveBtn) return;

    // 1. Buscamos el envoltorio de la 'celda' (clase b76e1e45)
    const buttonCell = saveBtn.closest('.b76e1e45');
    if (!buttonCell) return;

    const id = jobId();
    
    // 2. Clonamos la celda para que LinkedIn crea que es un botón oficial
    const wrapper = buttonCell.cloneNode(false); 
    wrapper.style.display = "inline-flex"; // Forzamos que esté en línea

    // 3. Creamos el select con las clases de estilo de LinkedIn
    const select = document.createElement("select");
    select.id = PILL_ID;
    // Copiamos las clases del botón original para heredar fuente y bordes
    select.className = saveBtn.className + " job-status-pill-final";

    STATUSES.forEach(s => {
      const opt = document.createElement("option");
      opt.value = s.key;
      opt.textContent = s.label;
      select.appendChild(opt);
    });

    // Cargar estado
    chrome.storage.local.get([id], (res) => {
      select.value = res[id] || "none";
      select.setAttribute('data-status', select.value);
    });

    select.addEventListener("change", () => {
      chrome.storage.local.set({ [id]: select.value }, () => {
        select.setAttribute('data-status', select.value);
      });
    });

    // 4. Lo metemos en el clon de la celda e inyectamos después de "Saved"
    wrapper.appendChild(select);
    buttonCell.insertAdjacentElement("afterend", wrapper);
  }

  const obs = new MutationObserver(() => injectOnce());
  obs.observe(document.body, { subtree: true, childList: true });
})();