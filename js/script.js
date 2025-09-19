// Initialize the app when the page loads
document.addEventListener('DOMContentLoaded', () => {
    window.todoApp = new TodoApp();
});

class TodoApp {
    constructor() {
        this.tasks = [];
        this.taskIdCounter = 1;
        this.currentFilter = 'all'; 
        this.initializeElements();
        this.bindEvents();
        this.render();
    }

    initializeElements() {
        this.taskInput = document.getElementById('taskInput');
        this.dateInput = document.getElementById('dateInput');
        this.addBtn = document.getElementById('addBtn');
        this.taskList = document.getElementById('taskList');
        this.noTasks = document.getElementById('noTasks');
        this.deleteAllBtn = document.getElementById('deleteAllBtn');
        this.filterBtn = document.getElementById('filterBtn');
        this.filterOptions = document.getElementById('filterOptions');
        this.filterOptionElements = document.querySelectorAll('.filter-option');
    }

    bindEvents() {
        this.addBtn.addEventListener('click', () => this.addTask());
        this.taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTask();
        });
        this.deleteAllBtn.addEventListener('click', () => this.deleteAllTasks());
        this.filterBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.toggleFilterDropdown();
        });
        this.filterOptionElements.forEach(option => {
            option.addEventListener('click', (e) => {
                e.stopPropagation();
                this.setFilter(e.target.dataset.filter, e.target.textContent);
            });
        });
        document.addEventListener('click', () => {
            this.closeFilterDropdown();
        });

        // Add real-time validation feedback
        this.taskInput.addEventListener('input', () => this.updateInputValidation());
        this.dateInput.addEventListener('input', () => this.updateInputValidation());
    }

    addTask() {
        const taskText = this.taskInput.value.trim();
        const dueDate = this.dateInput.value;

        if (!this.validateInput(taskText, dueDate)) return;

        const task = {
            id: this.taskIdCounter++,
            text: taskText,
            dueDate: dueDate || null,
            completed: false,
            createdAt: new Date()
        };

        this.tasks.push(task);
        this.clearInputs();
        this.render();
        this.showSuccessMessage('Task added successfully!');
    }

    validateInput(taskText, dueDate) {
        // Remove any existing error styling
        this.clearValidationErrors();

        let isValid = true;
        let errorMessages = [];

        // Validate task text
        if (!taskText) {
            this.addValidationError(this.taskInput, 'Task text is required');
            errorMessages.push('Task text is required');
            isValid = false;
        } else if (taskText.length > 100) {
            this.addValidationError(this.taskInput, 'Task text should not exceed 100 characters');
            errorMessages.push('Task text should not exceed 100 characters');
            isValid = false;
        }

        // Validate due date
        if (!dueDate) {
            this.addValidationError(this.dateInput, 'Due date is required');
            errorMessages.push('Due date is required');
            isValid = false;
        } else {
            const selectedDate = new Date(dueDate);
            const today = new Date();
            today.setHours(0, 0, 0, 0); // Reset time to compare only dates

            if (selectedDate < today) {
                this.addValidationError(this.dateInput, 'Due date cannot be in the past');
                errorMessages.push('Due date cannot be in the past');
                isValid = false;
            }
        }

        // Show validation message
        if (!isValid) {
            this.showValidationMessage(errorMessages);
        }

        return isValid;
    }

    addValidationError(element, message) {
        element.classList.add('error');
        element.setAttribute('data-error', message);
    }

    clearValidationErrors() {
        [this.taskInput, this.dateInput].forEach(element => {
            element.classList.remove('error');
            element.removeAttribute('data-error');
        });
    }

    updateInputValidation() {
        // Clear errors as user types
        this.clearValidationErrors();
    }

    showValidationMessage(errors) {
        // Create or update validation message
        let validationDiv = document.getElementById('validationMessage');
        
        if (!validationDiv) {
            validationDiv = document.createElement('div');
            validationDiv.id = 'validationMessage';
            validationDiv.className = 'validation-message error';
            this.addBtn.parentNode.appendChild(validationDiv);
        }

        validationDiv.innerHTML = `
            <div class="validation-content">
                <strong>Please fix the following errors:</strong>
                <ul>
                    ${errors.map(error => `<li>${error}</li>`).join('')}
                </ul>
            </div>
        `;

        validationDiv.classList.remove('hidden');

        // Auto hide after 5 seconds
        setTimeout(() => {
            if (validationDiv) {
                validationDiv.classList.add('hidden');
            }
        }, 5000);
    }

    showSuccessMessage(message) {
        // Create or update success message
        let successDiv = document.getElementById('successMessage');
        
        if (!successDiv) {
            successDiv = document.createElement('div');
            successDiv.id = 'successMessage';
            successDiv.className = 'validation-message success';
            this.addBtn.parentNode.appendChild(successDiv);
        }

        successDiv.innerHTML = `
            <div class="validation-content">
                ${message}
            </div>
        `;

        successDiv.classList.remove('hidden');

        // Auto hide after 3 seconds
        setTimeout(() => {
            if (successDiv) {
                successDiv.classList.add('hidden');
            }
        }, 3000);
    }

    clearInputs() {
        this.taskInput.value = '';
        this.dateInput.value = '';
        this.clearValidationErrors();
        this.taskInput.focus();
    }

    toggleTaskStatus(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task) {
            task.completed = !task.completed;
            this.render();
        }
    }

    deleteTask(taskId) {
        if (confirm('Are you sure you want to delete this task?')) {
            this.tasks = this.tasks.filter(t => t.id !== taskId);
            this.render();
        }
    }

    deleteAllTasks() {
        if (this.tasks.length === 0) return;
                
        if (confirm('Are you sure you want to delete all tasks?')) {
            this.tasks = [];
            this.render();
        }
    }

    toggleFilterDropdown() {
        this.filterOptions.classList.toggle('hidden');
    }
            
    closeFilterDropdown() {
        this.filterOptions.classList.add('hidden');
    }

    setFilter(filter, filterText) {
        this.currentFilter = filter;
        this.filterBtn.textContent = filterText || 'FILTER';
        this.filterOptionElements.forEach(option => {
            option.classList.remove('active');
            if (option.dataset.filter === filter) {
                option.classList.add('active');
            }
        });
        this.closeFilterDropdown();
        this.render();
    }

    getFilteredTasks() {
        switch (this.currentFilter) {
            case 'pending':
                return this.tasks.filter(task => !task.completed);
            case 'completed':
                return this.tasks.filter(task => task.completed);
            case 'all':
            default:
                return this.tasks;
        }
    }

    formatDate(dateString) {
        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            month: '2-digit',
            day: '2-digit',
            year: 'numeric'
        });
    }

    createTaskElement(task) {
        const taskElement = document.createElement('div');
        taskElement.className = 'task-item';
        taskElement.innerHTML = `
            <div class="task-text ${task.completed ? 'completed' : ''}">${this.escapeHtml(task.text)}</div>
            <div class="task-date">${this.formatDate(task.dueDate)}</div>
            <div class="task-status">
                <button class="status-btn ${task.completed ? 'status-completed' : 'status-pending'}" 
                    onclick="todoApp.toggleTaskStatus(${task.id})">
                    ${task.completed ? 'Completed' : 'Pending'}
                </button>
            </div>
            <div class="task-actions">
                <button class="action-btn delete-btn" onclick="todoApp.deleteTask(${task.id})">Delete</button>
            </div>
        `;
        return taskElement;
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    render() {
        this.taskList.innerHTML = '';
        const filteredTasks = this.getFilteredTasks();

        if (filteredTasks.length === 0) {
            this.noTasks.style.display = 'block';
            let message = 'No task found';
            if (this.currentFilter === 'pending') {
                message = 'No pending tasks';
            } else if (this.currentFilter === 'completed') {
                message = 'No completed tasks';
            }
            this.noTasks.textContent = message;
            this.taskList.appendChild(this.noTasks);
        } else {
            this.noTasks.style.display = 'none';
            filteredTasks.forEach(task => {
                const taskElement = this.createTaskElement(task);
                this.taskList.appendChild(taskElement);
            });
        }        
    }
}