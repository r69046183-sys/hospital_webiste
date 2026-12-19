const departments = [
  {
    name: "Cardiology",
    floor: "2nd Floor, Block A",
    summary: "Heart checkups, ECG, echocardiograms, and blood pressure care."
  },
  {
    name: "Orthopedics",
    floor: "1st Floor, Block B",
    summary: "Bone, joint, spine, fracture, and sports injury treatment."
  },
  {
    name: "Pediatrics",
    floor: "3rd Floor, Block A",
    summary: "Newborn care, vaccinations, growth checks, and child illnesses."
  },
  {
    name: "Dermatology",
    floor: "2nd Floor, Block B",
    summary: "Skin, hair, nail, allergy, and minor dermatology procedures."
  }
];

const doctors = [
  {
    id: "dr-nair",
    name: "Dr. Kavita Nair",
    department: "Cardiology",
    qualification: "MD, DM (Cardiology)",
    experience: "14 years",
    fee: 900,
    room: "Room 204",
    days: "Mon – Fri",
    slots: ["09:30 AM", "11:00 AM", "04:30 PM"]
  },
  {
    id: "dr-rao",
    name: "Dr. Suresh Rao",
    department: "Orthopedics",
    qualification: "MS (Orthopedics)",
    experience: "11 years",
    fee: 750,
    room: "Room 108",
    days: "Mon – Sat",
    slots: ["10:00 AM", "12:15 PM", "05:00 PM"]
  },
  {
    id: "dr-menon",
    name: "Dr. Ananya Menon",
    department: "Pediatrics",
    qualification: "MD (Pediatrics)",
    experience: "9 years",
    fee: 650,
    room: "Room 302",
    days: "Mon – Sat",
    slots: ["09:00 AM", "11:30 AM", "03:30 PM"]
  },
  {
    id: "dr-desai",
    name: "Dr. Vikram Desai",
    department: "Dermatology",
    qualification: "MD (Dermatology)",
    experience: "10 years",
    fee: 700,
    room: "Room 215",
    days: "Tue – Sat",
    slots: ["10:30 AM", "02:00 PM", "06:00 PM"]
  }
];

const consultations = [
  {
    type: "First In-Person OPD Visit",
    duration: "20 mins",
    fee: "₹650 – ₹900",
    included: "Full symptom review, vitals check, and written care plan"
  },
  {
    type: "Follow-Up Visit (within 7 days)",
    duration: "10 mins",
    fee: "₹300 – ₹450",
    included: "Lab report review and medicine dose adjustment"
  },
  {
    type: "Video Consultation",
    duration: "15 mins",
    fee: "₹550 – ₹800",
    included: "Online video call and digital prescription"
  },
  {
    type: "Preventive Health Check Review",
    duration: "30 mins",
    fee: "₹1,000",
    included: "Detailed walkthrough of blood tests, ECG, and lifestyle steps"
  }
];

const departmentGrid = document.getElementById("departmentGrid");
const departmentFilter = document.getElementById("departmentFilter");
const doctorSearch = document.getElementById("doctorSearch");
const doctorGrid = document.getElementById("doctorGrid");
const doctorCount = document.getElementById("doctorCount");
const consultationTableBody = document.getElementById("consultationTableBody");

const bookingModal = document.getElementById("bookingModal");
const openBookingBtn = document.getElementById("openBookingBtn");
const closeModalBtn = document.getElementById("closeModalBtn");
const bookingForm = document.getElementById("bookingForm");
const bookingDoctor = document.getElementById("bookingDoctor");
const bookingSlot = document.getElementById("bookingSlot");
const bookingDate = document.getElementById("bookingDate");
const bookingConfirmation = document.getElementById("bookingConfirmation");

let selectedDepartment = "All";

function populateFiltersAndSelects() {
  departments.forEach((dept) => {
    const option = document.createElement("option");
    option.value = dept.name;
    option.textContent = dept.name;
    departmentFilter.appendChild(option);
  });

  doctors.forEach((doc) => {
    const option = document.createElement("option");
    option.value = doc.id;
    option.textContent = `${doc.name} (${doc.department} — ₹${doc.fee})`;
    bookingDoctor.appendChild(option);
  });

  bookingDate.value = new Date().toISOString().split("T")[0];
  updateBookingSlots();
}

