// Configuración de la API
//const API_URL = 'http://localhost:3000/api/users';
const API_URL = 'http://localhost:4000/api/users';
// Estado de la aplicación
let isEditing = false;
let currentUserId = null;
let userToDelete = null;

// Elementos del DOM
const userForm = document.getElementById('userForm');
const userIdInput = document.getElementById('userId');
const userNameInput = document.getElementById('userName');
const userEmailInput = document.getElementById('userEmail');
const submitBtn = document.getElementById('submitBtn');
const cancelBtn = document.getElementById('cancelBtn');
const formTitle = document.getElementById('formTitle');
const usersTableBody = document.getElementById('usersTableBody');
const usersCount = document.getElementById('usersCount');
const loader = document.getElementById('loader');
const errorMessage = document.getElementById('errorMessage');
const emptyState = document.getElementById('emptyState');
const toast = document.getElementById('toast');
const confirmModal = document.getElementById('confirmModal');
const deleteUserInfo = document.getElementById('deleteUserInfo');
const confirmDeleteBtn = document.getElementById('confirmDelete');
const cancelDeleteBtn = document.getElementById('cancelDelete');

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    loadUsers();
    setupEventListeners();
});

function setupEventListeners() {
    userForm.addEventListener('submit', handleSubmit);
    cancelBtn.addEventListener('click', resetForm);
    confirmDeleteBtn.addEventListener('click', confirmDelete);
    cancelDeleteBtn.addEventListener('click', closeModal);
}

// ==================== FUNCIONES DE API ====================

// Obtener todos los usuarios
async function loadUsers() {
    showLoader();
    hideError();

    try {
        const response = await fetch(API_URL);
        
        if (!response.ok) {
            throw new Error('Error al cargar los usuarios');
        }

        const data = await response.json();
        const users = data.data || [];
        
        displayUsers(users);
        updateUsersCount(users.length);
        hideLoader();

    } catch (error) {
        console.error('Error:', error);
        showError('No se pudo conectar con el servidor. Asegúrate de que la API esté corriendo en http://localhost:3000');
        hideLoader();
    }
}

// Crear o actualizar usuario
async function saveUser(userData) {
    try {
        const url = isEditing ? `${API_URL}/${currentUserId}` : API_URL;
        const method = isEditing ? 'PUT' : 'POST';

        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(userData)
        });

        if (!response.ok) {
            throw new Error('Error al guardar el usuario');
        }

        const result = await response.json();
        
        showToast(
            isEditing ? '✅ Usuario actualizado exitosamente' : '✅ Usuario creado exitosamente',
            'success'
        );

        resetForm();
        loadUsers();

    } catch (error) {
        console.error('Error:', error);
        showToast('❌ Error al guardar el usuario', 'error');
    }
}

// Eliminar usuario
async function deleteUser(userId) {
    try {
        const response = await fetch(`${API_URL}/${userId}`, {
            method: 'DELETE'
        });

        if (!response.ok) {
            throw new Error('Error al eliminar el usuario');
        }

        showToast('🗑️ Usuario eliminado exitosamente', 'success');
        loadUsers();

    } catch (error) {
        console.error('Error:', error);
        showToast('❌ Error al eliminar el usuario', 'error');
    }
}

// ==================== FUNCIONES DE UI ====================

// Mostrar usuarios en la tabla
function displayUsers(users) {
    usersTableBody.innerHTML = '';

    if (users.length === 0) {
        emptyState.style.display = 'block';
        document.querySelector('.table-container').style.display = 'none';
        return;
    }

    emptyState.style.display = 'none';
    document.querySelector('.table-container').style.display = 'block';

    users.forEach(user => {
        const row = document.createElement('tr');
        row.classList.add('fade-in');
        row.innerHTML = `
            <td><strong>#${user.id}</strong></td>
            <td>
                <div style="display: flex; align-items: center; gap: 8px;">
                    <span style="font-size: 1.5rem;">👤</span>
                    <span>${escapeHtml(user.name)}</span>
                </div>
            </td>
            <td>
                <div style="display: flex; align-items: center; gap: 8px;">
                    <span style="font-size: 1.2rem;">📧</span>
                    <span>${escapeHtml(user.email)}</span>
                </div>
            </td>
            <td>
                <div class="user-actions">
                    <button class="btn btn-warning" onclick="editUser(${user.id}, '${escapeHtml(user.name)}', '${escapeHtml(user.email)}')">
                        ✏️ Editar
                    </button>
                    <button class="btn btn-danger" onclick="showDeleteModal(${user.id}, '${escapeHtml(user.name)}')">
                        🗑️ Eliminar
                    </button>
                </div>
            </td>
        `;
        usersTableBody.appendChild(row);
    });
}

// Editar usuario
function editUser(id, name, email) {
    isEditing = true;
    currentUserId = id;

    userIdInput.value = id;
    userNameInput.value = name;
    userEmailInput.value = email;

    formTitle.textContent = '✏️ Editar Usuario';
    submitBtn.innerHTML = '<span class="btn-icon">💾</span> Actualizar Usuario';
    cancelBtn.style.display = 'inline-flex';

    // Scroll al formulario
    document.querySelector('.form-section').scrollIntoView({ behavior: 'smooth' });
    userNameInput.focus();
}

// Mostrar modal de confirmación de eliminación
function showDeleteModal(userId, userName) {
    userToDelete = userId;
    deleteUserInfo.textContent = `Usuario: ${userName}`;
    confirmModal.classList.add('show');
}

// Cerrar modal
function closeModal() {
    confirmModal.classList.remove('show');
    userToDelete = null;
}

// Confirmar eliminación
function confirmDelete() {
    if (userToDelete) {
        deleteUser(userToDelete);
        closeModal();
    }
}

// Resetear formulario
function resetForm() {
    isEditing = false;
    currentUserId = null;

    userForm.reset();
    userIdInput.value = '';
    
    formTitle.textContent = '➕ Agregar Nuevo Usuario';
    submitBtn.innerHTML = '<span class="btn-icon">💾</span> Guardar Usuario';
    cancelBtn.style.display = 'none';
}

// Manejar envío del formulario
function handleSubmit(e) {
    e.preventDefault();

    const userData = {
        name: userNameInput.value.trim(),
        email: userEmailInput.value.trim()
    };

    // Validación básica
    if (!userData.name || !userData.email) {
        showToast('⚠️ Por favor completa todos los campos', 'warning');
        return;
    }

    // Validar email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(userData.email)) {
        showToast('⚠️ Por favor ingresa un email válido', 'warning');
        return;
    }

    saveUser(userData);
}

// Actualizar contador de usuarios
function updateUsersCount(count) {
    usersCount.textContent = count;
}

// Mostrar loader
function showLoader() {
    loader.style.display = 'block';
    document.querySelector('.table-container').style.display = 'none';
    emptyState.style.display = 'none';
}

// Ocultar loader
function hideLoader() {
    loader.style.display = 'none';
}

// Mostrar error
function showError(message) {
    errorMessage.textContent = message;
    errorMessage.style.display = 'block';
}

// Ocultar error
function hideError() {
    errorMessage.style.display = 'none';
}

// Mostrar notificación toast
function showToast(message, type = 'success') {
    toast.textContent = message;
    toast.className = `toast ${type}`;
    toast.classList.add('show');

    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Escapar HTML para prevenir XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ==================== EXPONER FUNCIONES GLOBALES ====================
window.editUser = editUser;
window.showDeleteModal = showDeleteModal;