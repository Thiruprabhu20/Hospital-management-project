// Hospital Management System - JavaScript

// Sample Data
const doctors = [
    { id: 1, name: 'Dr. Sarah Chen', specialty: 'Cardiology', available: true, avatar: 'SC', department: 'Cardiology' },
    { id: 2, name: 'Dr. James Wilson', specialty: 'Neurology', available: true, avatar: 'JW', department: 'Neurology' },
    { id: 3, name: 'Dr. Emily Rodriguez', specialty: 'Pediatrics', available: false, avatar: 'ER', department: 'Pediatrics' },
    { id: 4, name: 'Dr. Michael Kim', specialty: 'Orthopedics', available: true, avatar: 'MK', department: 'Orthopedics' },
    { id: 5, name: 'Dr. Lisa Patel', specialty: 'Dermatology', available: false, avatar: 'LP', department: 'Dermatology' },
];

const departments = [
    { name: 'Cardiology', icon: 'fa-heart', count: 4 },
    { name: 'Neurology', icon: 'fa-brain', count: 3 },
    { name: 'Pediatrics', icon: 'fa-child', count: 5 },
    { name: 'Orthopedics', icon: 'fa-bone', count: 3 },
    { name: 'Dermatology', icon: 'fa-hand', count: 2 },
];

let appointments = [
    { id: 1, patient: 'Emma Thompson', doctor: 'Dr. Sarah Chen', time: '09:00 AM', type: 'Check-up', status: 'completed' },
    { id: 2, patient: 'Robert Martinez', doctor: 'Dr. James Wilson', time: '10:30 AM', type: 'Follow-up', status: 'pending' },
    { id: 3, patient: 'Sophie Anderson', doctor: 'Dr. Emily Rodriguez', time: '11:45 AM', type: 'Vaccination', status: 'confirmed' },
    { id: 4, patient: 'David Kim', doctor: 'Dr. Michael Kim', time: '02:00 PM', type: 'Consultation', status: 'pending' },
    { id: 5, patient: 'Maria Garcia', doctor: 'Dr. Lisa Patel', time: '03:30 PM', type: 'Skin check', status: 'cancelled' },
    { id: 6, patient: 'John Smith', doctor: 'Dr. Sarah Chen', time: '04:45 PM', type: 'Cardio exam', status: 'pending' },
    { id: 7, patient: 'Linda Brown', doctor: 'Dr. James Wilson', time: '09:30 AM', type: 'MRI review', status: 'completed' },
    { id: 8, patient: 'William Lee', doctor: 'Dr. Emily Rodriguez', time: '11:00 AM', type: 'Pediatric check', status: 'completed' },
];

// Current filter and pagination state
let currentFilter = 'all';
let currentPage = 1;
const itemsPerPage = 5;

// DOM Elements
const doctorListEl = document.getElementById('doctorList');
const departmentListEl = document.getElementById('departmentList');
const appointmentsBodyEl = document.getElementById('appointmentsBody');
const noAppointmentsMsg = document.getElementById('noAppointmentsMsg');
const filterTabs = document.querySelectorAll('.filter-tab');
const totalAppointmentsEl = document.getElementById('totalAppointments');
const availableDoctorsEl = document.getElementById('availableDoctors');
const pendingAppointmentsEl = document.getElementById('pendingAppointments');
const completedAppointmentsEl = document.getElementById('completedAppointments');
const newAppointmentBtn = document.getElementById('newAppointmentBtn');
const paginationEl = document.getElementById('pagination');

// Modal elements
const modal = document.createElement('div');
modal.className = 'modal';
modal.id = 'appointmentModal';
modal.innerHTML = `
    <div class="modal-content">
        <h3><i class="fas fa-calendar-plus"></i> Schedule New Appointment</h3>
        <form id="appointmentForm">
            <div class="form-group">
                <label for="patientName">Patient Name</label>
                <input type="text" id="patientName" required placeholder="Full name">
            </div>
            <div class="form-group">
                <label for="doctorSelect">Select Doctor</label>
                <select id="doctorSelect" required>
                    <option value="">Choose doctor</option>
                    ${doctors.map(d => `<option value="${d.name}">${d.name} - ${d.specialty}</option>`).join('')}
                </select>
            </div>
            <div class="form-group">
                <label for="appointmentTime">Time</label>
                <input type="time" id="appointmentTime" required>
            </div>
            <div class="form-group">
                <label for="appointmentType">Appointment Type</label>
                <input type="text" id="appointmentType" required placeholder="e.g., Check-up, Follow-up">
            </div>
            <div class="form-group">
                <label for="appointmentStatus">Status</label>
                <select id="appointmentStatus">
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                </select>
            </div>
            <div class="modal-actions">
                <button type="submit" class="save-btn">Save Appointment</button>
                <button type="button" class="cancel-btn" onclick="closeModal()">Cancel</button>
            </div>
        </form>
    </div>
`;
document.body.appendChild(modal);

// Initialize the dashboard
function initDashboard() {
    renderDoctors();
    renderDepartments();
    updateStats();
    renderAppointments();
    setupEventListeners();
}

