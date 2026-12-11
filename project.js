const departments = [
  {
    name: "Emergency",
    summary: "24-hour care for serious injury and sudden illness. Walk in or arrive by ambulance.",
    hours: "Open all day and night",
    phone: "0161 555 0199"
  },
  {
    name: "Cardiology",
    summary: "Heart checks, ECG, and follow-up clinics for chest pain and blood pressure.",
    hours: "Mon–Fri, 8:30–17:00",
    phone: "0161 555 0112"
  },
  {
    name: "Orthopaedics",
    summary: "Bones, joints, and fracture clinic. Bring any X-rays you already have.",
    hours: "Mon–Fri, 8:00–16:30",
    phone: "0161 555 0118"
  },
  {
    name: "Maternity",
    summary: "Antenatal clinics, birth centre, and postnatal wards. Partners may stay longer.",
    hours: "Triage 24 hours · Clinics 9:00–17:00",
    phone: "0161 555 0130"
  },
  {
    name: "Paediatrics",
    summary: "Children’s ward and outpatient clinic. A parent or carer should attend.",
    hours: "Ward 24 hours · Clinic 9:00–16:00",
    phone: "0161 555 0144"
  },
  {
    name: "General Medicine",
    summary: "Adult wards for infection, breathing problems, diabetes, and general illness.",
    hours: "Wards 24 hours · Clinics 8:30–17:00",
    phone: "0161 555 0121"
  },
  {
    name: "Radiology",
    summary: "X-ray, ultrasound, and CT. Most scans need a referral from a clinician.",
    hours: "Mon–Fri, 8:00–18:00 · Urgent overnight",
    phone: "0161 555 0155"
  },
  {
    name: "Oncology",
    summary: "Cancer clinics and day treatment. Check in at the Willow suite reception.",
    hours: "Mon–Fri, 8:30–16:30",
    phone: "0161 555 0160"
  }
];

const visiting = [
  {
    area: "General wards",
    hours: "11:00–13:00 and 16:00–20:00",
    who: "Up to two visitors",
    windows: [[11, 13], [16, 20]]
  },
  {
    area: "Intensive care",
    hours: "12:00–13:00 and 18:00–19:00",
    who: "Two named visitors",
    windows: [[12, 13], [18, 19]]
  },
  {
    area: "Maternity",
    hours: "Partners 08:00–20:00 · Others 14:00–20:00",
    who: "Partner plus two others after 14:00",
    windows: [[8, 20]]
  },
  {
    area: "Paediatrics",
    hours: "Parents anytime · Others 10:00–19:00",
    who: "Parents or carers, plus visitors in the day",
    windows: [[0, 24]]
  },
  {
    area: "Emergency",
    hours: "One companion may stay",
    who: "One adult with the patient",
    windows: [[0, 24]]
  }
];

const deptGrid = document.querySelector("#dept-grid");
const deptSearch = document.querySelector("#dept-search");
const deptEmpty = document.querySelector("#dept-empty");
const hoursBody = document.querySelector("#hours-body");
const departmentSelect = document.querySelector("#department");
const form = document.querySelector("#enquiry-form");
const success = document.querySelector("#form-success");
const recent = document.querySelector("#recent");
const recentList = document.querySelector("#recent-list");
const navToggle = document.querySelector(".nav-toggle");
const siteNav = document.querySelector("#site-nav");

function renderDepartments(list) {
  deptGrid.innerHTML = "";
  deptEmpty.hidden = list.length > 0;

  list.forEach((dept) => {
    const card = document.createElement("article");
    card.className = "dept-card";
    card.innerHTML = `
      <h3></h3>
      <p></p>
      <div class="dept-meta">
        <span class="dept-hours"></span>
        <span class="dept-phone"></span>
      </div>
    `;
    card.querySelector("h3").textContent = dept.name;
    card.querySelector("p").textContent = dept.summary;
    card.querySelector(".dept-hours").textContent = dept.hours;
    card.querySelector(".dept-phone").textContent = dept.phone;
    deptGrid.appendChild(card);
  });
}

function fillDepartmentOptions() {
  departments.forEach((dept) => {
    const option = document.createElement("option");
    option.value = dept.name;
    option.textContent = dept.name;
    departmentSelect.appendChild(option);
  });
}

function hourNow() {
  const now = new Date();
  return now.getHours() + now.getMinutes() / 60;
}

function isOpen(windows, time) {
  return windows.some(([start, end]) => time >= start && time < end);
}

