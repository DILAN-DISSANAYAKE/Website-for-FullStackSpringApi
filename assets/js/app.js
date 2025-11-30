const API_BASE_URL = 'http://localhost:8080/customer';

function initializeThemeToggle() {
    const themeToggle = document.getElementById('themeToggle');
    const savedTheme = localStorage.getItem('theme') || 'light';
    
    document.documentElement.setAttribute('data-theme', savedTheme);
    themeToggle.checked = savedTheme === 'dark';
    updateThemeIcon(savedTheme);
    
    themeToggle.addEventListener('change', function() {
        const theme = this.checked ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
        updateThemeIcon(theme);
    });
}

function updateThemeIcon(theme) {
    const themeIcon = document.querySelector('.form-check-label i');
    if (themeIcon) {
        themeIcon.className = theme === 'dark' ? 'bi bi-moon-fill' : 'bi bi-sun-fill';
    }
}

function showAlert(message, type = 'info') {
    const existingAlert = document.querySelector('.alert-message');
    if (existingAlert) {
        existingAlert.remove();
    }
    
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type} alert-message alert-dismissible fade show`;
    alertDiv.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    document.body.appendChild(alertDiv);
    
    setTimeout(() => {
        if (alertDiv.parentNode) {
            alertDiv.remove();
        }
    }, 5000);
}

async function callAPIFromBackend(urlName) {
    try {
        const response = await fetch(`${API_BASE_URL}/${urlName}`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error('Error calling API:', error);
        showAlert('Failed to fetch data from server', 'danger');
        return [];
    }
}

async function loadRandomMeals() {
    const loadButton = document.getElementById("loadMoreBtn");
    const originalText = loadButton.innerHTML;
    
    loadButton.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Loading...';
    loadButton.disabled = true;
    
    try {
        let apicall = document.getElementById("randomScroll");
        apicall.innerHTML = '<div class="text-center w-100 py-4"><div class="spinner-border text-primary"></div></div>';
        
        let data1 = await callAPIFromBackend("all");
        
        if (data1.length === 0) {
            apicall.innerHTML = '<div class="text-center w-100 py-4 text-muted">No customers found</div>';
            return;
        }
        
        apicall.innerHTML = "";
        
        for (let i = 0; i < data1.length; i++) {
            let data = data1[i];
            const card = document.createElement("div");
            card.className = "customer-card";
            card.setAttribute('data-aos', 'fade-up');
            card.setAttribute('data-aos-delay', i * 100);
            
            card.innerHTML = `
                <div class="card h-100 border-0 shadow-sm">
                    <img src="${data.img || 'https://via.placeholder.com/280x200/4361ee/ffffff?text=Customer'}" 
                         class="card-img-top" alt="${data.name}" 
                         onerror="this.src='https://via.placeholder.com/280x200/4361ee/ffffff?text=Customer'">
                    <div class="card-body">
                        <div>
                            <h6 class="card-title">${data.name}</h6>
                            <p class="card-text">
                                <i class="bi bi-geo-alt me-2"></i>${data.address}
                            </p>
                            <p class="card-text">
                                <i class="bi bi-telephone me-2"></i>${data.contact}
                            </p>
                        </div>
                        <div class="mt-2">
                            <small class="text-muted">Customer ID: ${data.customerId || 'N/A'}</small>
                        </div>
                    </div>
                </div>`;
            apicall.appendChild(card);
        }
        
        AOS.refresh();
        
    } catch (error) {
        console.error('Error loading customers:', error);
        showAlert('Failed to load customers', 'danger');
    } finally {
        loadButton.innerHTML = originalText;
        loadButton.disabled = false;
    }
}

async function loadCustomerById() {
    let id = document.getElementById("idField").value.trim();
    
    if (!id) {
        showAlert('Please enter a customer ID to search', 'warning');
        return;
    }
    
    try {
        let data = await callAPIFromBackend(`search/${id}`);
        let searchCard = document.getElementById("searchCard");
        
        if (!data || data.name === "No Data") {
            searchCard.innerHTML = `
                <div class="alert alert-warning text-center" role="alert">
                    <i class="bi bi-exclamation-triangle me-2"></i>Customer doesn't exist
                </div>`;
            document.getElementById("nameField").value = "";
            document.getElementById("address").value = "";
            document.getElementById("contactField").value = "";
            document.getElementById("imgUrl").value = "";
            return;
        }
        
        document.getElementById("nameField").value = data.name;
        document.getElementById("address").value = data.address;
        document.getElementById("contactField").value = data.contact;
        document.getElementById("imgUrl").value = data.img;
        
        searchCard.innerHTML = `
            <div class="card border-0 shadow-sm" data-aos="zoom-in">
                <div class="card-header">
                    <h5 class="card-title mb-0">Search Result</h5>
                </div>
                <div class="card-body text-center">
                    <img src="${data.img || 'https://via.placeholder.com/200x200/4361ee/ffffff?text=Customer'}" 
                         class="rounded-circle mb-3" alt="${data.name}" 
                         style="width: 120px; height: 120px; object-fit: cover; object-position: top;"
                         onerror="this.src='https://via.placeholder.com/200x200/4361ee/ffffff?text=Customer'">
                    <h5 class="card-title">${data.name}</h5>
                    <p class="card-text">
                        <i class="bi bi-geo-alt me-2"></i>${data.address}
                    </p>
                    <p class="card-text">
                        <i class="bi bi-telephone me-2"></i>${data.contact}
                    </p>
                    <small class="text-muted">Customer ID: ${data.customerId || 'N/A'}</small>
                </div>
            </div>`;
            
    } catch (error) {
        console.error('Error searching customer:', error);
        showAlert('Failed to search for customer', 'danger');
    }
}

async function deleteFromBackend() {
    let id = document.getElementById("idField").value.trim();
    
    if (!id) {
        showAlert('Please enter a customer ID to delete', 'warning');
        return;
    }
    
    if (!confirm('Are you sure you want to delete this customer?')) {
        return;
    }
    
    try {
        let deleteResponse = await fetch(`${API_BASE_URL}/delete/${id}`);
        
        if (!deleteResponse.ok) {
            throw new Error(`HTTP error! status: ${deleteResponse.status}`);
        }
        
        const message = await deleteResponse.text();
        showAlert(message, 'success');
        
        document.getElementById("customerForm").reset();
        document.getElementById("searchCard").innerHTML = "";
        
        loadRandomMeals();
        
    } catch (error) {
        console.error('Error deleting customer:', error);
        showAlert('Failed to delete customer', 'danger');
    }
}

async function setupAddCustomerButton(saveUrl, customer) {
    return fetch(`${API_BASE_URL}/${saveUrl}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(customer)
    });
}