function renderDepartments() {
  departmentGrid.innerHTML = "";
  departments.forEach((dept) => {
    const count = doctors.filter((doc) => doc.department === dept.name).length;
    const card = document.createElement("button");
    card.type = "button";
    card.className = `card dept-card${selectedDepartment === dept.name ? " active" : ""}`;
    card.innerHTML = `
      <span class="badge">${dept.floor}</span>
      <h3>${dept.name}</h3>
      <p>${dept.summary}</p>
      <strong>${count} specialist${count === 1 ? "" : "s"} available</strong>
    `;
    card.addEventListener("click", () => {
      selectedDepartment = selectedDepartment === dept.name ? "All" : dept.name;
      departmentFilter.value = selectedDepartment;
      renderDepartments();
      renderDoctors();
      document.getElementById("doctors").scrollIntoView({ behavior: "smooth" });
    });
    departmentGrid.appendChild(card);
  });
}

function renderDoctors() {
  const query = doctorSearch.value.trim().toLowerCase();
  const filtered = doctors.filter((doc) => {
    const matchesDept = selectedDepartment === "All" || doc.department === selectedDepartment;
    const matchesQuery =
      !query ||
      doc.name.toLowerCase().includes(query) ||
      doc.department.toLowerCase().includes(query) ||
      doc.qualification.toLowerCase().includes(query);
    return matchesDept && matchesQuery;
  });

  doctorCount.textContent = `Showing ${filtered.length} of ${doctors.length} specialists`;
  doctorGrid.innerHTML = "";

  if (filtered.length === 0) {
    doctorGrid.innerHTML = `<div class="card"><p>No matching doctors found. Try clearing your filter.</p></div>`;
    return;
  }

  filtered.forEach((doc) => {
    const card = document.createElement("article");
    card.className = "card doctor-card";
    const slotMarkup = doc.slots.map((slot) => `<span class="slot-pill">${slot}</span>`).join("");

    card.innerHTML = `
      <div>
        <span class="badge">${doc.department}</span>
        <h3>${doc.name}</h3>
        <p class="doctor-meta">${doc.qualification} &bull; ${doc.experience} experience</p>
      </div>
      <ul class="doctor-details">
        <li><span>Consultation Fee</span><strong>₹${doc.fee}</strong></li>
        <li><span>Schedule</span><strong>${doc.days}</strong></li>
        <li><span>Location</span><strong>${doc.room}</strong></li>
      </ul>
      <div class="slots-row">${slotMarkup}</div>
      <button type="button" class="btn btn-primary btn-full" data-doctor-id="${doc.id}">
        Book with ${doc.name}
      </button>
    `;

    card.querySelector("button").addEventListener("click", () => openModal(doc.id));
    doctorGrid.appendChild(card);
  });
}

function renderConsultations() {
  consultationTableBody.innerHTML = consultations
    .map(
      (item) => `
      <tr>
        <td><strong>${item.type}</strong></td>
        <td>${item.duration}</td>
        <td>${item.fee}</td>
        <td>${item.included}</td>
      </tr>
    `
    )
    .join("");
}

function updateBookingSlots() {
  const chosen = doctors.find((doc) => doc.id === bookingDoctor.value) || doctors[0];
  bookingSlot.innerHTML = chosen.slots
    .map((slot) => `<option value="${slot}">${slot}</option>`)
    .join("");
}

function openModal(doctorId) {
  if (doctorId) {
    bookingDoctor.value = doctorId;
    updateBookingSlots();
  }
  bookingConfirmation.hidden = true;
  bookingModal.hidden = false;
}

function closeModal() {
  bookingModal.hidden = true;
}

departmentFilter.addEventListener("change", (event) => {
  selectedDepartment = event.target.value;
  renderDepartments();
  renderDoctors();
});

doctorSearch.addEventListener("input", renderDoctors);
bookingDoctor.addEventListener("change", updateBookingSlots);
openBookingBtn.addEventListener("click", () => openModal());
closeModalBtn.addEventListener("click", closeModal);

bookingModal.addEventListener("click", (event) => {
  if (event.target === bookingModal) {
    closeModal();
  }
});

bookingForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const chosen = doctors.find((doc) => doc.id === bookingDoctor.value);
  const mode = document.getElementById("bookingMode").value;
  const date = bookingDate.value;
  const slot = bookingSlot.value;
  const patient = document.getElementById("patientName").value.trim();

  bookingConfirmation.textContent =
    `Request saved for ${patient}: ${chosen.name} (${chosen.department}), ` +
    `${mode} on ${date} at ${slot}. Estimated fee: ₹${chosen.fee}.`;
  bookingConfirmation.hidden = false;
  bookingForm.reset();
  bookingDate.value = date;
  updateBookingSlots();
});

populateFiltersAndSelects();
renderDepartments();
renderDoctors();
renderConsultations();