// Render doctors list
function renderDoctors() {
    doctorListEl.innerHTML = doctors.map(doctor => `
        <div class="doctor-card">
            <div class="doctor-avatar">${doctor.avatar}</div>
            <div class="doctor-info">
                <h4>${doctor.name}</h4>
                <p>
                    <span class="availability ${doctor.available ? '' : 'away'}"></span>
                    ${doctor.specialty} · ${doctor.available ? 'Available' : 'In surgery'}
                </p>
            </div>
        </div>
    `).join('');
}

// Render departments
function renderDepartments() {
    departmentListEl.innerHTML = departments.map(dept => `
        <li>
            <i class="fas ${dept.icon}"></i>
            <span>${dept.name}</span>
            <span style="margin-left: auto; background: #e2e8f0; padding: 2px 8px; border-radius: 20px; font-size: 0.75rem;">${dept.count}</span>
        </li>
    `).join('');
}

// Update statistics
function updateStats() {
    const total = appointments.length;
    const pending = appointments.filter(a => a.status === 'pending' || a.status === 'confirmed').length;
    const completed = appointments.filter(a => a.status === 'completed').length;
    const availableDocs = doctors.filter(d => d.available).length;

    totalAppointmentsEl.textContent = total;
    pendingAppointmentsEl.textContent = pending;
    completedAppointmentsEl.textContent = completed;
    availableDoctorsEl.textContent = availableDocs;
}

// Render appointments with filter and pagination
function renderAppointments() {
    const filtered = filterAppointments(appointments, currentFilter);
    const paginated = paginateAppointments(filtered, currentPage);
    
    if (filtered.length === 0) {
        appointmentsBodyEl.innerHTML = '';
        noAppointmentsMsg.style.display = 'block';
    } else {
        noAppointmentsMsg.style.display = 'none';
        appointmentsBodyEl.innerHTML = paginated.map(app => `
            <tr>
                <td><i class="fas fa-user" style="color: #64748b; margin-right: 8px;"></i>${app.patient}</td>
                <td><i class="fas fa-user-md" style="color: #0f3b6b; margin-right: 8px;"></i>${app.doctor}</td>
                <td><i class="fas fa-clock" style="color: #64748b; margin-right: 8px;"></i>${app.time}</td>
                <td>${app.type}</td>
                <td><span class="status-badge ${app.status}">${app.status}</span></td>
                <td>
                    <button class="action-btn" onclick="editAppointment(${app.id})" title="Edit"><i class="fas fa-edit"></i></button>
                    <button class="action-btn delete" onclick="deleteAppointment(${app.id})" title="Delete"><i class="fas fa-trash"></i></button>
                </td>
            </tr>
        `).join('');
    }
    
    renderPagination(filtered.length);
}

// Filter appointments
function filterAppointments(apps, filter) {
    if (filter === 'all') return apps;
    return apps.filter(app => app.status === filter);
}

// Paginate appointments
function paginateAppointments(apps, page) {
    const start = (page - 1) * itemsPerPage;
    return apps.slice(start, start + itemsPerPage);
}

// Render pagination
function renderPagination(totalItems) {
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    if (totalPages <= 1) {
        paginationEl.innerHTML = '';
        return;
    }
    
    let paginationHtml = '';
    for (let i = 1; i <= totalPages; i++) {
        paginationHtml += `<button class="page-btn ${i === currentPage ? 'active' : ''}" onclick="goToPage(${i})">${i}</button>`;
    }
    paginationEl.innerHTML = paginationHtml;
}

// Go to specific page
window.goToPage = function(page) {
    currentPage = page;
    renderAppointments();
};

// Setup event listeners
function setupEventListeners() {
    filterTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            filterTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            currentFilter = tab.dataset.filter;
            currentPage = 1;
            renderAppointments();
        });
    });
    
    newAppointmentBtn.addEventListener('click', openModal);
    
    document.getElementById('appointmentForm').addEventListener('submit', (e) => {
        e.preventDefault();
        saveNewAppointment();
    });
}

// Modal functions
function openModal() {
    modal.classList.add('active');
}

window.closeModal = function() {
    modal.classList.remove('active');
    document.getElementById('appointmentForm').reset();
};

// Save new appointment
function saveNewAppointment() {
    const patientName = document.getElementById('patientName').value;
    const doctor = document.getElementById('doctorSelect').value;
    const time = document.getElementById('appointmentTime').value;
    const type = document.getElementById('appointmentType').value;
    const status = document.getElementById('appointmentStatus').value;
    
    // Format time to AM/PM
    const timeFormatted = new Date(`2000-01-01T${time}`).toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit', 
        hour12: true 
    });
    
    const newAppointment = {
        id: appointments.length + 1,
        patient: patientName,
        doctor: doctor,
        time: timeFormatted,
        type: type,
        status: status
    };
    
    appointments.push(newAppointment);
    updateStats();
    renderAppointments();
    closeModal();
}

// Delete appointment
window.deleteAppointment = function(id) {
    if (confirm('Are you sure you want to delete this appointment?')) {
        appointments = appointments.filter(app => app.id !== id);
        updateStats();
        renderAppointments();
    }
};

// Edit appointment
window.editAppointment = function(id) {
    const appointment = appointments.find(app => app.id === id);
    if (appointment) {
        alert(`Edit functionality for ${appointment.patient} - In a full app, this would open an edit form.`);
        // In a real app, you would populate and show the modal with existing data
    }
};

// Initialize the dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', initDashboard);