async function addCustomerToBackend(postMethod) {
    let nameValue = document.getElementById("nameField").value.trim();
    let addressValue = document.getElementById("address").value.trim();
    let contactValue = document.getElementById("contactField").value.trim();
    let imgurl = document.getElementById("imgUrl").value.trim();
    let idValue = document.getElementById("idField").value.trim();
    
    if (nameValue === "" || addressValue === "" || contactValue === "" || imgurl === "") {
        showAlert('Please fill in all fields before adding or updating a customer.', 'warning');
        return;
    }
    
    if (postMethod === 'update' && !idValue) {
        showAlert('Customer ID is required for updating a customer.', 'warning');
        return;
    }
    
    let url = postMethod;
    if (postMethod === 'update') {
        url = `update/${idValue}`;
    }
    
    const customer = {
        name: nameValue,
        address: addressValue,
        contact: contactValue,
        img: imgurl
    };
    
    try {
        const result = await setupAddCustomerButton(url, customer);
        
        if (!result.ok) {
            throw new Error(`HTTP error! status: ${result.status}`);
        }
        
        const message = await result.text();
        showAlert(message, 'success');
        
        if (postMethod === 'add') {
            document.getElementById("customerForm").reset();
            document.getElementById("searchCard").innerHTML = "";
        }
        
        loadRandomMeals();
        
    } catch (error) {
        console.error('Error saving customer:', error);
        showAlert('Failed to save customer data', 'danger');
    }
}

document.addEventListener('DOMContentLoaded', function() {
    loadRandomMeals();
});