function renderHours() {
  const time = hourNow();
  hoursBody.innerHTML = "";

  visiting.forEach((row) => {
    const tr = document.createElement("tr");
    if (isOpen(row.windows, time)) tr.className = "is-open";
    ["area", "hours", "who"].forEach((key) => {
      const td = document.createElement("td");
      td.textContent = row[key];
      tr.appendChild(td);
    });
    hoursBody.appendChild(tr);
  });
}

function renderNow() {
  const time = hourNow();
  const open = visiting.filter((row) => isOpen(row.windows, time));
  const status = document.querySelector("#now-status");
  const detail = document.querySelector("#now-detail");
  const list = document.querySelector("#now-list");

  list.innerHTML = "";

  if (open.length === 0) {
    status.textContent = "Visiting is closed";
    detail.textContent = "General wards reopen at 11:00 and again at 16:00. Quiet hours run from 20:00.";
    return;
  }

  status.textContent = open.length === visiting.length ? "All areas are open" : "Some wards are open";
  detail.textContent = "Areas you can visit at this time:";
  open.forEach((row) => {
    const item = document.createElement("li");
    item.textContent = `${row.area} — ${row.who}`;
    list.appendChild(item);
  });
}

function showError(name, message) {
  const field = form.elements[name];
  const slot = form.querySelector(`[data-for="${name}"]`);
  const wrap = field.closest(".field");
  if (slot) slot.textContent = message;
  if (wrap) wrap.classList.toggle("is-invalid", Boolean(message));
}

function validate() {
  const data = {
    name: form.name.value.trim(),
    email: form.email.value.trim(),
    phone: form.phone.value.trim(),
    topic: form.topic.value,
    department: form.department.value,
    reply: form.reply.value,
    message: form.message.value.trim(),
    consent: form.consent.checked
  };

  let valid = true;
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email);
  const phoneOk = /^[0-9+\s()-]{8,}$/.test(data.phone);

  const checks = [
    ["name", data.name.length >= 2 ? "" : "Enter your full name."],
    ["email", emailOk ? "" : "Enter a valid email address."],
    ["phone", phoneOk ? "" : "Enter a phone number with at least 8 digits."],
    ["topic", data.topic ? "" : "Choose an enquiry type."],
    ["department", data.department ? "" : "Choose a department."],
    ["message", data.message.length >= 12 ? "" : "Write at least a short message (12 characters)."],
    ["consent", data.consent ? "" : "Please confirm we may reply to you."]
  ];

  checks.forEach(([name, message]) => {
    showError(name, message);
    if (message) valid = false;
  });

  return valid ? data : null;
}

function loadEnquiries() {
  try {
    return JSON.parse(localStorage.getItem("alderbrook-enquiries") || "[]");
  } catch {
    return [];
  }
}

function renderRecent() {
  const items = loadEnquiries();
  recent.hidden = items.length === 0;
  recentList.innerHTML = "";
  items.slice(0, 5).forEach((item) => {
    const li = document.createElement("li");
    li.textContent = `${item.topic} · ${item.department} · ${item.name}`;
    recentList.appendChild(li);
  });
}

deptSearch.addEventListener("input", () => {
  const query = deptSearch.value.trim().toLowerCase();
  const filtered = departments.filter((dept) =>
    `${dept.name} ${dept.summary}`.toLowerCase().includes(query)
  );
  renderDepartments(filtered);
});

navToggle.addEventListener("click", () => {
  const open = siteNav.classList.toggle("is-open");
  navToggle.setAttribute("aria-expanded", String(open));
});

siteNav.addEventListener("click", (event) => {
  if (event.target.tagName === "A") {
    siteNav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
  }
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  success.hidden = true;
  const data = validate();
  if (!data) return;

  const record = {
    ...data,
    sentAt: new Date().toISOString()
  };
  const items = loadEnquiries();
  items.unshift(record);
  localStorage.setItem("alderbrook-enquiries", JSON.stringify(items.slice(0, 20)));

  form.reset();
  form.reply.value = "Email";
  success.hidden = false;
  success.textContent = `Thank you, ${record.name}. Your ${record.topic.toLowerCase()} enquiry for ${record.department} is saved. We will reply by ${record.reply.toLowerCase()}. Reference AB-${String(items.length).padStart(3, "0")}.`;
  renderRecent();
});

renderDepartments(departments);
fillDepartmentOptions();
renderHours();
renderNow();
renderRecent();
